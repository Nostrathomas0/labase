#!/bin/sh
# Copy the authoring scripts to /tmp, where they expect to live.
cd "$(dirname "$0")/scripts" || exit 1
for d in */; do mkdir -p "/tmp/$d"; cp "$d"* "/tmp/$d"; done
cp g4p_gi.py /tmp/
echo "Scripts copied to /tmp."
