# Screenshot galleries

Each application or software generation has its own folder and `gallery.json` manifest.

## Folders

- `edesign/` — EDesign (Generation 1)
- `epowersuite/` — EPowerSuite (Generation 2)
- `ed3-power/` — ED³ POWER (Generation 3)
- `root-locus/` — Root Locus
- `power-plant/` — Power Plant

Upload images into the matching folder, then edit that folder's `gallery.json`.

Example:
```json
[
  { "image": "Dashboard.jpg", "caption": "Main Dashboard" },
  { "image": "Results.png", "caption": "Calculation Results" },
  { "image": "SLD.png" }
]
```

The filename must match exactly, including extension and letter case. Captions are optional. The order in the array is the display order. Do not add images from different applications or generations to the same manifest.

For each new image: upload it to the relevant folder, then add its filename and optional caption to `gallery.json`. No HTML, CSS or JavaScript changes are needed.
