#!/bin/sh
# Browser checks on dist/. Build first. Needs Node with Playwright and Chromium.
#   tests/run.sh pages   every lesson and page, 4 set-ups
#   tests/run.sh quiz    all quiz and game types
#   tests/run.sh site    the website: layout, moving progress, offline use
# With no argument it runs the three in turn. tests/au.js (recitation) and tests/tw.js
# (Tafheem) need the internet, so run them by hand with a server on port 8123.
cd "$(dirname "$0")/.."
mkdir -p shots
[ $# = 0 ] && set -- pages quiz site
for part; do case $part in
pages)
  P=""; for r in 1-41 42-82 83-123; do node tests/u.js $r > shots/u$r.log 2>&1 & P="$P $!"; done; wait $P
  cat shots/u*.log | grep . ;;
quiz)
  seq 0 22 | xargs -P 4 -I{} node tests/v8.js {} > shots/quiz.log 2>&1
  echo "quizzes ok: $(grep -ci ok shots/quiz.log) of 23" ;;
site)
  cp tests/frame.html dist/
  python3 -m http.server 8123 --directory dist >/dev/null 2>&1 & S=$!
  sleep 1; P=""; for t in ov z8 site of; do node tests/$t.js > shots/$t.log 2>&1 & P="$P $!"; done; wait $P
  kill $S; tail -n 12 shots/ov.log shots/z8.log shots/site.log shots/of.log ;;
esac; done
