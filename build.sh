#!/usr/bin/env bash
# Builds everything into dist/. Once, before the first time:
#   pip install -r requirements.txt && npm install && npx playwright install chromium
set -euo pipefail
cd "$(dirname "$0")"
python3 build/data.py
python3 build/sirah.py
python3 build/fonts.py
node build/site.mjs "$@"
