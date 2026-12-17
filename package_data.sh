#!/usr/bin/env bash
# Packs the site data (static/data, packs, icons, list/thumbs/cards images) and the brand files (favicon, logo) into web-data.tar.gz, to upload as an asset of the GitHub
# release tagged "data" (see .github/workflows/pages.yml). Generate it first, in the data repo:
# python3 exportar_web.py <generar_output>
set -euo pipefail
cd "$(dirname "$0")/static"
test -f data/cards.json || { echo "Missing static/data: run exportar_web.py in otn-enciclopedia-datos" >&2; exit 1; }
tar -czf ../web-data.tar.gz data packs icons list thumbs cards favicon.ico logo_h80.png logo_h120.png
cd ..
ls -lh web-data.tar.gz
sha256sum web-data.tar.gz
