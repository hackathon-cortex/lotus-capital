# Lotus Capital — Drop-in Source Header Images

This directory provides local drop-in folders for client-supplied or licensed high-resolution source photography across all sector pages and solution sections.

## Directory Structure

```
assets/source-images/
  ├── home/
  ├── general-insurance/
  ├── general-insurance-travel/
  ├── life-insurance/
  ├── health-insurance/
  ├── rohini/
  ├── equity/
  ├── mutual-funds/
  ├── more-solutions/
  ├── more-solutions-real-estate/
  ├── more-solutions-loans/
  ├── more-solutions-gold/
  ├── more-solutions-microfinance/
  └── about/
```

## Image Specifications

- **Landscape hero (primary)**: Minimum dimensions `2400x1350` (16:9 aspect ratio), saved as `hero.jpg`, `hero.png`, or `hero.webp`.
- **Portrait crop (optional)**: Minimum dimensions `1080x1350` (4:5 aspect ratio), saved as `hero-portrait.jpg` or `hero-portrait.webp`. If omitted, the build pipeline automatically computes the 4:5 crop based on the focal point defined in `content/data/headerImages.json`.
- **Subject rules**:
  - Calm, human, minimal, no visual clutter.
  - No charts, candlestick diagrams, or trend arrows.
  - No coins, gold bars, or cash clichés.
  - No visible corporate trademarks or competitor logos.
  - No identifiable patient faces or stock children's faces.
  - No stock-exchange trading boards with readable numbers.

## Build-Time Two-Tone Processing

Placing a file here overrides stock placeholders. Running:

```bash
npm run images:duotone
```

automatically processes every source image through `scripts/process-header-images.mjs` using `sharp`:
1. Converts to greyscale and normalizes contrast.
2. Applies a strict two-tone gradient map:
   - Shadows -> Navy `#071B30`
   - Midtones -> Navy-700 `#123D67`
   - Highlights -> Silver `#D7D9DC`
   *(Zero red or other accent colors; strictly navy and silver).*
3. Generates responsive AVIF, WebP, and JPEG formats at widths `480`, `768`, `1200`, `1600`, and `2400` into `frontend/public/images/headers/<page>/`.
4. Produces a tiny blurred placeholder (LQIP data URI) and registers metadata in `content/data/headerImages.json`.

## Mandatory Copyright & Credits Checklist

Every asset placed in this folder must have an entry in `docs/IMAGE_CREDITS.md`:
- `Page / Sector`
- `File Path`
- `Source URL / Provider`
- `Photographer / Author`
- `License Type` (Commercial use permitted, modification allowed, no attribution required, e.g. Unsplash / Pexels / Pixabay / Client-Owned)
- `Download Date`
- `License Checked By`

The build pipeline enforces license integrity and fails if any active header image is missing a credit row in `docs/IMAGE_CREDITS.md`.
