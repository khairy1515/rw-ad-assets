#!/usr/bin/env python3
"""Write manifest.json for a campaign folder: every asset with its permanent public URL.
Usage: python3 tools/build_manifest.py campaigns/<campaign-folder>"""
import json, os, sys, urllib.parse
REPO = "khairy1515/rw-ad-assets"; BRANCH = "main"
camp = sys.argv[1].rstrip("/")
out = {"campaign": os.path.basename(camp), "assets": []}
for sub, kind in (("statics", "image"), ("videos", "video")):
    d = os.path.join(camp, sub)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        rel = f"{camp}/{sub}/{f}"
        url = f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/" + urllib.parse.quote(rel)
        out["assets"].append({"file": f, "type": kind, "product_key": "_".join(f.split("_")[1:-2]) if kind=="video" else "_".join(f.split("_")[1:-3]), "url": url})
json.dump(out, open(os.path.join(camp, "manifest.json"), "w"), indent=2, ensure_ascii=False)
print(f"{len(out['assets'])} assets -> {camp}/manifest.json")
