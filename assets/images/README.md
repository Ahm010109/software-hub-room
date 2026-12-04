# Software screenshot galleries

Each generation has its own gallery manifest. Upload image files into the matching folder, then list them in that folder's `gallery.json`.

## Folders

- `edesign/` — EDesign (Generation 1)
- `epowersuite/` — EPowerSuite (Generation 2)
- `ed3-power/` — ED³ POWER (Generation 3)

## Add an image

1. Upload the image into the correct generation folder.
2. Open that folder's `gallery.json` on GitHub and choose **Edit**.
3. Add an entry containing the exact image filename and, optionally, a caption.
4. Save with **Commit changes**.

Example:

```json
[
  {
    "image": "Screenshot_01.png",
    "caption": "Main Dashboard"
  },
  {
    "image": "Cable_Calculation.png",
    "caption": "Cable Sizing Results"
  },
  {
    "image": "Final_Result.png"
  }
]
```

- The `image` value must exactly match the uploaded filename, including uppercase/lowercase and extension.
- The `caption` is optional. Leave it out or use an empty string to show no caption.
- The order of entries in the JSON array is the order shown on the website.
- Image paths are relative to the same generation folder; do not write the full `assets/images/...` path.
- Keep each generation's images and manifest in its own folder. Do not put images from different generations in the same gallery.

The website reads these manifests automatically. Adding or changing an image/caption/order does not require editing HTML, CSS, or JavaScript.
