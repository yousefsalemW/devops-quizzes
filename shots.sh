#!/bin/bash
# shots.sh <path?query> <out> <w> <h> ...
cd /home/claude/site && (npx vite preview --port 4173 --strictPort >/tmp/vp.log 2>&1 &) ; sleep 2
while [ $# -gt 0 ]; do
  google-chrome --headless=new --no-sandbox --hide-scrollbars --virtual-time-budget=4000 --screenshot=$2 --window-size=$3,$4 "http://localhost:4173$1" >/dev/null 2>&1
  shift 4
done
pkill -f "vite preview" 
