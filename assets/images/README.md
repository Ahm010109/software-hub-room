# Screenshot galleries

Each application or software generation has its own folder and `gallery.json` manifest.

## Folders

- `edesign/` — EDesign (Generation 1)
- `epowersuite/` — ED Power Suite (Generation 2)
- `ed3-power/windows/` — ED³ POWER for Windows
- `ed3-power/android/` — ED³ POWER for Android
- `root-locus/` — Root Locus
- `power-plant/` — Power Plant

## ED³ POWER screenshots

Windows and Android screenshots are kept separately, while both platforms remain on the same ED³ POWER application details page.

Upload Windows screenshots into `ed3-power/windows/` and list them in `ed3-power/windows/gallery.json`. Upload Android screenshots into `ed3-power/android/` and list them in `ed3-power/android/gallery.json`.

Each manifest is a JSON array of image filenames or objects with an `image` property. Example:

```json
[
  "Main Screen.jpg",
  "Calculation Results.png"
]
```

The filename must match exactly, including extension and letter case. The order in the array is the display order. Captions are not displayed. Do not mix screenshots from different applications or platforms in one manifest.

For other applications, continue using the existing `gallery.json` in each application's folder. No HTML changes are needed when adding more images.
