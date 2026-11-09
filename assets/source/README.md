# Editable source artwork

These SVG files are the originals for every image in `../`. They are plain shapes and
paths with no external font or linked image, so they open and edit cleanly in Figma,
Inkscape, Illustrator, Affinity or any text editor.

| Source | Export to | Size | Notes |
| --- | --- | --- | --- |
| `icon.svg` | `../icon.png` | 1024x1024 | iOS and web app icon. Opaque background, no transparency. |
| `icon.svg` | `../favicon.png` | 48x48 | Browser tab icon. |
| `icon-foreground.svg` | `../android-icon-foreground.png` | 1024x1024 | Transparent. Artwork stays inside the centre 66% safe zone. |
| `icon-background.svg` | `../android-icon-background.png` | 1024x1024 | Flat colour layer. |
| `icon-monochrome.svg` | `../android-icon-monochrome.png` | 1024x1024 | Transparent, single colour, for Android 13+ themed icons. |
| `splash-icon.svg` | `../splash-icon.png` | 512x512 | Transparent. The splash background colour is set in `app.json`. |

## Re-exporting

Any of these will do the job:

```sh
# Inkscape
inkscape icon.svg --export-type=png --export-width=1024 --export-filename=../icon.png

# rsvg-convert (librsvg)
rsvg-convert -w 1024 -h 1024 icon.svg -o ../icon.png

# ImageMagick (needs a working SVG delegate)
magick -background none -density 384 icon.svg -resize 1024x1024 ../icon.png
```

> The PNGs currently in `../` are the ones that shipped with the Expo scaffold. They are
> placeholders. Re-export them from these SVGs before you publish, then update
> `app.json` if you change any filenames.

## Palette

| Token | Hex | Used for |
| --- | --- | --- |
| Forest | `#1E3A2F` | Primary brand colour, the letter mark |
| Canvas | `#F7F4EE` | Warm off-white background |
| Amber | `#C8871B` | Accent, the ledger rule under the letter |
| Ink | `#1C1C1A` | Body text |
| Dark canvas | `#131614` | Dark theme background |

These values are also the source of truth in `src/theme/tokens.ts`. Change both together.
