#!/bin/sh
# Keeps a full copy of the repo on this computer. Usage: sh scripts/backup.sh <repo URL>
set -e
dir="$HOME/catalog-backup.git"
if [ -d "$dir" ]; then git -C "$dir" remote update; else git clone --mirror "$1" "$dir"; fi
