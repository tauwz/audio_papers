#!/usr/bin/env python3
"""Daily arXiv harvest for the Signal & Noise paper queue.

Fetches recent audio/speech/music preprints, scores them against the site's
five research areas, and appends credible matches to data/pending.json for
human review. Never edits papers.js on its own.

Usage:
    python3 scripts/fetch_papers.py
    python3 scripts/fetch_papers.py --max-results 200 --min-score 8
    python3 scripts/fetch_papers.py --dry-run
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

from common import (
    PENDING_PATH,
    load_meta,
    load_papers,
    load_pending,
    load_rejected,
    normalize_id,
    normalize_title,
    now_iso,
    save_meta,
    save_pending,
    strip_version,
    today_iso,
)

ARXIV_API = "https://export.arxiv.org/api/query"
USER_AGENT = "signal-noise-paper-index/1.0 (arXiv metadata harvester)"

# One broad query, then a local relevance pass. arXiv phrase search is fuzzy,
# so the scoring below is what actually decides whether a paper belongs.
ARXIV_QUERY = (
    "(cat:eess.AS OR cat:cs.SD OR cat:cs.CL OR cat:cs.MM) AND ("
    'abs:"audio generation" OR abs:"text-to-audio" OR abs:"text to audio" OR '
    'abs:"text-to-speech" OR abs:"speech synthesis" OR abs:"voice cloning" OR '
    'abs:"music generation" OR abs:"song generation" OR abs:"audio synthesis" OR '
    'abs:"sound generation" OR abs:"sound effects" OR abs:"foley" OR '
    'abs:"video-to-audio" OR abs:"video to audio" OR abs:"audio codec" OR '
    'abs:"neural audio codec" OR abs:"audio tokenizer" OR abs:"speech tokenizer" OR '
    'abs:"vocoder" OR abs:"audio language model"'
    ")"
)

# (label, weight, pattern). A title hit scores double an abstract hit; the
# first matching rule for a label wins so a phrase is not counted twice.
CATEGORY_RULES: dict[str, list[tuple[str, int, str]]] = {
    "tta": [
        ("text-to-audio", 6, r"\btext[- ]to[- ]audio\b"),
        ("anything-to-audio", 6, r"\banything[- ]to[- ]audio\b"),
        ("text-to-sound", 5, r"\btext[- ]to[- ](?:sound|sfx)\b"),
        ("audio generation", 4, r"\baudio generation\b"),
        ("sound generation", 4, r"\bsound generation\b"),
        ("audio synthesis", 3, r"\baudio synthesis\b"),
        ("sound effects", 3, r"\bsound effects?\b|\bsfx\b"),
        ("foley", 3, r"\bfoley\b"),
        ("generative audio", 3, r"\bgenerative audio\b"),
        ("audio diffusion", 2, r"\baudio diffusion\b"),
    ],
    "music": [
        ("text-to-music", 6, r"\btext[- ]to[- ]music\b"),
        ("song generation", 6, r"\b(?:full[- ])?song generation\b"),
        ("music generation", 5, r"\bmusic generation\b"),
        ("full-song", 5, r"\bfull[- ](?:length|song)\b"),
        ("music synthesis", 4, r"\bmusic synthesis\b"),
        ("singing voice", 4, r"\bsinging voice\b|\bsinging synthesis\b"),
        ("symbolic music", 4, r"\bsymbolic music\b"),
        ("lyrics", 2, r"\blyrics?\b"),
        ("melody", 2, r"\bmelod(?:y|ies|ic)\b"),
        ("accompaniment", 2, r"\baccompaniment\b"),
        ("MIDI", 2, r"\bMIDI\b"),
        ("music", 1, r"\bmusic(?:al)?\b"),
    ],
    "speech": [
        ("text-to-speech", 6, r"\btext[- ]to[- ]speech\b"),
        ("speech synthesis", 5, r"\bspeech synthesis\b"),
        ("TTS", 5, r"\bTTS\b"),
        ("voice cloning", 5, r"\bvoice cloning\b"),
        ("zero-shot speech", 5, r"\bzero[- ]shot (?:speech|tts|voice)\b"),
        ("speech generation", 4, r"\bspeech generation\b"),
        ("voice conversion", 4, r"\bvoice conversion\b"),
        ("expressive speech", 4, r"\bexpressive (?:speech|tts|voice)\b"),
        ("spoken dialogue", 4, r"\bspoken dialogue\b"),
        ("neural speech", 2, r"\bneural speech\b"),
        ("prosody", 1, r"\bprosod(?:y|ic)\b"),
        ("speech", 1, r"\bspeech\b"),
    ],
    "codec": [
        ("neural audio codec", 6, r"\bneural (?:audio )?codec\b"),
        ("audio tokenizer", 6, r"\baudio tokeni[sz]er\b"),
        ("speech tokenizer", 6, r"\bspeech tokeni[sz]er\b"),
        ("audio codec", 5, r"\baudio codec\b"),
        ("speech codec", 5, r"\bspeech codec\b"),
        ("vocoder", 5, r"\bvocoder\b"),
        ("residual vector quantization", 5, r"\bresidual vector quanti[sz]"),
        ("discrete audio tokens", 5, r"\bdiscrete (?:audio|speech) (?:tokens|units)\b"),
        ("audio tokenization", 5, r"\baudio tokeni[sz]ation\b"),
        ("RVQ", 4, r"\bRVQ\b"),
        ("waveform generation", 3, r"\bwaveform generation\b"),
        ("quantization", 2, r"\bquanti[sz](?:ation|er)\b"),
        ("tokenizer", 2, r"\btokeni[sz]er\b"),
        ("audio representation", 2, r"\baudio representation\b"),
        ("latent audio", 1, r"\blatent audio\b"),
    ],
    "vta": [
        ("video-to-audio", 7, r"\bvideo[- ]to[- ](?:spatial[- ])?audio\b"),
        ("video-to-sound", 7, r"\bvideo[- ]to[- ](?:spatial[- ])?sound\b"),
        ("foley", 5, r"\bfoley\b"),
        ("audio-visual generation", 5, r"\baudio[- ]visual (?:generation|synthesis)\b"),
        ("silent video", 5, r"\bsilent video\b"),
        ("video soundtrack", 5, r"\bvideo sound(?:track)?\b"),
        ("visually-guided audio", 5, r"\bvisually[- ](?:guided|driven) audio\b"),
        ("audio for video", 5, r"\baudio (?:generation )?for video\b"),
    ],
}

# Applied to every category. These keep recognition/detection/evaluation
# papers from crowding out generative work in the queue.
NEGATIVE_RULES: list[tuple[str, int, str]] = [
    ("diarization", 8, r"\bdiari[sz]ation\b"),
    ("deepfake detection", 5, r"\bdeepfake\b|\bspoofing\b|\banti-spoof"),
    ("forensics", 4, r"\bforensic\b|\bfingerprint"),
    ("watermarking", 4, r"\bwatermark"),
    ("adversarial attack", 3, r"\battack\b|\badversarial\b"),
    ("recognition", 4, r"\bspeech recognition\b|\basr\b"),
    ("classification", 3, r"\bclassification\b"),
    ("detection", 3, r"\bdetection\b"),
    ("retrieval", 3, r"\bretrieval\b"),
    ("captioning", 3, r"\bcaptioning\b"),
    ("transcription", 3, r"\btranscription\b"),
    ("source separation", 3, r"\bsource separation\b"),
    ("speech enhancement", 3, r"\bspeech enhancement\b|\bdenois"),
    ("beamforming", 4, r"\bbeamform"),
    ("annotation", 2, r"\bannotation\b"),
    ("evaluation", 3, r"\bevaluat(?:e|ing|ion)\b"),
    ("assessment", 3, r"\bassess(?:ment|ing)?\b"),
    ("benchmark", 2, r"\bbenchmark\b"),
    ("analysis", 2, r"\banalys[ie]s\b|\banalyz"),
    ("judge", 4, r"\bjudge\b"),
    ("metrics", 4, r"\bmetrics?\b"),
    ("limitations", 3, r"\blimitation"),
    ("investigation", 3, r"\binvestigat"),
    ("anonymization", 4, r"\banonymi[sz]"),
    ("pronunciation scoring", 2, r"\bpronunciation\b|\bscoring\b"),
]

TAG_RULES: list[tuple[str, str]] = [
    ("diffusion", r"\bdiffusion\b"),
    ("autoregressive", r"\bauto-?regressive\b"),
    ("transformer", r"\btransformer\b"),
    ("flow matching", r"\bflow matching\b"),
    ("GAN", r"\bGAN\b|\bgenerative adversarial\b"),
    ("VAE", r"\bVAE\b|\bvariational autoencoder\b"),
    ("LLM", r"\blarge language model\b|\bLLM\b"),
    ("zero-shot", r"\bzero[- ]shot\b"),
    ("multimodal", r"\bmulti-?modal\b"),
    ("long-form", r"\blong[- ]form\b"),
    ("streaming", r"\bstreaming\b|\breal[- ]time\b"),
    ("discrete tokens", r"\bdiscrete (?:audio|speech)? ?(?:tokens|units)\b"),
    ("RVQ", r"\bresidual vector quanti[sz]"),
    ("neural codec", r"\bneural (?:audio )?codec\b"),
    ("voice cloning", r"\bvoice cloning\b"),
    ("singing", r"\bsinging\b"),
    ("foley", r"\bfoley\b"),
    ("sound effects", r"\bsound effects?\b"),
    ("audio-visual", r"\baudio[- ]visual\b"),
    ("benchmark", r"\bbenchmark\b"),
    ("dataset", r"\bdataset\b"),
    ("controllable", r"\bcontrollable\b|\bcontrollability\b"),
    ("multilingual", r"\bmultilingual\b"),
    ("emotion", r"\bemotion(?:al)?\b"),
    ("prosody", r"\bprosod(?:y|ic)\b"),
    ("open-source", r"\bopen[- ]source\b"),
    ("speech", r"\bspeech\b"),
    ("music", r"\bmusic(?:al)?\b"),
]

GITHUB_RE = re.compile(r"https?://(?:www\.)?github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
ARXIV_ARTIFACT_RE = re.compile(r"arXiv:\s*\d{4}\.\d{4,5}(?:v\d+)?(?:\s*\[[^\]]+\])?", re.I)
SENTENCE_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z\u201c\"(])")

ATOM = {"a": "http://www.w3.org/2005/Atom", "arxiv": "http://arxiv.org/schemas/atom"}


def fetch(url: str, attempts: int = 3) -> bytes:
    last_error: Exception | None = None
    for attempt in range(attempts):
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return response.read()
        except (urllib.error.URLError, TimeoutError) as error:
            last_error = error
            if attempt + 1 < attempts:
                time.sleep(5 * (attempt + 1))
    raise SystemExit(f"arXiv request failed after {attempts} attempts: {last_error}")


def parse_entries(xml_bytes: bytes) -> list[dict]:
    root = ET.fromstring(xml_bytes)
    entries = []
    for node in root.findall("a:entry", ATOM):
        raw_id = node.findtext("a:id", default="", namespaces=ATOM)
        arxiv_id = normalize_id(raw_id)
        if not arxiv_id:
            continue

        title = clean_text(node.findtext("a:title", default="", namespaces=ATOM))
        summary = clean_text(node.findtext("a:summary", default="", namespaces=ATOM))
        published = node.findtext("a:published", default="", namespaces=ATOM)
        updated = node.findtext("a:updated", default="", namespaces=ATOM)
        if not title or not summary or not published:
            continue

        authors = [
            clean_text(author.findtext("a:name", default="", namespaces=ATOM))
            for author in node.findall("a:author", ATOM)
        ]
        authors = [name for name in authors if name]

        primary = node.find("arxiv:primary_category", ATOM)
        categories = [
            category.get("term")
            for category in node.findall("a:category", ATOM)
            if category.get("term")
        ]

        comment = clean_text(node.findtext("arxiv:comment", default="", namespaces=ATOM))
        journal_ref = clean_text(node.findtext("arxiv:journal_ref", default="", namespaces=ATOM))
        doi = clean_text(node.findtext("arxiv:doi", default="", namespaces=ATOM))

        entries.append(
            {
                "id": arxiv_id,
                "title": title,
                "authors": authors,
                "summary": summary,
                "published": published[:10],
                "updated": updated[:10],
                "primary_category": primary.get("term") if primary is not None else None,
                "categories": categories,
                "comment": comment,
                "journal_ref": journal_ref,
                "doi": doi or None,
            }
        )
    return entries


def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(value or "")).strip()


def score_entry(entry: dict) -> tuple[str | None, int, list[str]]:
    """Score one paper without letting synonyms stack into a false positive.

    The strongest phrase decides the category, with a tiny bonus for a second
    independent signal. Off-topic markers in the title subtract heavily;
    markers found only in the abstract subtract a token amount so an
    incidental mention (e.g. "we compare against a speech recognizer") does
    not disqualify an otherwise relevant paper.
    """
    title = entry["title"]
    abstract = entry["summary"]

    neg_title = [weight for label, weight, pattern in NEGATIVE_RULES if re.search(pattern, title, re.I)]
    neg_abstract = [label for label, weight, pattern in NEGATIVE_RULES if re.search(pattern, abstract, re.I)]
    penalty = (max(neg_title) * 2 if neg_title else 0) + (1 if neg_abstract else 0)
    negatives = sorted({label for label, weight, pattern in NEGATIVE_RULES if re.search(pattern, f"{title} {abstract}", re.I)})

    best_category = None
    best_score = 0
    best_matched: list[str] = []
    for category, rules in CATEGORY_RULES.items():
        title_hits = [(weight, label) for label, weight, pattern in rules if re.search(pattern, title, re.I)]
        abstract_hits = [(weight, label) for label, weight, pattern in rules if re.search(pattern, abstract, re.I)]

        best_title = max((weight for weight, label in title_hits), default=0)
        best_abstract = max((weight for weight, label in abstract_hits), default=0)
        # A title phrase is a much stronger commitment than an abstract mention.
        if best_title < 4 and best_abstract < 5:
            continue

        base = max(best_title * 3, best_abstract * 2)
        distinct = len({label for weight, label in title_hits + abstract_hits})
        score = base + min(2, max(0, distinct - 1)) - penalty
        matched = [label for weight, label in sorted(title_hits + abstract_hits, reverse=True)]

        if score > best_score:
            best_category = category
            best_score = score
            best_matched = list(dict.fromkeys(matched))

    if best_category is None:
        return None, 0, negatives
    return best_category, best_score, best_matched + [f"-{name}" for name in negatives]


def make_blurb(abstract: str, limit: int = 235) -> str:
    text = ARXIV_ARTIFACT_RE.sub("", abstract)
    text = re.sub(r"\$[^$]*\$", " ", text)
    text = re.sub(r"\\[a-zA-Z]+\{([^{}]*)\}", r"\1", text)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"^Abstract[:\s-]+", "", text, flags=re.I)

    sentences = [sentence.strip() for sentence in SENTENCE_RE.split(text) if sentence.strip()]
    if not sentences:
        return ""

    blurb = ""
    for sentence in sentences:
        candidate = f"{blurb} {sentence}".strip()
        if blurb and len(candidate) > limit:
            break
        blurb = candidate
        if len(blurb) >= 120:
            break

    if len(blurb) > limit:
        blurb = blurb[:limit].rsplit(" ", 1)[0].rstrip(" ,;:") + "\u2026"
    return blurb


def make_tags(entry: dict, category: str, limit: int = 4) -> list[str]:
    haystack = f"{entry['title']} {entry['summary']}"
    tags = [label for label, pattern in TAG_RULES if re.search(pattern, haystack, re.I)]
    # A category word alone is a weak tag; keep the more specific ones first.
    generic = {"speech", "music", "benchmark", "dataset"}
    ordered = [tag for tag in tags if tag not in generic] + [tag for tag in tags if tag in generic]
    return ordered[:limit]


def code_candidate(entry: dict) -> str | None:
    match = GITHUB_RE.search(f"{entry['summary']} {entry['comment']}")
    return match.group(0).rstrip(".,);") if match else None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-results", type=int, default=100)
    parser.add_argument("--min-score", type=int, default=13)
    parser.add_argument("--dry-run", action="store_true", help="report matches without writing")
    args = parser.parse_args()

    papers = load_papers()
    pending = load_pending()
    rejected = load_rejected()

    known_ids = {strip_version(paper["id"]) for paper in papers}
    known_ids |= {strip_version(item["id"]) for item in pending}
    rejected_ids = {strip_version(item["id"]) for item in rejected}
    known_titles = {normalize_title(paper["title"]) for paper in papers}
    known_titles |= {normalize_title(item["title"]) for item in pending}
    known_titles |= {normalize_title(item["alias"]) for item in pending if item.get("alias")}

    params = urllib.parse.urlencode(
        {
            "search_query": ARXIV_QUERY,
            "start": 0,
            "max_results": max(1, min(args.max_results, 500)),
            "sortBy": "submittedDate",
            "sortOrder": "descending",
        }
    )
    xml_bytes = fetch(f"{ARXIV_API}?{params}")
    entries = parse_entries(xml_bytes)
    print(f"arXiv returned {len(entries)} entries")

    added: list[dict] = []
    skipped_known = skipped_low = skipped_title = 0

    for entry in entries:
        arxiv_id = strip_version(entry["id"])
        if arxiv_id in known_ids or arxiv_id in rejected_ids:
            skipped_known += 1
            continue
        if normalize_title(entry["title"]) in known_titles:
            skipped_title += 1
            continue
        if re.search(r"\b(withdrawn|retracted)\b", entry["title"], re.I):
            continue

        category, score, matched = score_entry(entry)
        if not category or score < args.min_score:
            skipped_low += 1
            continue

        entry_date = entry["published"]
        try:
            year = int(entry_date[:4])
        except ValueError:
            continue

        blurb = make_blurb(entry["summary"])
        if len(blurb) < 60:
            skipped_low += 1
            continue

        record = {
            "id": arxiv_id,
            "title": entry["title"],
            "authors": entry["authors"],
            "year": year,
            "date": entry_date,
            "category": category,
            "alias": None,
            "blurb": blurb,
            "tags": make_tags(entry, category),
            "code": None,
            "abstract": entry["summary"],
            "score": score,
            "matched": matched,
            "source": "arxiv",
            "fetched": today_iso(),
            "code_candidate": code_candidate(entry),
            "doi": entry["doi"],
            "venue": None,
            "citations": None,
            "arxiv_categories": entry["categories"],
            "status": "pending",
        }
        added.append(record)
        known_ids.add(arxiv_id)
        known_titles.add(normalize_title(entry["title"]))

    added.sort(key=lambda item: item["score"], reverse=True)

    print(
        f"kept {len(added)} new | skipped {skipped_known} known, "
        f"{skipped_title} duplicate titles, {skipped_low} below threshold"
    )
    for item in added:
        flag = f" code:{item['code_candidate']}" if item["code_candidate"] else ""
        print(f"  [{item['score']:>2}] {item['date']} {item['category']:<5} {item['id']}  {item['title'][:88]}{flag}")

    if args.dry_run:
        print("dry run: nothing written")
        return 0

    if added:
        pending.extend(added)
        save_pending(pending)

    meta = load_meta()
    meta.update(
        {
            "last_fetch": now_iso(),
            "last_fetch_scanned": len(entries),
            "last_fetch_added": len(added),
            "last_fetch_pending": len(pending),
        }
    )
    save_meta(meta)
    print(f"queue: {len(pending)} pending ({PENDING_PATH.relative_to(PENDING_PATH.parent.parent)})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
