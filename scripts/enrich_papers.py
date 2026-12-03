#!/usr/bin/env python3
"""Weekly metadata enrichment for queued papers.

Looks up venue, DOI, and citation counts for pending entries so approved
papers can carry a published-version link instead of only an arXiv record.

Sources:
    openalex  (default) broad index, good venue metadata
    crossref  (default) publisher record fallback
    s2        optional; heavily rate-limited, disabled unless requested

Usage:
    python3 scripts/enrich_papers.py
    python3 scripts/enrich_papers.py --limit 0 --sources openalex,crossref,s2
    OPENALEX_MAILTO=you@example.com python3 scripts/enrich_papers.py
"""

from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from common import (
    load_meta,
    load_pending,
    normalize_title,
    now_iso,
    save_meta,
    save_pending,
    today_iso,
)

USER_AGENT = "signal-noise-paper-index/1.0 (metadata enrichment)"
MAILTO = os.environ.get("OPENALEX_MAILTO", "").strip()
ARXIV_DOI = "10.48550/arxiv."
IGNORED_VENUES = {
    "arxiv",
    "arxiv (cornell university)",
    "ssrn",
    "research square",
    "techrxiv",
    "preprints.org",
    "biorxiv",
    "medrxiv",
}


def clean_venue(venue: str | None) -> str | None:
    if not venue:
        return None
    value = venue.strip()
    if value.lower() in IGNORED_VENUES or value.lower().startswith("arxiv"):
        return None
    return value or None


def request_json(url: str, timeout: int = 30):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def title_similarity(left: str, right: str) -> float:
    return difflib.SequenceMatcher(None, normalize_title(left), normalize_title(right)).ratio()


def clean_doi(doi: str | None) -> str | None:
    if not doi:
        return None
    value = doi.strip()
    value = re.sub(r"^https?://(?:dx\.)?doi\.org/", "", value, flags=re.I)
    if value.lower().startswith(ARXIV_DOI):
        return None
    return value or None


def openalex_lookup(entry: dict) -> dict | None:
    params = {
        "search": entry["title"],
        "per-page": 5,
        "select": "id,doi,display_name,publication_year,type,cited_by_count,primary_location,publication_date",
    }
    if MAILTO:
        params["mailto"] = MAILTO
    url = "https://api.openalex.org/works?" + urllib.parse.urlencode(params)

    try:
        payload = request_json(url)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
        print(f"  openalex error for {entry['id']}: {error}")
        return None

    best_ratio = 0.0
    candidates = []
    for work in payload.get("results", []):
        ratio = title_similarity(entry["title"], work.get("display_name") or "")
        if ratio < 0.88:
            continue
        year = work.get("publication_year") or entry["year"]
        if abs(int(year) - int(entry["year"])) > 2:
            continue
        location = work.get("primary_location") or {}
        source = clean_venue((location.get("source") or {}).get("display_name"))
        doi = clean_doi(work.get("doi"))
        is_preprint = work.get("type") == "preprint" or not source
        candidates.append((work, ratio, source, doi, is_preprint))

    if not candidates:
        return None

    published = [item for item in candidates if not item[4]]
    pool = published or candidates
    work, ratio, source, doi, _ = max(pool, key=lambda item: item[1])
    return {
        "venue": source,
        "doi": doi,
        "citations": work.get("cited_by_count"),
        "published_date": work.get("publication_date"),
        "openalex": work.get("id"),
        "match": round(ratio, 3),
        "source": "openalex",
    }


def crossref_lookup(entry: dict) -> dict | None:
    params = {
        "query.bibliographic": entry["title"],
        "rows": 5,
        "select": "DOI,title,container-title,issued,is-referenced-by-count,type",
    }
    if MAILTO:
        params["mailto"] = MAILTO
    url = "https://api.crossref.org/works?" + urllib.parse.urlencode(params)

    try:
        payload = request_json(url)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
        print(f"  crossref error for {entry['id']}: {error}")
        return None

    best = None
    best_ratio = 0.0
    for item in payload.get("message", {}).get("items", []):
        titles = item.get("title") or []
        if not titles:
            continue
        ratio = title_similarity(entry["title"], titles[0])
        if ratio < 0.9 or ratio <= best_ratio:
            continue
        doi = clean_doi(item.get("DOI"))
        if not doi:
            continue
        containers = item.get("container-title") or []
        date_parts = (item.get("issued") or {}).get("date-parts") or [[]]
        published = None
        if date_parts and date_parts[0]:
            parts = date_parts[0]
            published = "-".join(f"{int(part):02d}" if index else str(int(part)) for index, part in enumerate(parts))

        best_ratio = ratio
        best = {
            "venue": clean_venue(containers[0] if containers else None),
            "doi": doi,
            "citations": item.get("is-referenced-by-count"),
            "published_date": published,
            "match": round(ratio, 3),
            "source": "crossref",
        }

    return best


def s2_lookup(entry: dict) -> dict | None:
    url = (
        "https://api.semanticscholar.org/graph/v1/paper/arXiv:"
        + urllib.parse.quote(entry["id"])
        + "?fields=title,venue,year,citationCount,externalIds"
    )
    try:
        payload = request_json(url)
    except urllib.error.HTTPError as error:
        if error.code == 429:
            raise
        print(f"  s2 error for {entry['id']}: HTTP {error.code}")
        return None
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
        print(f"  s2 error for {entry['id']}: {error}")
        return None

    if title_similarity(entry["title"], payload.get("title") or "") < 0.9:
        return None
    return {
        "venue": clean_venue(payload.get("venue")),
        "doi": clean_doi((payload.get("externalIds") or {}).get("DOI")),
        "citations": payload.get("citationCount"),
        "match": None,
        "source": "s2",
    }


def enrich_entry(entry: dict, sources: list[str], rate_limit: float) -> dict:
    """Try each source in order and merge the first meaningful result."""
    merged: dict = {}
    for source in sources:
        if source == "openalex":
            result = openalex_lookup(entry)
        elif source == "crossref":
            result = crossref_lookup(entry)
        elif source == "s2":
            try:
                result = s2_lookup(entry)
            except urllib.error.HTTPError as error:
                if error.code == 429:
                    print("  semantic scholar rate-limited; skipping remaining S2 lookups")
                    sources = [name for name in sources if name != "s2"]
                    continue
                raise
        else:
            continue

        time.sleep(rate_limit)
        if not result:
            continue
        for key in ("venue", "doi", "citations", "published_date"):
            if result.get(key) is not None and not merged.get(key):
                merged[key] = result[key]
        merged.setdefault("sources", []).append(result["source"])
        # A published venue plus DOI is enough; stop early.
        if merged.get("venue") and merged.get("doi"):
            break

    if merged:
        merged["enriched"] = today_iso()
    return merged


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=25, help="0 enriches every pending entry")
    parser.add_argument(
        "--sources",
        default="openalex,crossref",
        help="comma-separated: openalex,crossref,s2",
    )
    parser.add_argument("--sleep", type=float, default=1.0, help="seconds between requests")
    parser.add_argument("--force", action="store_true", help="re-enrich entries that already have a venue")
    args = parser.parse_args()

    sources = [name.strip().lower() for name in args.sources.split(",") if name.strip()]
    unknown = set(sources) - {"openalex", "crossref", "s2"}
    if unknown:
        raise SystemExit(f"unknown source(s): {', '.join(sorted(unknown))}")

    pending = load_pending()
    for entry in pending:
        if entry.get("venue") and not clean_venue(entry["venue"]):
            entry["venue"] = None
        if entry.get("doi") and not clean_doi(entry["doi"]):
            entry["doi"] = None

    targets = [
        entry
        for entry in pending
        if args.force or not (entry.get("venue") and entry.get("doi"))
    ]
    if args.limit:
        targets = targets[: args.limit]

    print(f"enriching {len(targets)} of {len(pending)} pending papers via {', '.join(sources)}")
    updated = 0
    for index, entry in enumerate(targets, 1):
        print(f"[{index}/{len(targets)}] {entry['id']} {entry['title'][:78]}")
        merged = enrich_entry(entry, list(sources), args.sleep)
        if not merged:
            print("  no published match")
            continue
        entry.update(merged)
        updated += 1
        bits = []
        if merged.get("venue"):
            bits.append(merged["venue"])
        if merged.get("doi"):
            bits.append(f"doi:{merged['doi']}")
        if merged.get("citations") is not None:
            bits.append(f"{merged['citations']} cites")
        print("  " + " | ".join(bits))

    if updated:
        save_pending(pending)

    meta = load_meta()
    meta.update(
        {
            "last_enrich": now_iso(),
            "last_enrich_checked": len(targets),
            "last_enrich_updated": updated,
        }
    )
    save_meta(meta)

    with_venue = sum(1 for entry in pending if entry.get("venue"))
    with_doi = sum(1 for entry in pending if entry.get("doi"))
    print(f"updated {updated}; queue now has {with_venue} venues and {with_doi} DOIs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
