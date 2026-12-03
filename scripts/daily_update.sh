#!/usr/bin/env bash
# Local equivalent of the daily GitHub Action.
#
# Install with cron:
#   17 6 * * *  cd /path/to/site && ./scripts/daily_update.sh >> data/update.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."

python3 scripts/fetch_papers.py --max-results "${MAX_RESULTS:-100}"
python3 scripts/enrich_papers.py --limit "${ENRICH_LIMIT:-25}"
