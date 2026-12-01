#!/usr/bin/env python3
"""Download Pixabay clips that shots.yaml references but the repo does not store.

Usage: PIXABAY_KEY=... python3 tools/fetch_assets.py examples/test10/shots.yaml
Any `src: pixabay_video_<id>.mp4` missing from the assets dir is fetched by id.
"""
import json, os, re, sys, urllib.request, yaml
from pathlib import Path

spec_path = Path(sys.argv[1])
spec = yaml.safe_load(spec_path.read_text())
assets = spec_path.parent / spec.get("assets", "assets")
assets.mkdir(exist_ok=True)
key = os.environ.get("PIXABAY_KEY")
for shot in spec["shots"]:
    m = re.fullmatch(r"pixabay_video_(\d+)\.mp4", str(shot.get("src", "")))
    if not m or (assets / m.group(0)).exists():
        continue
    if not key:
        sys.exit("PIXABAY_KEY is not set")
    with urllib.request.urlopen(f"https://pixabay.com/api/videos/?key={key}&id={m.group(1)}") as r:
        hit = json.load(r)["hits"][0]["videos"]
    url = next(hit[s]["url"] for s in ("large", "medium", "small") if hit.get(s, {}).get("url"))
    print("fetch", m.group(0))
    urllib.request.urlretrieve(url, assets / m.group(0))
