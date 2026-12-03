#!/usr/bin/env python3
"""Review and promote papers from the pending queue into the live library.

Nothing enters papers.js without passing through this CLI. Fetching is
automatic; curation stays human.

Commands:
    python3 scripts/manage.py list [--top 20] [--category music] [--sort score|date]
    python3 scripts/manage.py show <id>
    python3 scripts/manage.py edit <id> --category tta --blurb "..." --tags "a,b"
    python3 scripts/manage.py approve <id> [<id> ...]
    python3 scripts/manage.py approve --all --min-score 16
    python3 scripts/manage.py reject <id> --reason "not generative"
    python3 scripts/manage.py stats
"""

from __future__ import annotations

import argparse
import re
import sys
import urllib.error
import urllib.request

from common import (
    CATEGORY_LABELS,
    load_meta,
    load_papers,
    load_pending,
    load_rejected,
    normalize_id,
    normalize_title,
    save_papers,
    save_pending,
    save_rejected,
    strip_version,
    today_iso,
)

USER_AGENT = "signal-noise-paper-index/1.0 (link check)"
REVIEW_ONLY = {
    "abstract",
    "score",
    "matched",
    "source",
    "fetched",
    "code_candidate",
    "arxiv_categories",
    "status",
    "citations",
    "enriched",
    "sources",
    "published_date",
    "openalex",
    "match",
    "enrich_source",
}


def find_entry(pending: list[dict], raw_id: str) -> dict | None:
    wanted = normalize_id(raw_id)
    for entry in pending:
        if strip_version(entry["id"]) == wanted:
            return entry
    return None


def verify_url(url: str) -> tuple[bool, str]:
    for method in ("HEAD", "GET"):
        request = urllib.request.Request(url, method=method, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                return True, f"HTTP {response.status}"
        except urllib.error.HTTPError as error:
            if error.code == 403:
                return True, "HTTP 403 (exists but blocks bots)"
            if error.code == 405 and method == "HEAD":
                continue
            return False, f"HTTP {error.code}"
        except (urllib.error.URLError, TimeoutError) as error:
            if method == "HEAD":
                continue
            return False, str(error)
    return False, "unreachable"


def clean_tags(value) -> list[str]:
    if isinstance(value, list):
        tags = value
    else:
        tags = re.split(r"[,;]", str(value))
    return [tag.strip() for tag in tags if tag.strip()][:6]


def promote(entry: dict, code_override: str | None, check_code: bool) -> dict:
    code = code_override or entry.get("code") or entry.get("code_candidate")
    if code and check_code and not code_override:
        ok, status = verify_url(code)
        if not ok:
            print(f"  ! dropping unreachable code link ({status}): {code}")
            code = None
        else:
            print(f"  code link ok ({status}): {code}")

    paper = {
        "id": strip_version(entry["id"]),
        "title": entry["title"],
        "authors": entry["authors"],
        "year": int(entry["year"]),
        "date": entry["date"],
        "category": entry["category"],
        "alias": entry.get("alias"),
        "blurb": entry["blurb"].strip(),
        "tags": clean_tags(entry.get("tags") or []),
        "code": code,
    }
    if entry.get("venue"):
        paper["venue"] = entry["venue"]
    if entry.get("doi"):
        paper["doi"] = entry["doi"]
    return paper


def command_list(pending: list[dict], args) -> int:
    entries = pending
    if args.category:
        entries = [entry for entry in entries if entry["category"] == args.category]
    if args.sort == "date":
        entries = sorted(entries, key=lambda entry: entry.get("date", ""), reverse=True)
    else:
        entries = sorted(entries, key=lambda entry: entry.get("score", 0), reverse=True)
    if args.top:
        entries = entries[: args.top]

    if not entries:
        print("queue is empty")
        return 0

    print(f"{len(pending)} pending" + (f" | showing {len(entries)}" if len(entries) != len(pending) else ""))
    print(f"  {'score':>5}  {'date':<10}  {'area':<6}  {'id':<12}  title")
    for entry in entries:
        code = " [code]" if entry.get("code_candidate") else ""
        venue = f" [{entry['venue']}]" if entry.get("venue") else ""
        print(
            f"  {entry.get('score', 0):>5}  {entry.get('date', ''):<10}  "
            f"{entry['category']:<6}  {entry['id']:<12}  {entry['title'][:82]}{code}{venue}"
        )
    return 0


def command_show(pending: list[dict], args) -> int:
    entry = find_entry(pending, args.id)
    if not entry:
        raise SystemExit(f"not in pending: {args.id}")
    for key in ("title", "authors", "date", "category", "score", "matched", "tags", "blurb", "code_candidate", "venue", "doi"):
        value = entry.get(key)
        if value:
            print(f"{key:>14}: {value}")
    print(f"{'abstract':>14}:")
    print(entry.get("abstract", ""))
    return 0


def command_edit(pending: list[dict], args) -> int:
    entry = find_entry(pending, args.id)
    if not entry:
        raise SystemExit(f"not in pending: {args.id}")
    if args.category:
        if args.category not in CATEGORY_LABELS:
            raise SystemExit(f"category must be one of: {', '.join(CATEGORY_LABELS)}")
        entry["category"] = args.category
    if args.blurb is not None:
        entry["blurb"] = args.blurb.strip()
    if args.tags is not None:
        entry["tags"] = clean_tags(args.tags)
    if args.code is not None:
        entry["code"] = args.code.strip() or None
    if args.alias is not None:
        entry["alias"] = args.alias.strip() or None
    if not args.category and args.blurb is None and args.tags is None and args.code is None and args.alias is None:
        raise SystemExit("nothing to change; pass --category, --blurb, --tags, --code or --alias")
    save_pending(pending)
    print(f"updated {entry['id']}")
    return 0


def command_approve(pending: list[dict], args) -> int:
    papers = load_papers()
    known_ids = {strip_version(paper["id"]) for paper in papers}
    known_titles = {normalize_title(paper["title"]) for paper in papers}
    known_titles |= {normalize_title(paper["alias"]) for paper in papers if paper.get("alias")}

    if args.all:
        threshold = args.min_score if args.min_score is not None else 16
        targets = [entry for entry in pending if entry.get("score", 0) >= threshold]
        targets.sort(key=lambda entry: entry.get("score", 0), reverse=True)
        print(f"approving {len(targets)} pending papers with score >= {threshold}")
    else:
        if not args.ids:
            raise SystemExit("pass one or more ids, or --all")
        targets = []
        for raw_id in args.ids:
            entry = find_entry(pending, raw_id)
            if not entry:
                print(f"! not in pending: {raw_id}")
                continue
            targets.append(entry)

    if not targets:
        print("nothing approved")
        return 1

    approved: list[dict] = []
    for entry in targets:
        arxiv_id = strip_version(entry["id"])
        title_key = normalize_title(entry["title"])
        if arxiv_id in known_ids or title_key in known_titles:
            print(f"! already in library: {arxiv_id} {entry['title'][:70]}")
            continue
        if not entry.get("blurb") or len(entry["blurb"]) < 30:
            print(f"! missing a usable blurb: {arxiv_id} (edit it first)")
            continue

        print(f"+ {arxiv_id} [{entry['category']}] {entry['title'][:78]}")
        paper = promote(entry, args.code, not args.no_verify)
        approved.append(paper)
        known_ids.add(arxiv_id)
        known_titles.add(title_key)

    if not approved:
        print("nothing approved")
        return 1

    papers.extend(approved)
    save_papers(papers)
    approved_ids = {paper["id"] for paper in approved}
    remaining = [entry for entry in pending if strip_version(entry["id"]) not in approved_ids]
    save_pending(remaining)
    print(f"library: {len(papers)} papers (+{len(approved)}) | queue: {len(remaining)} pending")
    return 0


def command_reject(pending: list[dict], args) -> int:
    rejected = load_rejected()
    known = {strip_version(item["id"]) for item in rejected}
    removed = 0
    for raw_id in args.ids:
        entry = find_entry(pending, raw_id)
        if not entry:
            print(f"! not in pending: {raw_id}")
            continue
        if strip_version(entry["id"]) not in known:
            rejected.append(
                {
                    "id": strip_version(entry["id"]),
                    "title": entry["title"],
                    "category": entry.get("category"),
                    "score": entry.get("score"),
                    "reason": args.reason or "",
                    "rejected_at": today_iso(),
                }
            )
            known.add(strip_version(entry["id"]))
        pending.remove(entry)
        removed += 1

    if removed:
        save_rejected(rejected)
        save_pending(pending)
    print(f"rejected {removed} | queue: {len(pending)} pending")
    return 0


def command_stats(pending: list[dict], args) -> int:
    papers = load_papers()
    rejected = load_rejected()
    meta = load_meta()

    print(f"library: {len(papers)} papers")
    for category, label in CATEGORY_LABELS.items():
        count = sum(1 for paper in papers if paper["category"] == category)
        print(f"  {label:<20} {count:>3}")
    print(f"\nqueue:   {len(pending)} pending")
    for category, label in CATEGORY_LABELS.items():
        count = sum(1 for entry in pending if entry["category"] == category)
        if count:
            print(f"  {label:<20} {count:>3}")
    print(f"rejected: {len(rejected)}")
    if pending:
        best = max(pending, key=lambda entry: entry.get("score", 0))
        print(f"top candidate: [{best.get('score')}] {best['id']} {best['title'][:70]}")
    if meta.get("last_fetch"):
        print(
            f"last fetch: {meta['last_fetch']} "
            f"({meta.get('last_fetch_scanned', 0)} scanned, {meta.get('last_fetch_added', 0)} queued)"
        )
    if meta.get("last_enrich"):
        print(
            f"last enrich: {meta['last_enrich']} "
            f"({meta.get('last_enrich_updated', 0)} updated)"
        )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    list_parser = sub.add_parser("list", help="show the pending queue")
    list_parser.add_argument("--top", type=int, default=25)
    list_parser.add_argument("--category", choices=list(CATEGORY_LABELS))
    list_parser.add_argument("--sort", choices=["score", "date"], default="score")

    show_parser = sub.add_parser("show", help="inspect one pending paper")
    show_parser.add_argument("id")

    edit_parser = sub.add_parser("edit", help="adjust category, blurb, tags, alias or code")
    edit_parser.add_argument("id")
    edit_parser.add_argument("--category", choices=list(CATEGORY_LABELS))
    edit_parser.add_argument("--blurb")
    edit_parser.add_argument("--tags")
    edit_parser.add_argument("--code")
    edit_parser.add_argument("--alias")

    approve_parser = sub.add_parser("approve", help="move pending papers into papers.js")
    approve_parser.add_argument("ids", nargs="*")
    approve_parser.add_argument("--all", action="store_true")
    approve_parser.add_argument("--min-score", type=int)
    approve_parser.add_argument("--code", help="override the detected code URL")
    approve_parser.add_argument("--no-verify", action="store_true", help="skip the code link check")

    reject_parser = sub.add_parser("reject", help="drop pending papers into rejected.json")
    reject_parser.add_argument("ids", nargs="+")
    reject_parser.add_argument("--reason", default="")

    sub.add_parser("stats", help="counts and last-run details")

    args = parser.parse_args()
    pending = load_pending()

    handlers = {
        "list": command_list,
        "show": command_show,
        "edit": command_edit,
        "approve": command_approve,
        "reject": command_reject,
        "stats": command_stats,
    }
    return handlers[args.command](pending, args)


if __name__ == "__main__":
    sys.exit(main())
