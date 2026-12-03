"""Shared helpers for the Signal & Noise paper pipeline.

Stdlib only: this project deliberately has no build step or dependencies.
"""

from __future__ import annotations

import json
import os
import re
import tempfile
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PENDING_PATH = DATA_DIR / "pending.json"
REJECTED_PATH = DATA_DIR / "rejected.json"
META_PATH = DATA_DIR / "meta.json"
PAPERS_PATH = ROOT / "papers.js"
INDEX_PATH = ROOT / "index.html"
README_PATH = ROOT / "README.md"

CATEGORY_LABELS = {
    "tta": "Text-to-audio",
    "music": "Music",
    "speech": "Speech & voice",
    "codec": "Codecs & vocoders",
    "vta": "Video-to-audio",
}

PAPERS_HEADER = (
    "/* Paper metadata retrieved from the arXiv API. "
    "Summaries and tags are editorial. */\n"
)


# ---------- files ----------

def load_json(path: Path, fallback):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return fallback


def save_json(path: Path, value) -> None:
    """Write JSON atomically so a killed job never leaves a half file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(value, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def load_papers() -> list[dict]:
    text = PAPERS_PATH.read_text(encoding="utf-8")
    match = re.search(r"const\s+PAPERS\s*=\s*(\[.*\])\s*;", text, re.S)
    if not match:
        raise SystemExit(f"Could not find the PAPERS array in {PAPERS_PATH}")
    return json.loads(match.group(1))


def save_papers(papers: list[dict]) -> None:
    papers = sorted(papers, key=lambda paper: (paper.get("date", ""), paper.get("title", "")))
    body = json.dumps(papers, indent=2, ensure_ascii=False)
    PAPERS_PATH.write_text(f"{PAPERS_HEADER}const PAPERS = {body};\n", encoding="utf-8")
    sync_site(papers)


def load_pending() -> list[dict]:
    return load_json(PENDING_PATH, [])


def save_pending(entries: list[dict]) -> None:
    entries = sorted(entries, key=lambda item: item.get("date", ""), reverse=True)
    save_json(PENDING_PATH, entries)


def load_rejected() -> list[dict]:
    return load_json(REJECTED_PATH, [])


def save_rejected(entries: list[dict]) -> None:
    entries = sorted(entries, key=lambda item: item.get("rejected_at", ""), reverse=True)
    save_json(REJECTED_PATH, entries)


def load_meta() -> dict:
    return load_json(META_PATH, {})


def save_meta(meta: dict) -> None:
    save_json(META_PATH, meta)


# ---------- identifiers ----------

def strip_version(arxiv_id: str) -> str:
    return re.sub(r"v\d+$", "", str(arxiv_id).strip())


def normalize_title(title: str) -> str:
    text = unicodedata.normalize("NFKD", str(title))
    text = "".join(char for char in text if not unicodedata.combining(char))
    text = re.sub(r"[^a-z0-9]+", " ", text.lower())
    return re.sub(r"\s+", " ", text).strip()


def normalize_id(arxiv_id: str) -> str:
    return strip_version(str(arxiv_id).split("/abs/")[-1].split("/")[-1])


def arxiv_url(arxiv_id: str) -> str:
    return f"https://arxiv.org/abs/{strip_version(arxiv_id)}"


# ---------- timestamps ----------

def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def today_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


# ---------- static site sync ----------

def site_stats(papers: list[dict]) -> tuple[int, int, int]:
    years = [int(paper["year"]) for paper in papers if paper.get("year")]
    if not years:
        return len(papers), 2025, 2025
    return len(papers), min(years), max(years)


def sync_site(papers: list[dict]) -> None:
    """Keep hard-coded counts and year ranges in the HTML/README accurate."""
    count, first_year, last_year = site_stats(papers)
    long_span = f"{first_year}\u2013{last_year}"
    short_span = f"{first_year}\u2013{str(last_year)[2:]}"
    spaced_span = f"{first_year} \u2014 {last_year}"

    if INDEX_PATH.exists():
        html = INDEX_PATH.read_text(encoding="utf-8")
        html = re.sub(
            r"(A curated library of )\d+( foundational papers)",
            rf"\g<1>{count}\g<2>",
            html,
        )
        html = re.sub(
            r"(A curated field guide \u00b7 )\d{4}\u2013\d{4}",
            rf"\g<1>{long_span}",
            html,
        )
        html = re.sub(
            r'(<dd id="statPapers">)\d+(</dd>)',
            rf"\g<1>{count}\g<2>",
            html,
        )
        html = re.sub(
            r'(<dd id="statSpan">)[^<]*(</dd>)',
            rf"\g<1>{short_span}\g<2>",
            html,
        )
        html = re.sub(
            r'(<span class="mono" id="monitorSpan">)[^<]*(</span>)',
            rf"\g<1>{spaced_span}\g<2>",
            html,
        )
        html = re.sub(
            r"(Showing )\d+( papers)",
            rf"\g<1>{count}\g<2>",
            html,
        )
        html = re.sub(
            r'(<span id="aboutCount">)\d+(</span>)',
            rf"\g<1>{count}\g<2>",
            html,
        )
        INDEX_PATH.write_text(html, encoding="utf-8")

    if README_PATH.exists():
        readme = README_PATH.read_text(encoding="utf-8")
        readme = re.sub(
            r"(library of )\d+( foundational papers)",
            rf"\g<1>{count}\g<2>",
            readme,
        )
        readme = re.sub(
            r"(\*\*)\d+( papers across)",
            rf"\g<1>{count}\g<2>",
            readme,
        )
        README_PATH.write_text(readme, encoding="utf-8")
