# rw-ad-assets

Permanent public hosting for Riversworld ad creatives (Meta / TikTok / Snap).
Meta's ad API pulls images and videos from these public URLs.

## Layout
```
campaigns/<YYYY-MM>_<campaign-name>/
  statics/   final JPG statics (4:5, 1080x1350)
  videos/    final edited MP4s (9:16, 1080x1920, 10s)
  plan.json  products, ad copy, links
  copy.md    human-readable copy
  manifest.json  every asset + its public URL (generated)
tools/build_manifest.py
```

## Adding a new campaign
1. Create `campaigns/<YYYY-MM>_<name>/statics` and `/videos`, drop the final files in.
2. `python3 tools/build_manifest.py campaigns/<YYYY-MM>_<name>`
3. Commit and push to `main`.
4. Use the URLs in `manifest.json` when creating ads.

URL format: `https://raw.githubusercontent.com/khairy1515/rw-ad-assets/main/<path>`

Rules: never delete or overwrite old files — new versions go in a `v2/` subfolder.

## Prop sheets
`prop_sheets/PROP_<nn>_<product>.jpg` — built from real store photos (front, back, real logo on garment + official logo). Use as the reference for every AI image/video. Rules: never zoom in on the logo; whole outfit must be Riversworld products.

## Wave 2 videos v2 (2026-12-08)
`campaigns/2026-12_MK_Wave2_10Products/videos/v2/` — regenerated from scratch: logo taken from the garment in store listing photos, no logo zoom, full Riversworld outfits. v1 videos are kept untouched.
