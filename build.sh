#!/bin/sh
# Builds everything into dist/. Needs Python 3 with fonttools and brotli (pip install fonttools brotli).
set -e
cd "$(dirname "$0")/src"
python3 -W ignore patch8.py
python3 -W ignore css8.py
python3 build.py | grep KB
python3 site.py
cp ../README-website.txt ../dist/
