# Signal & Noise

A curated, single-page library of 63 foundational papers on AI sound generation — from WaveNet and neural audio codecs to text-to-music, zero-shot speech, and video-to-audio.

## Run it

No build step or dependencies. From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

You can also open `index.html` directly in a browser; all assets are local.

## Features

- **63 papers across 5 areas** — text-to-audio, music, speech, codecs/vocoders, and video-to-audio.
- **Search** by title, author, method, tag, venue, year, or arXiv ID. Press `/` to focus the search field.
- **Filters and sorting** — filter by research area, sort by date or title.
- **Open-source filters** — show only papers with a public code repository, or jump straight to the open-source music subset.
- **Saved reading list** — bookmark papers; stored locally in the browser.
- **BibTeX citations** — each card opens a ready-to-copy citation dialog.
- **Published-version links** — papers with a DOI get a direct DOI link and a venue-aware citation.
- **Source directory** — every feed and API behind the index, with current availability and what the automation actually uses.
- **Light and dark themes** — light by default, remembered locally.
- **Responsive layout** with reduced-motion support and keyboard-accessible controls.

## Keeping the library current

The site stays static, but the paper queue updates itself. Three stages, with a human gate before anything is published:

1. **Daily harvest** — `scripts/fetch_papers.py` queries the arXiv API for recent work in `eess.AS`, `cs.SD`, `cs.CL`, and `cs.MM`, then scores each result against the five research areas. Off-topic markers (recognition, diarization, watermarking, evaluation-only work) subtract points. Only credible matches enter `data/pending.json`.
2. **Weekly enrichment** — `scripts/enrich_papers.py` looks up published versions via OpenAlex and Crossref, filling in venue, DOI, citation count, and publication date. Matches are title-checked and never accepted from arXiv's own DOI.
3. **Human review** — `scripts/manage.py` lists the queue, shows abstracts, and promotes or rejects entries. `papers.js` changes only when you approve a paper, and the site's counts and year range are synced automatically.

### Review commands

```bash
python3 scripts/manage.py stats                 # library + queue overview
python3 scripts/manage.py list --top 20         # strongest candidates first
python3 scripts/manage.py list --sort date      # newest first
python3 scripts/manage.py show 2612.01638       # full abstract + suggested metadata

python3 scripts/manage.py edit 2612.01638 \
  --category music \
  --blurb "One-sentence editorial summary." \
  --tags "full-song,diffusion" \
  --code https://github.com/owner/repo

python3 scripts/manage.py approve 2612.01638    # verifies the code link, then publishes
python3 scripts/manage.py reject 2612.01638 --reason "evaluation paper, not a method"
```

To accept everything above a confidence threshold in one go:

```bash
python3 scripts/manage.py approve --all --min-score 16
```

Approval verifies any detected GitHub link with an HTTP request before adding it. Edit the blurb first if the automatic summary reads like an abstract opening.

### Automation

Two GitHub Actions run the loop once this directory is a repository on GitHub:

| Workflow | Schedule | What it does |
| --- | --- | --- |
| `.github/workflows/harvest-papers.yml` | daily at 06:17 UTC | harvests arXiv, enriches a slice of the queue, commits `data/` |
| `.github/workflows/enrich-papers.yml` | Mondays at 06:47 UTC | refreshes venue/DOI data for the whole queue |

Set an `OPENALEX_MAILTO` repository secret to join OpenAlex's polite pool.

To run it locally instead, use `scripts/daily_update.sh` and a cron entry:

```cron
17 6 * * *  cd /path/to/site && ./scripts/daily_update.sh >> data/update.log 2>&1
47 6 * * 1  cd /path/to/site && python3 scripts/enrich_papers.py --limit 0 >> data/update.log 2>&1
```

### Tuning

Scoring weights and negative filters live at the top of `scripts/fetch_papers.py`. The default threshold is intentionally conservative; raise `--min-score` for a smaller, higher-precision queue, or lower it to widen the net. The queue is a triage list, not a publication feed — a large backlog is normal after a busy arXiv week.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and content |
| `styles.css` | Theme, layout, and responsive styles |
| `papers.js` | Published paper dataset |
| `app.js` | Search, filtering, sorting, saving, citations, theme |
| `scripts/fetch_papers.py` | Daily arXiv harvest and relevance scoring |
| `scripts/enrich_papers.py` | OpenAlex/Crossref metadata lookup |
| `scripts/manage.py` | Review, edit, approve, and reject queue entries |
| `scripts/common.py` | Shared paths, JSON helpers, and site sync |
| `data/pending.json` | Review queue (not published to the site) |
| `data/rejected.json` | Rejected entries, kept so they are not re-queued |
| `data/meta.json` | Last fetch/enrichment timestamps |

## Data

Paper titles, authors, dates, and arXiv IDs come from the public [arXiv API](https://export.arxiv.org/api/query). Venue and DOI data come from [OpenAlex](https://openalex.org) and [Crossref](https://api.crossref.org). Every paper card links to its arXiv abstract page; published versions are linked when a DOI is known. Code links point to official or author repositories where one is available, and are HTTP-checked at approval time.

The one-line summaries, category assignments, and tags are editorial and intentionally brief. This site is not affiliated with arXiv.
