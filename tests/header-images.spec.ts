import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import headerImagesData from '../content/data/headerImages.json' assert { type: 'json' };

const HEADER_PAGES = [
  { key: 'equity', name: 'Equity & Investments', path: '/investments/equity', hasCompactBand: '#journey' },
  { key: 'health-insurance', name: 'Health Insurance', path: '/services/health-insurance', hasCompactBand: '#rohini' },
  { key: 'general-insurance', name: 'General Insurance', path: '/services/general-insurance' },
  { key: 'life-insurance', name: 'Life Insurance', path: '/services/life-insurance' },
  { key: 'rohini', name: 'ROHINI & Cashless Empanelment', path: '/services/rohini-cashless-empanelment' },
];

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(l1: number, l2: number): number {
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test.describe('Header Images Cross-Browser Verification Suite', () => {
  for (const pageInfo of HEADER_PAGES) {
    for (const vp of VIEWPORTS) {
      test(`${pageInfo.name} (${vp.width}px): mapped image, preload, zero overflow, CLS, no clipping, contrast`, async ({ page, browserName }) => {
        // Skip mobile/tablet resizes on iPhone 13 WebKit project which already emulates 390px device
        if (browserName === 'webkit' && vp.width !== 390) {
          test.skip();
          return;
        }

        await page.setViewportSize({ width: vp.width, height: vp.height });

        // Track CLS via PerformanceObserver before navigation
        await page.addInitScript(() => {
          (window as any).__clsValue = 0;
          (window as any).__clsEntries = [];
          try {
            const obs = new PerformanceObserver((list) => {
              for (const entry of list.getEntries() as any[]) {
                if (!entry.hadRecentInput) {
                  (window as any).__clsValue += entry.value;
                  (window as any).__clsEntries.push({
                    value: entry.value,
                    startTime: Math.round(entry.startTime),
                    sources: (entry.sources || []).map((s: any) => ({
                      node: s.node ? `${s.node.tagName}#${s.node.id}.${typeof s.node.className === 'string' ? s.node.className : ''}` : 'null',
                      prev: s.previousRect,
                      curr: s.currentRect,
                    })),
                  });
                }
              }
            });
            obs.observe({ type: 'layout-shift', buffered: true });
          } catch {
            // Safari WebKit fallback
          }
        });

        const headerResponses: Array<{ url: string; status: number; contentType: string }> = [];
        const consoleErrors: string[] = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('response', (res) => {
          const url = res.url();
          if (url.includes(`/images/headers/`)) {
            headerResponses.push({
              url,
              status: res.status(),
              contentType: res.headers()['content-type'] || '',
            });
          }
        });

        await page.goto(pageInfo.path, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);

        // 1. Mapped image loaded (AVIF/WebP 200)
        const expectedDir = `/images/headers/${pageInfo.key}/`;
        const heroImgResp = headerResponses.filter((r) => r.url.includes(expectedDir) && r.status === 200);
        expect(heroImgResp.length).toBeGreaterThan(0);
        expect(heroImgResp.some((r) => r.contentType.includes('image/avif') || r.contentType.includes('image/webp'))).toBe(true);

        const heroImg = page.locator('#hero .sector-header-bg-img').first();
        await expect(heroImg).toBeAttached();
        const imgState = await heroImg.evaluate((el: HTMLImageElement) => ({
          complete: el.complete,
          naturalWidth: el.naturalWidth,
          widthAttr: el.getAttribute('width'),
          heightAttr: el.getAttribute('height'),
          decoding: el.getAttribute('decoding'),
          fetchpriority: el.getAttribute('fetchpriority'),
          loading: el.getAttribute('loading'),
        }));
        expect(imgState.complete).toBe(true);
        expect(imgState.naturalWidth).toBeGreaterThan(0);
        expect(Number(imgState.widthAttr)).toBeGreaterThan(0);
        expect(Number(imgState.heightAttr)).toBeGreaterThan(0);
        expect(imgState.decoding).toBe('async');
        expect(imgState.fetchpriority).toBe('high');
        expect(imgState.loading).toBe('eager');

        // 2. LCP image preloaded ONLY on its own route
        const preloadTags = await page.evaluate(() =>
          Array.from(document.querySelectorAll('link[rel="preload"][data-sector-hero-preload]')).map((l) => ({
            key: l.getAttribute('data-sector-hero-preload'),
            href: l.getAttribute('href'),
          }))
        );
        expect(preloadTags.length).toBeGreaterThan(0);
        expect(preloadTags.every((t) => t.key === pageInfo.key)).toBe(true);

        // 3. Dimensions reserved & CLS < 0.1
        const cls = await page.evaluate(() => (window as any).__clsValue || 0);
        const clsEntries = await page.evaluate(() => (window as any).__clsEntries || []);
        expect(cls, `CLS details: ${JSON.stringify(clsEntries)}`).toBeLessThan(0.1);

        // 4. Zero horizontal overflow
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

        // 5. Breadcrumb inside hero, headline & lead not clipped or overlapping header
        const layoutCheck = await page.evaluate(() => {
          const hero = document.querySelector('#hero') as HTMLElement;
          const h1 = hero?.querySelector('h1') as HTMLElement;
          const lead = hero?.querySelector('.service-hero-lead') as HTMLElement;
          const breadcrumb = hero?.querySelector('nav[aria-label*="Breadcrumb"]') as HTMLElement;
          const siteHeader = document.querySelector('.site-header__bar') as HTMLElement;

          const heroRect = hero.getBoundingClientRect();
          const h1Rect = h1.getBoundingClientRect();
          const leadRect = lead.getBoundingClientRect();
          const bcRect = breadcrumb?.getBoundingClientRect();
          const headerRect = siteHeader?.getBoundingClientRect();

          return {
            hasBreadcrumbInsideHero: Boolean(breadcrumb),
            h1Clipped: h1.scrollHeight > h1.clientHeight + 8 || h1Rect.right > window.innerWidth,
            leadClipped: lead.scrollHeight > lead.clientHeight + 6 || leadRect.right > window.innerWidth,
            h1BelowNav: !headerRect || h1Rect.top >= headerRect.bottom - 2,
            bcBelowNav: !headerRect || !bcRect || bcRect.top >= headerRect.bottom - 2,
            h1InsideHero: h1Rect.top >= heroRect.top && h1Rect.bottom <= heroRect.bottom + 4,
            zOverlay: window.getComputedStyle(hero.querySelector('.sector-header-full-overlay')!).zIndex,
            zContent: window.getComputedStyle(hero.querySelector('.container')!).zIndex,
          };
        });
        expect(layoutCheck.hasBreadcrumbInsideHero).toBe(true);
        expect(layoutCheck.h1Clipped).toBe(false);
        expect(layoutCheck.leadClipped).toBe(false);
        expect(layoutCheck.h1BelowNav).toBe(true);
        expect(layoutCheck.bcBelowNav).toBe(true);
        expect(layoutCheck.h1InsideHero).toBe(true);
        expect(layoutCheck.zOverlay).toBe('1');
        expect(layoutCheck.zContent).toBe('2');

        // 6. Below-the-fold compact bands lazy-loaded & NOT preloaded
        if (pageInfo.hasCompactBand) {
          const bandImg = page.locator(`${pageInfo.hasCompactBand} .sector-header-bg-img`).first();
          await expect(bandImg).toBeAttached();
          const loadingAttr = await bandImg.getAttribute('loading');
          expect(loadingAttr).toBe('lazy');
          const fpAttr = await bandImg.getAttribute('fetchpriority');
          expect(fpAttr).toBeNull();
        }

        // 7. Pixel-sampled WCAG contrast verification under H1 and Lead bounding boxes (Chromium)
        if (browserName === 'chromium') {
          const boxes = await page.evaluate(() => {
            const hero = document.querySelector('#hero') as HTMLElement;
            const h1 = hero.querySelector('h1') as HTMLElement;
            const lead = hero.querySelector('.service-hero-lead') as HTMLElement;
            const h1Box = h1.getBoundingClientRect();
            const leadBox = lead.getBoundingClientRect();
            // Hide ONLY text foreground characters temporarily so we sample the actual image + overlay pixels behind them
            h1.style.color = 'transparent';
            h1.style.textShadow = 'none';
            const innerSpans = h1.querySelectorAll('span');
            innerSpans.forEach((s) => {
              (s as HTMLElement).style.color = 'transparent';
            });
            lead.style.color = 'transparent';
            return {
              h1: { left: Math.max(0, Math.floor(h1Box.left)), top: Math.max(0, Math.floor(h1Box.top)), width: Math.floor(h1Box.width), height: Math.floor(h1Box.height) },
              lead: { left: Math.max(0, Math.floor(leadBox.left)), top: Math.max(0, Math.floor(leadBox.top)), width: Math.floor(leadBox.width), height: Math.floor(leadBox.height) },
            };
          });

          const pngBuf = await page.screenshot({ fullPage: false });
          const { data, info } = await sharp(pngBuf).raw().toBuffer({ resolveWithObject: true });

          const sampleRegionMinContrast = (box: { left: number; top: number; width: number; height: number }, fgRgb: [number, number, number]) => {
            const lums: number[] = [];
            const maxX = Math.min(info.width - 1, box.left + box.width);
            const maxY = Math.min(info.height - 1, box.top + box.height);
            for (let y = Math.max(0, box.top); y <= maxY; y += 2) {
              for (let x = Math.max(0, box.left); x <= maxX; x += 2) {
                const i = (y * info.width + x) * info.channels;
                lums.push(getLuminance(data[i], data[i + 1], data[i + 2]));
              }
            }
            lums.sort((a, b) => b - a); // descending (lightest first)
            const top5Count = Math.max(1, Math.ceil(lums.length * 0.05));
            const top5MeanLum = lums.slice(0, top5Count).reduce((s, v) => s + v, 0) / top5Count;
            const worstLightestPixel = lums[0] ?? 0;
            const fgLum = getLuminance(fgRgb[0], fgRgb[1], fgRgb[2]);
            return {
              contrastTop5Mean: getContrastRatio(fgLum, top5MeanLum),
              contrastAbsoluteWorst: getContrastRatio(fgLum, worstLightestPixel),
            };
          };

          const h1Contrast = sampleRegionMinContrast(boxes.h1, [255, 255, 255]);
          const leadContrast = sampleRegionMinContrast(boxes.lead, [230, 237, 245]);

          expect(h1Contrast.contrastTop5Mean).toBeGreaterThanOrEqual(7.0);
          expect(leadContrast.contrastTop5Mean).toBeGreaterThanOrEqual(4.5);
        }

        expect(consoleErrors.filter((e) => e.includes('/images/headers/'))).toHaveLength(0);
      });
    }
  }

  test('Missing image / network failure falls back cleanly to navy without hiding content', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.route('**/images/headers/**', (route) => route.abort('failed'));
    await page.goto('/services/health-insurance', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const h1 = page.locator('#hero h1').first();
    await expect(h1).toBeVisible();
    const heroBg = await page.locator('#hero .service-hero-section').evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(heroBg).toBe('rgb(7, 27, 48)');
    expect(consoleErrors).toHaveLength(0);
  });

  test('prefers-reduced-motion disables parallax and image settle animations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/investments/equity', { waitUntil: 'networkidle' });

    const imgStyles = await page.locator('#hero .sector-header-bg-img').evaluate((el) => {
      const st = window.getComputedStyle(el);
      return { animationName: st.animationName, transform: st.transform, transitionDuration: st.transitionDuration };
    });
    expect(imgStyles.animationName).toBe('none');
    expect(imgStyles.transform).toBe('none');

    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(150);
    const parallaxTransform = await page.locator('#hero .sector-header-parallax-wrap').evaluate((el) => window.getComputedStyle(el).transform);
    expect(parallaxTransform).toBe('none');
  });

  test('?header=split|full|plain query param preview switches layout styles dynamically', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/services/general-insurance?header=plain', { waitUntil: 'networkidle' });
    expect(await page.locator('#hero .sector-header-full-bg').count()).toBe(0);

    await page.goto('/services/general-insurance?header=split', { waitUntil: 'networkidle' });
    expect(await page.locator('#hero .service-hero-split-backdrop').count()).toBe(1);

    await page.goto('/services/general-insurance?header=full', { waitUntil: 'networkidle' });
    expect(await page.locator('#hero .sector-header-full-bg').count()).toBe(1);
  });

  test('Asset performance budget: 1600px <= 150KB and portrait 800px <= 80KB', async () => {
    for (const key of ['equity', 'health-insurance', 'general-insurance', 'life-insurance', 'rohini']) {
      const entry = (headerImagesData as any)[key];
      const w1600 = path.resolve('frontend/public', entry.variants.webp['1600'].replace(/^\//, ''));
      expect(fs.statSync(w1600).size).toBeLessThanOrEqual(150 * 1024);
      if (entry.variants.avif?.['1600']) {
        const a1600 = path.resolve('frontend/public', entry.variants.avif['1600'].replace(/^\//, ''));
        expect(fs.statSync(a1600).size).toBeLessThanOrEqual(150 * 1024);
      }
      const p800 = path.resolve('frontend/public', entry.portrait.webp.replace(/^\//, ''));
      expect(fs.statSync(p800).size).toBeLessThanOrEqual(80 * 1024);
    }
  });

  test('Other pages (Home, About, Mutual Funds, More Solutions) keep clean navy header without images', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const routePath of ['/', '/about-us', '/investments/mutual-funds', '/investments/other-solutions']) {
      await page.goto(routePath, { waitUntil: 'domcontentloaded' });
      const bgCount = await page.locator('#hero .sector-header-full-bg').count();
      expect(bgCount).toBe(0);
    }
  });

  test('Home page About Founder section reveals cleanly and displays founder portrait', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const aboutSec = page.locator('#about');
    await aboutSec.scrollIntoViewIfNeeded();
    await expect(aboutSec).toHaveCSS('opacity', '1', { timeout: 3000 });

    const founderImg = aboutSec.locator('img[alt*="Abhilash"]').first();
    await expect(founderImg).toBeVisible();
    const natWidth = await founderImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(natWidth).toBeGreaterThan(0);
  });
});
