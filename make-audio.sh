#!/bin/bash
# Records every sentence the booth can say, using the Hindi voice "Lekha" that comes with macOS.
# Run it once on a Mac:  bash make-audio.sh
# The recordings go into app/audio/ and the booth plays them instead of Chrome's own voice.
cd "$(dirname "$0")" || exit 1
mkdir -p app/audio
total=$(grep -c . app/audio-manifest.tsv)
n=0
while IFS=$'\t' read -r key text; do
  [ -z "$key" ] && continue
  n=$((n + 1))
  out="app/audio/$key.m4a"
  if [ ! -f "$out" ]; then
    say -v Lekha -r 160 -o "/tmp/saksham_$key.aiff" "$text" \
      && afconvert -f m4af -d aac "/tmp/saksham_$key.aiff" "$out" \
      && rm -f "/tmp/saksham_$key.aiff"
  fi
  printf "\r%s of %s" "$n" "$total"
done < app/audio-manifest.tsv
echo
echo "Done. $(ls app/audio | wc -l | tr -d ' ') recordings are in app/audio"
