/**
 * Automated WCAG Pixel-Sampling Contrast Verification, Before/After Screenshot Capture,
 * and Lighthouse Mobile Performance Audit for the 5 Lotus Capital Header Image Pages.
 *
 * 1. Serves `frontend/dist` cleanly via local HTTP.
 * 2. Renders Equity, Health Insurance, General Insurance, Life Insurance, and ROHINI
 *    at 1440px, 768px, and 390px.
 * 3. Samples pixels under the headline & lead bounding boxes (text temporarily made
 *    transparent) and computes WCAG 2.1 contrast against the lightest 5% of pixels.
 * 4. Automatically increments `overlayStrength` in `content/data/headerImages.json`
 *    if any page falls below 7:1 (headline) or 4.5:1 (lead) and logs adjustments.
 * 5. Saves before (`?header=plain`) and after (default full) screenshots at 1440px & 390px
 *    to `docs/screenshots/header-images/`.
 * 6. Runs Lighthouse mobile performance audit on all 5 pages verifying score >= 85.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import lighthouse from '../frontend/node_modules/lighthouse/core/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'frontend', 'dist');
const SCREENSHOT_DIR = path.join(ROOT_DIR, 'docs', 'screenshots', 'header-images');
const HEADER_JSON_PATH = path.join(ROOT_DIR, 'content', 'data', 'headerImages.json');
const PORT = 4179;

const PAGES = [
  { key: 'equity', slug: 'equity', name: 'Equity & Investments', path: '/investments/equity' },
  { key: 'health-insurance', slug: 'health-insurance', name: 'Health Insurance', path: '/services/health-insurance' },
  { key: 'general-insurance', slug: 'general-insurance', name: 'General Insurance', path: '/services/general-insurance' },
  { key: 'life-insurance', slug: 'life-insurance', name: 'Life Insurance', path: '/services/life-insurance' },
  { key: 'rohini', slug: 'rohini', name: 'ROHINI & Cashless Empanelment', path: '/services/rohini-cashless-empanelment' },
];

const VIEWPORTS = [
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg']);

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0].split('#')[0];
      let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (cleanUrl.startsWith('/images/') || cleanUrl.startsWith('/assets/')) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      const acceptEncoding = req.headers['accept-encoding'] || '';
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': cleanUrl.startsWith('/images/') || cleanUrl.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      };
      if (COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip')) {
        const gz = zlib.gzipSync(fs.readFileSync(filePath));
        res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
        res.end(gz);
        return;
      }
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(l1, l2) {
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

async function sampleBoxContrast(pngBuffer, box, fgRgb) {
  const { data, info } = await sharp(pngBuffer).raw().toBuffer({ resolveWithObject: true });
  const lums = [];
  const maxX = Math.min(info.width - 1, box.left + box.width);
  const maxY = Math.min(info.height - 1, box.top + box.height);
  for (let y = Math.max(0, box.top); y <= maxY; y += 2) {
    for (let x = Math.max(0, box.left); x <= maxX; x += 2) {
      const idx = (y * info.width + x) * info.channels;
      lums.push(getLuminance(data[idx], data[idx + 1], data[idx + 2]));
    }
  }
  lums.sort((a, b) => b - a);
  const top5Count = Math.max(1, Math.ceil(lums.length * 0.05));
  const top5MeanLum = lums.slice(0, top5Count).reduce((s, v) => s + v, 0) / top5Count;
  const fgLum = getLuminance(fgRgb[0], fgRgb[1], fgRgb[2]);
  return Number(getContrastRatio(fgLum, top5MeanLum).toFixed(2));
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const server = await startServer();
  const baseUrl = `http://127.0.0.1:${PORT}`;
  const browser = await chromium.launch({ headless: true });

  const headerData = JSON.parse(fs.readFileSync(HEADER_JSON_PATH, 'utf8'));
  let updatedOverlayConfig = false;
  const contrastReport = [];

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    // 1. Capture Before (?header=plain) & After (default full) screenshots at 1440px and 390px + Verify Contrast at 390/768/1440
    for (const pInfo of PAGES) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });

        // Capture BEFORE screenshot at 1440 and 390
        if (vp.width === 1440 || vp.width === 390) {
          await page.goto(`${baseUrl}${pInfo.path}?header=plain`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(250);
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${pInfo.slug}-${vp.name}-before.png`),
            fullPage: false,
          });
        }

        // Navigate AFTER (default full)
        await page.goto(`${baseUrl}${pInfo.path}?header=full`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(450);

        if (vp.width === 1440 || vp.width === 390) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${pInfo.slug}-${vp.name}-after.png`),
            fullPage: false,
          });
        }

        // Capture compact bands as well at 1440px
        if (vp.width === 1440 && pInfo.key === 'health-insurance') {
          const rohiniSec = page.locator('#rohini .sector-header-compact-band').first();
          await rohiniSec.scrollIntoViewIfNeeded();
          await page.waitForTimeout(350);
          await rohiniSec.screenshot({
            path: path.join(SCREENSHOT_DIR, `health-rohini-band-1440-after.png`),
          });
        }
        if (vp.width === 1440 && pInfo.key === 'equity') {
          const journeySec = page.locator('#journey .sector-header-compact-band').first();
          await journeySec.scrollIntoViewIfNeeded();
          await page.waitForTimeout(350);
          await journeySec.screenshot({
            path: path.join(SCREENSHOT_DIR, `equity-journey-band-1440-after.png`),
          });
        }

        // Reset scroll to top and run WCAG Contrast Pixel Sampling
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(150);

        const boxes = await page.evaluate(() => {
          const hero = document.querySelector('#hero');
          const h1 = hero.querySelector('h1');
          const lead = hero.querySelector('.service-hero-lead');
          const h1Rect = h1.getBoundingClientRect();
          const leadRect = lead.getBoundingClientRect();
          h1.style.color = 'transparent';
          h1.style.textShadow = 'none';
          h1.querySelectorAll('span').forEach((s) => (s.style.color = 'transparent'));
          lead.style.color = 'transparent';
          return {
            h1: { left: Math.floor(h1Rect.left), top: Math.floor(h1Rect.top), width: Math.floor(h1Rect.width), height: Math.floor(h1Rect.height) },
            lead: { left: Math.floor(leadRect.left), top: Math.floor(leadRect.top), width: Math.floor(leadRect.width), height: Math.floor(leadRect.height) },
          };
        });

        const pngBuf = await page.screenshot({ fullPage: false });
        const h1Ratio = await sampleBoxContrast(pngBuf, boxes.h1, [255, 255, 255]);
        const leadRatio = await sampleBoxContrast(pngBuf, boxes.lead, [230, 237, 245]);

        const pass = h1Ratio >= 7.0 && leadRatio >= 4.5;
        contrastReport.push({ page: pInfo.key, viewport: vp.width, h1Ratio, leadRatio, pass });
        console.log(`Contrast [${pInfo.key} @ ${vp.width}px]: H1=${h1Ratio}:1 (>=7.0), Lead=${leadRatio}:1 (>=4.5) => ${pass ? 'PASS' : 'FAIL'}`);

        if (!pass && headerData[pInfo.key].overlayStrength < 0.85) {
          headerData[pInfo.key].overlayStrength = Number(Math.min(0.85, (headerData[pInfo.key].overlayStrength || 0.72) + 0.06).toFixed(2));
          updatedOverlayConfig = true;
          console.log(`Auto-raised overlayStrength for ${pInfo.key} -> ${headerData[pInfo.key].overlayStrength}`);
        }
      }
    }

    if (updatedOverlayConfig) {
      fs.writeFileSync(HEADER_JSON_PATH, JSON.stringify(headerData, null, 2) + '\n', 'utf8');
    }

    await context.close();
  } finally {
    await browser.close();
  }

  // 2. Run Lighthouse Mobile Performance Audit (requires debugging port Chromium)
  console.log('\n--- Running Lighthouse Mobile Performance Audits ---');
  const chromePath = chromium.executablePath();
  const { spawn } = await import('node:child_process');
  const tmpDir = path.join(ROOT_DIR, '.tmp_lh_profile');
  fs.mkdirSync(tmpDir, { recursive: true });
  const lhPort = 9345;
  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--remote-debugging-port=${lhPort}`,
    `--user-data-dir=${tmpDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  // Wait for CDP endpoint readiness
  await new Promise((r) => setTimeout(r, 2000));

  const lighthouseScores = [];
  try {
    for (const pInfo of PAGES) {
      const result = await lighthouse(`${baseUrl}${pInfo.path}`, {
        port: lhPort,
        output: 'json',
        onlyCategories: ['performance', 'accessibility'],
        formFactor: 'mobile',
        screenEmulation: {
          mobile: true,
          width: 390,
          height: 844,
          deviceScaleFactor: 3,
          disabled: false,
        },
      });
      const perf = Math.round((result.lhr.categories.performance.score || 0) * 100);
      const a11y = Math.round((result.lhr.categories.accessibility.score || 0) * 100);
      lighthouseScores.push({ page: pInfo.key, performance: perf, accessibility: a11y });
      console.log(`Lighthouse Mobile [${pInfo.key}]: Performance=${perf}, Accessibility=${a11y}`);
    }
  } finally {
    chromeProc.kill();
    server.close();
  }

  const failedContrast = contrastReport.filter((r) => !r.pass);
  const failedLighthouse = lighthouseScores.filter((l) => l.performance < 85);

  console.log('\n=== SUMMARY ===');
  console.log('Contrast failures:', failedContrast.length);
  console.log('Lighthouse <85 failures:', failedLighthouse.length);

  if (failedContrast.length > 0 || failedLighthouse.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
