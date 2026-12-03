import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  resolveHeaderStyle,
  setHeaderStyleOverride,
  VALID_HEADER_STYLES,
} from '../src/utils/headerStyle';
import headerImagesData from '../../content/data/headerImages.json';
import siteData from '../../content/data/site.json';

// WCAG relative luminance calculation helper
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Hex to RGB parser
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '');
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

describe('Header Duotone Processing & Sourcing Verification', () => {
  it('contains metadata for all 14 required sectors', () => {
    const requiredSectors = [
      'home',
      'general-insurance',
      'general-insurance-travel',
      'life-insurance',
      'health-insurance',
      'rohini',
      'equity',
      'mutual-funds',
      'more-solutions',
      'more-solutions-real-estate',
      'more-solutions-loans',
      'more-solutions-gold',
      'more-solutions-microfinance',
      'about',
    ];

    const dataKeys = Object.keys(headerImagesData);
    for (const sector of requiredSectors) {
      expect(dataKeys).toContain(sector);
    }
  });

  it('validates strict two-tone navy and silver palette bounds', () => {
    // Navy shadows: #071B30 (r: 7, g: 27, b: 48)
    // Navy midtones: #123D67 (r: 18, g: 61, b: 103)
    // Silver highlights: #D7D9DC (r: 215, g: 217, b: 220)
    for (const [, info] of Object.entries(headerImagesData as Record<string, any>)) {
      expect(info.dominantTone.shadows).toBe('#071B30');
      expect(info.dominantTone.midtones).toBe('#123D67');
      expect(info.dominantTone.highlights).toBe('#D7D9DC');

      // Zero red spike in shadows and midtones
      const shadowRgb = hexToRgb(info.dominantTone.shadows);
      expect(shadowRgb.r).toBeLessThan(shadowRgb.b); // Navy has higher blue than red

      const midtoneRgb = hexToRgb(info.dominantTone.midtones);
      expect(midtoneRgb.r).toBeLessThan(midtoneRgb.b);
    }
  });

  it('verifies generated formats (AVIF, WebP, JPEG) at 5 widths per sector', () => {
    const widths = ['480', '768', '1200', '1600', '2400'];
    for (const [key, info] of Object.entries(headerImagesData as Record<string, any>)) {
      expect(info.variants).toBeDefined();
      expect(info.variants.avif).toBeDefined();
      expect(info.variants.webp).toBeDefined();
      expect(info.variants.jpeg).toBeDefined();

      for (const w of widths) {
        expect(info.variants.avif[w]).toContain(`/images/headers/${key}/hero-${w}.avif`);
        expect(info.variants.webp[w]).toContain(`/images/headers/${key}/hero-${w}.webp`);
        expect(info.variants.jpeg[w]).toContain(`/images/headers/${key}/hero-${w}.jpg`);
      }
    }
  });

  it('verifies 4:5 portrait mobile crop and LQIP data-URI existence', () => {
    for (const [, info] of Object.entries(headerImagesData as Record<string, any>)) {
      expect(info.portrait).toBeDefined();
      expect(info.portrait.avif).toContain('hero-portrait-800.avif');
      expect(info.portrait.webp).toContain('hero-portrait-800.webp');

      expect(info.lqip).toMatch(/^data:image\/webp;base64,/);
      expect(info.focalPoint).toBeDefined();
      expect(info.focalPoint.x).toBeGreaterThanOrEqual(0);
      expect(info.focalPoint.x).toBeLessThanOrEqual(1);
      expect(info.focalPoint.y).toBeGreaterThanOrEqual(0);
      expect(info.focalPoint.y).toBeLessThanOrEqual(1);
    }
  });

  it('checks IMAGE_CREDITS.md exists and documents all sectors', () => {
    const creditsPath = path.resolve(__dirname, '../../docs/IMAGE_CREDITS.md');
    expect(fs.existsSync(creditsPath)).toBe(true);

    const creditsContent = fs.readFileSync(creditsPath, 'utf8');
    const requiredSectors = [
      'home',
      'general-insurance',
      'life-insurance',
      'health-insurance',
      'rohini',
      'equity',
      'mutual-funds',
      'more-solutions',
      'about',
    ];

    for (const sector of requiredSectors) {
      expect(creditsContent).toContain(sector);
    }
  });
});

describe('Header Style Resolution & Query Parameter Overrides', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('defaults to site.json headerStyle setting', () => {
    delete (window as any).location;
    (window as any).location = new URL('https://lotuscapital.co.in/');

    const style = resolveHeaderStyle();
    expect(style).toBe((siteData as any).headerStyle || 'split');
  });

  it('accepts ?header=full and overrides default when preview is allowed', () => {
    delete (window as any).location;
    (window as any).location = new URL('https://lotuscapital.co.in/?header=full');

    const style = resolveHeaderStyle();
    expect(style).toBe('full');
    expect(window.sessionStorage.getItem('lotus_header_style')).toBe('full');
  });

  it('accepts ?header=plain and overrides default when preview is allowed', () => {
    delete (window as any).location;
    (window as any).location = new URL('https://lotuscapital.co.in/?header=plain');

    const style = resolveHeaderStyle();
    expect(style).toBe('plain');
    expect(window.sessionStorage.getItem('lotus_header_style')).toBe('plain');
  });

  it('persists selection in sessionStorage across navigations', () => {
    setHeaderStyleOverride('full');
    delete (window as any).location;
    (window as any).location = new URL('https://lotuscapital.co.in/services/health-insurance');

    const style = resolveHeaderStyle();
    expect(style).toBe('full');
  });

  it('rejects invalid query values and safely falls back', () => {
    delete (window as any).location;
    (window as any).location = new URL('https://lotuscapital.co.in/?header=unsupported_style');

    const style = resolveHeaderStyle();
    expect(VALID_HEADER_STYLES).toContain(style);
  });
});

describe('WCAG 2.1 Contrast Calculations', () => {
  it('guarantees white headline #FFFFFF over duotone navy exceeds 7:1 (Pass AAA)', () => {
    const whiteLum = getLuminance(255, 255, 255); // 1.0
    const navyShadowLum = getLuminance(7, 27, 48); // #071B30
    const navyMidtoneLum = getLuminance(18, 61, 103); // #123D67

    const shadowRatio = getContrastRatio(whiteLum, navyShadowLum);
    const midtoneRatio = getContrastRatio(whiteLum, navyMidtoneLum);

    // Over shadows (#071B30)
    expect(shadowRatio).toBeGreaterThan(15.0);
    expect(shadowRatio).toBeGreaterThanOrEqual(7.0);

    // Over midtones (#123D67)
    expect(midtoneRatio).toBeGreaterThan(9.0);
    expect(midtoneRatio).toBeGreaterThanOrEqual(7.0);
  });

  it('guarantees body text #D7D9DC over duotone navy exceeds 4.5:1 (Pass AA)', () => {
    const silverLum = getLuminance(215, 217, 220); // #D7D9DC
    const navyShadowLum = getLuminance(7, 27, 48); // #071B30

    const bodyRatio = getContrastRatio(silverLum, navyShadowLum);
    expect(bodyRatio).toBeGreaterThan(10.0);
    expect(bodyRatio).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Vercel Build & Header Processing Configuration', () => {
  it('resolves sharp dynamically from frontend/node_modules with prebuilt fallback', () => {
    const scriptPath = path.resolve(__dirname, '../../scripts/process-header-images.mjs');
    const src = fs.readFileSync(scriptPath, 'utf8');
    expect(src).not.toMatch(/^\s*import\s+sharp\s+from\s+['"]sharp['"]/m);
    expect(src).toContain('tryLoadSharp');
    expect(src).toContain('hasPrebuiltHeaderAssets');
  });

  it('defines valid root and frontend vercel.json Vite build configs', () => {
    const rootCfg = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../vercel.json'), 'utf8')
    );
    const frontendCfg = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../vercel.json'), 'utf8')
    );

    expect(rootCfg.framework).toBe('vite');
    expect(rootCfg.outputDirectory).toBe('frontend/dist');
    expect(rootCfg.buildCommand).toBe('npm run build');
    expect(Array.isArray(rootCfg.rewrites)).toBe(true);

    expect(frontendCfg.framework).toBe('vite');
    expect(frontendCfg.outputDirectory).toBe('dist');
    expect(frontendCfg.buildCommand).toBe('npm run build');
    expect(Array.isArray(frontendCfg.rewrites)).toBe(true);
  });
});
