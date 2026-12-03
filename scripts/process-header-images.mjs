/**
 * Lotus Capital — Sector Header Image Processing Pipeline (`npm run images:headers`)
 *
 * Copies unmodified client-supplied WebP originals into `assets/source-images/headers/`
 * (source of truth — NEVER recoloured or cropped) and generates responsive optimised
 * derivatives using `sharp`:
 * - WebP at widths [480, 768, 1200, 1600, 2400] (<= 150KB at 1600px)
 * - AVIF at the same widths where strictly smaller in bytes than WebP
 * - JPEG fallback for older browsers
 * - Tiny blurred LQIP data URI
 * - Portrait 4:5 mobile crop (<= 80KB at 800px) centered on configured focalPoint
 *
 * Updates `content/data/headerImages.json` (and mirrors to `frontend/src/content/data/`
 * if present), preserving admin-editable fields (`file`, `alt`, `focalPoint`,
 * `overlayStrength`, `side`, `sectionVariantFocal`, `defaultStyle`).
 *
 * Missing source files mark `missing: true` gracefully without breaking the build so the
 * frontend falls back cleanly to the plain navy header with zero 404 console errors.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

/**
 * Resolve `sharp` from cwd (`frontend/` on Vercel), `frontend/package.json`,
 * or repo root so `node ../scripts/process-header-images.mjs` works regardless
 * of which directory ran `npm install`.
 */
async function tryLoadSharp() {
  const anchors = [
    path.join(process.cwd(), 'package.json'),
    path.join(rootDir, 'frontend', 'package.json'),
    import.meta.url,
  ];
  for (const anchor of anchors) {
    try {
      const req = createRequire(anchor);
      const resolved = req.resolve('sharp');
      const mod = await import(pathToFileURL(resolved).href);
      const fn = mod?.default || mod;
      if (typeof fn === 'function') return fn;
    } catch {
      // Try next installation root
    }
  }
  return null;
}

function hasPrebuiltHeaderAssets(publicHeadersDir, metadataPath, activeEntries) {
  if (!fs.existsSync(metadataPath)) return false;
  return activeEntries.every((entry) => {
    const dir = path.join(publicHeadersDir, entry.id);
    return (
      fs.existsSync(path.join(dir, 'hero-1600.webp')) &&
      fs.existsSync(path.join(dir, 'hero-portrait-800.webp'))
    );
  });
}

export const TARGET_WIDTHS = [480, 768, 1200, 1600, 2400];

export const PALETTE = {
  shadows: { r: 7, g: 27, b: 48, hex: '#071B30' },
  midtones: { r: 18, g: 61, b: 103, hex: '#123D67' },
  highlights: { r: 215, g: 217, b: 220, hex: '#D7D9DC' },
};

// Pure helpers retained for unit compatibility & WCAG calculations
export function mapLuminanceToDuotone(lum) {
  const v = Math.max(0, Math.min(255, Math.round(lum)));
  if (v <= 128) {
    const t = v / 128;
    return {
      r: Math.round(PALETTE.shadows.r + (PALETTE.midtones.r - PALETTE.shadows.r) * t),
      g: Math.round(PALETTE.shadows.g + (PALETTE.midtones.g - PALETTE.shadows.g) * t),
      b: Math.round(PALETTE.shadows.b + (PALETTE.midtones.b - PALETTE.shadows.b) * t),
    };
  }
  const t = (v - 128) / 127;
  return {
    r: Math.round(PALETTE.midtones.r + (PALETTE.highlights.r - PALETTE.midtones.r) * t),
    g: Math.round(PALETTE.midtones.g + (PALETTE.highlights.g - PALETTE.midtones.g) * t),
    b: Math.round(PALETTE.midtones.b + (PALETTE.highlights.b - PALETTE.midtones.b) * t),
  };
}

export function mapPixelToDuotone(r, g, b) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return mapLuminanceToDuotone(lum);
}

/**
 * Parse normalized { x, y } focal coordinate (0..1) from `{ x, y }`, `{ css: '60% 50%' }`, or `'60% 50%'`
 */
export function parseFocalPoint(fp, fallback = { x: 0.6, y: 0.5 }) {
  if (!fp) return { ...fallback, css: `${Math.round(fallback.x * 100)}% ${Math.round(fallback.y * 100)}%` };
  if (typeof fp === 'string') {
    const parts = fp.trim().split(/\s+/).map((p) => parseFloat(p));
    const x = Number.isFinite(parts[0]) ? Math.max(0, Math.min(1, parts[0] > 1 ? parts[0] / 100 : parts[0])) : fallback.x;
    const y = Number.isFinite(parts[1]) ? Math.max(0, Math.min(1, parts[1] > 1 ? parts[1] / 100 : parts[1])) : fallback.y;
    return { x, y, css: `${Math.round(x * 100)}% ${Math.round(y * 100)}%` };
  }
  const x = typeof fp.x === 'number' ? Math.max(0, Math.min(1, fp.x > 1 ? fp.x / 100 : fp.x)) : fallback.x;
  const y = typeof fp.y === 'number' ? Math.max(0, Math.min(1, fp.y > 1 ? fp.y / 100 : fp.y)) : fallback.y;
  const css = typeof fp.css === 'string' && fp.css.trim() ? fp.css : `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
  return { x, y, css };
}

export const DEFAULT_SECTOR_CONFIGS = {
  equity: {
    id: 'equity',
    title: 'Equity & Investments',
    file: 'equity-chart.webp',
    alt: '',
    ariaHidden: true,
    focalPoint: { x: 0.72, y: 0.5, css: '72% 50%' },
    sectionVariantFocal: { x: 0.58, y: 0.38, css: '58% 38%' },
    overlayStrength: 0.72,
    side: 'left',
    defaultStyle: 'full',
    fileMappingNote: 'Mapped uploaded candlestick chart and bull graphic to equity-chart.webp',
  },
  'health-insurance': {
    id: 'health-insurance',
    title: 'Health Insurance',
    file: 'health-insurance.webp',
    alt: '',
    ariaHidden: true,
    focalPoint: { x: 0.78, y: 0.52, css: '78% 52%' },
    sectionVariantFocal: { x: 0.78, y: 0.52, css: '78% 52%' },
    overlayStrength: 0.72,
    side: 'left',
    defaultStyle: 'full',
    fileMappingNote: 'Mapped uploaded medical cross shield, ECG pulse, and family graphic to health-insurance.webp',
  },
  'general-insurance': {
    id: 'general-insurance',
    title: 'General Insurance',
    file: 'general-insurance.webp',
    alt: '',
    ariaHidden: true,
    focalPoint: { x: 0.8, y: 0.5, css: '80% 50%' },
    sectionVariantFocal: { x: 0.8, y: 0.5, css: '80% 50%' },
    overlayStrength: 0.72,
    side: 'left',
    defaultStyle: 'full',
    fileMappingNote: 'Mapped uploaded check shield and motor/home/fire/travel/umbrella icons to general-insurance.webp',
  },
  'life-insurance': {
    id: 'life-insurance',
    title: 'Life Insurance',
    file: 'life-insurance.webp',
    alt: '',
    ariaHidden: true,
    focalPoint: { x: 0.8, y: 0.52, css: '80% 52%' },
    sectionVariantFocal: { x: 0.8, y: 0.52, css: '80% 52%' },
    overlayStrength: 0.72,
    side: 'left',
    defaultStyle: 'full',
    fileMappingNote: 'Mapped uploaded cupped hands cradling shield and family silhouette to life-insurance.webp',
  },
  rohini: {
    id: 'rohini',
    title: 'ROHINI & Cashless Empanelment',
    file: 'rohini.webp',
    alt: '',
    ariaHidden: true,
    focalPoint: { x: 0.84, y: 0.5, css: '84% 50%' },
    sectionVariantFocal: { x: 0.82, y: 0.46, css: '82% 46%' },
    overlayStrength: 0.72,
    side: 'left',
    defaultStyle: 'full',
    fileMappingNote: 'Mapped uploaded hand holding verified checklist clipboard graphic to rohini.webp',
  },
};

export function validateImageCredits(activeEntries, creditsPath) {
  if (!fs.existsSync(creditsPath)) {
    throw new Error(`Mandatory credits registry missing at: ${creditsPath}`);
  }
  const creditsContent = fs.readFileSync(creditsPath, 'utf8');
  for (const entry of activeEntries) {
    if (!creditsContent.includes(`\`${entry.id}\``)) {
      throw new Error(`Build failed: Missing credit entry in ${creditsPath} for key '${entry.id}'`);
    }
  }
  console.log(`Verified ${activeEntries.length} active header entries against docs/IMAGE_CREDITS.md`);
}

export async function processAllHeaderImages() {
  console.log('--- Lotus Capital Header Images Processing (`images:headers`) ---');
  const sourceHeadersDir = path.join(rootDir, 'assets', 'source-images', 'headers');
  const publicHeadersDir = path.join(rootDir, 'frontend', 'public', 'images', 'headers');
  const metadataPath = path.join(rootDir, 'content', 'data', 'headerImages.json');
  const creditsPath = path.join(rootDir, 'docs', 'IMAGE_CREDITS.md');

  fs.mkdirSync(sourceHeadersDir, { recursive: true });
  fs.mkdirSync(publicHeadersDir, { recursive: true });

  // Load existing headerImages.json so admin overrides & unconfigured keys are preserved
  let existingData = {};
  if (fs.existsSync(metadataPath)) {
    try {
      existingData = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    } catch (err) {
      console.warn('Warning: could not parse existing headerImages.json, rebuilding defaults:', err.message);
    }
  }

  // Merge default active configs for any missing core keys while honoring existing values
  const merged = { ...existingData };
  for (const [key, def] of Object.entries(DEFAULT_SECTOR_CONFIGS)) {
    const prev = merged[key] || {};
    merged[key] = {
      ...def,
      ...prev,
      file: prev.file !== undefined ? prev.file : def.file,
      alt: prev.alt !== undefined ? prev.alt : def.alt,
      ariaHidden: prev.ariaHidden !== undefined ? prev.ariaHidden : def.ariaHidden,
      focalPoint: parseFocalPoint(prev.focalPoint, def.focalPoint),
      sectionVariantFocal: parseFocalPoint(prev.sectionVariantFocal, def.sectionVariantFocal),
      overlayStrength:
        typeof prev.overlayStrength === 'number'
          ? Math.max(0.55, Math.min(0.85, prev.overlayStrength))
          : def.overlayStrength,
      side: prev.side || def.side,
      defaultStyle: prev.defaultStyle || def.defaultStyle,
    };
  }

  const activeEntries = Object.values(merged).filter((entry) => typeof entry?.file === 'string' && entry.file.trim() !== '');
  validateImageCredits(activeEntries, creditsPath);

  const sharp = await tryLoadSharp();
  if (!sharp) {
    if (hasPrebuiltHeaderAssets(publicHeadersDir, metadataPath, activeEntries)) {
      console.warn(
        'WARNING: Could not load "sharp" in this environment; using existing pre-generated header derivatives in frontend/public/images/headers/.'
      );
      return;
    }
    throw new Error(
      'Cannot find or initialize package "sharp" from root or frontend/node_modules, and pre-generated header assets are missing.'
    );
  }

  const missingFiles = [];

  for (const entry of activeEntries) {
    const key = entry.id;
    const filename = entry.file.trim();
    const sourceMasterPath = path.join(sourceHeadersDir, filename);
    const publicMasterPath = path.join(publicHeadersDir, filename);

    // Sync unmodified source of truth between public/images/headers and assets/source-images/headers
    if (!fs.existsSync(sourceMasterPath) && fs.existsSync(publicMasterPath)) {
      fs.copyFileSync(publicMasterPath, sourceMasterPath);
      console.log(`Copied source of truth -> assets/source-images/headers/${filename}`);
    } else if (fs.existsSync(sourceMasterPath) && !fs.existsSync(publicMasterPath)) {
      fs.copyFileSync(sourceMasterPath, publicMasterPath);
    }

    if (!fs.existsSync(sourceMasterPath)) {
      console.warn(`WARNING: Header image file missing for '${key}': ${filename}. Falling back to navy header.`);
      missingFiles.push({ key, file: filename });
      merged[key].missing = true;
      continue;
    }

    merged[key].missing = false;
    merged[key].source = `assets/source-images/headers/${filename}`;

    const outDir = path.join(publicHeadersDir, key);
    fs.mkdirSync(outDir, { recursive: true });

    const sourceMeta = await sharp(sourceMasterPath).metadata();
    const srcW = sourceMeta.width || 822;
    const srcH = sourceMeta.height || 307;
    const aspectRatio = `${srcW}/${srcH}`;

    console.log(`Processing [${key}] from ${filename} (${srcW}x${srcH}, unmodified colors & framing)`);

    // 1. LQIP (24px blurred WebP data URI)
    const lqipBuf = await sharp(sourceMasterPath)
      .resize(24, Math.max(9, Math.round((24 * srcH) / srcW)), { fit: 'cover' })
      .blur(4)
      .webp({ quality: 25 })
      .toBuffer();
    const lqip = `data:image/webp;base64,${lqipBuf.toString('base64')}`;

    const variants = {
      avif: {},
      webp: {},
      jpeg: {},
    };

    // 2. Responsive widths [480, 768, 1200, 1600, 2400] preserving original aspect ratio (no cropping/recolouring)
    for (const w of TARGET_WIDTHS) {
      const h = Math.round((w * srcH) / srcW);

      const resized = sharp(sourceMasterPath).resize(w, h, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3,
      });

      const webpName = `hero-${w}.webp`;
      const webpOutPath = path.join(outDir, webpName);
      const webpBuf = await resized.clone().webp({ quality: 82 }).toBuffer();
      fs.writeFileSync(webpOutPath, webpBuf);
      variants.webp[w] = `/images/headers/${key}/${webpName}`;

      // Generate AVIF and keep ONLY where smaller than WebP
      const avifName = `hero-${w}.avif`;
      const avifOutPath = path.join(outDir, avifName);
      const avifBuf = await resized.clone().avif({ quality: 52, effort: 4 }).toBuffer();
      if (avifBuf.length < webpBuf.length) {
        fs.writeFileSync(avifOutPath, avifBuf);
        variants.avif[w] = `/images/headers/${key}/${avifName}`;
      } else if (fs.existsSync(avifOutPath)) {
        fs.unlinkSync(avifOutPath);
      }

      const jpgName = `hero-${w}.jpg`;
      await resized.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(outDir, jpgName));
      variants.jpeg[w] = `/images/headers/${key}/${jpgName}`;
    }

    // 3. Portrait 4:5 mobile crop centered on focalPoint (<= 80KB at 800px height/width)
    const focal = parseFocalPoint(entry.focalPoint, { x: 0.6, y: 0.5 });
    const targetW = 800;
    const targetH = 1000;
    const scaledW = Math.max(targetW, Math.round((targetH * srcW) / srcH));
    const scaledMaster = await sharp(sourceMasterPath)
      .resize({ width: scaledW, height: targetH, fit: 'cover' })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const extractLeft = Math.max(
      0,
      Math.min(scaledMaster.info.width - targetW, Math.round(scaledMaster.info.width * focal.x - targetW / 2))
    );
    const extractTop = Math.max(
      0,
      Math.min(scaledMaster.info.height - targetH, Math.round(scaledMaster.info.height * focal.y - targetH / 2))
    );

    const portraitCropped = sharp(scaledMaster.data, {
      raw: {
        width: scaledMaster.info.width,
        height: scaledMaster.info.height,
        channels: scaledMaster.info.channels,
      },
    }).extract({ left: extractLeft, top: extractTop, width: targetW, height: targetH });

    const portraitWebpName = 'hero-portrait-800.webp';
    const portraitWebpPath = path.join(outDir, portraitWebpName);
    const portraitWebpBuf = await portraitCropped.clone().webp({ quality: 82 }).toBuffer();
    fs.writeFileSync(portraitWebpPath, portraitWebpBuf);

    const portraitAvifName = 'hero-portrait-800.avif';
    const portraitAvifPath = path.join(outDir, portraitAvifName);
    const portraitAvifBuf = await portraitCropped.clone().avif({ quality: 52, effort: 4 }).toBuffer();

    const portrait = {
      webp: `/images/headers/${key}/${portraitWebpName}`,
      width: targetW,
      height: targetH,
    };
    if (portraitAvifBuf.length < portraitWebpBuf.length) {
      fs.writeFileSync(portraitAvifPath, portraitAvifBuf);
      portrait.avif = `/images/headers/${key}/${portraitAvifName}`;
    } else if (fs.existsSync(portraitAvifPath)) {
      fs.unlinkSync(portraitAvifPath);
    }

    const portraitJpgName = 'hero-portrait-800.jpg';
    await portraitCropped.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(outDir, portraitJpgName));
    portrait.jpeg = `/images/headers/${key}/${portraitJpgName}`;

    merged[key] = {
      ...merged[key],
      id: key,
      aspectRatio,
      portraitAspectRatio: '4/5',
      width: srcW,
      height: srcH,
      lqip,
      dominantTone: {
        shadows: PALETTE.shadows.hex,
        midtones: PALETTE.midtones.hex,
        highlights: PALETTE.highlights.hex,
      },
      variants,
      portrait,
    };
  }

  // Ensure non-configured pages keep file: null / enabled: false so they preserve current navy headers
  for (const [key, entry] of Object.entries(merged)) {
    if (!entry.file) {
      merged[key] = {
        ...entry,
        file: null,
        enabled: false,
        defaultStyle: 'plain',
      };
    }
  }

  fs.mkdirSync(path.dirname(metadataPath), { recursive: true });
  fs.writeFileSync(metadataPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  console.log(`Saved header metadata to ${metadataPath}`);

  const frontendDataDir = path.join(rootDir, 'frontend', 'src', 'content', 'data');
  if (fs.existsSync(frontendDataDir)) {
    fs.writeFileSync(path.join(frontendDataDir, 'headerImages.json'), JSON.stringify(merged, null, 2) + '\n', 'utf8');
  }

  if (missingFiles.length > 0) {
    console.warn('Missing header files:', missingFiles);
  }
  console.log('Header image processing completed successfully.');
}

const isEntrypoint = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  }
})();

if (isEntrypoint) {
  processAllHeaderImages().catch((err) => {
    console.error('Error during header image processing:', err);
    process.exit(1);
  });
}
