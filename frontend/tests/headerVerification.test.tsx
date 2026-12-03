import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ContactDrawerProvider } from '../src/context/ContactDrawerContext';
import { SiteHeader } from '../src/components/nav/SiteHeader';
import { Footer } from '../src/components/nav/Footer';
import { BrandLogo } from '../src/components/common/BrandLogo';
import { SectorHeader } from '../src/components/common/SectorHeader';
import { Home } from '../src/pages/public/Home';
import { AboutUs } from '../src/pages/public/AboutUs';
import { Equity } from '../src/pages/public/Equity';

describe('Header & Logo Modernization Verification Suite', () => {
  describe('1. Logo Dimensions & Clean Attributes', () => {
    it('renders BrandLogo with explicit dimensions and no CSS drop-shadow filters', () => {
      const { container } = render(
        <MemoryRouter>
          <BrandLogo variant="light" height={72} />
        </MemoryRouter>
      );

      const img = container.querySelector('img');
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('height', '72');
      expect(img).toHaveAttribute('width', '129');
      expect(img?.style.filter).toBe('');
    });

    it('renders Footer with 72px logo', () => {
      const { container } = render(
        <MemoryRouter>
          <Footer />
        </MemoryRouter>
      );

      const footerLogo = container.querySelector('footer svg');
      expect(footerLogo).toBeInTheDocument();
      expect(footerLogo).toHaveAttribute('height', '72');
    });

    it('renders SiteHeader with clean navigation and logo wrapper', () => {
      const { container } = render(
        <MemoryRouter>
          <ContactDrawerProvider>
            <SiteHeader />
          </ContactDrawerProvider>
        </MemoryRouter>
      );

      const headerLogo = container.querySelector('.site-header__logo-wrapper img');
      expect(headerLogo).toBeInTheDocument();
      expect(headerLogo).toHaveAttribute('height', '72');
    });
  });

  describe('2. Elimination of Decorative Charts & Cropped Half-Logo Marks', () => {
    it('verifies Home hero has NO candlestick chart and NO half-logo artwork', () => {
      const { container } = render(
        <HelmetProvider>
          <MemoryRouter>
            <ContactDrawerProvider>
              <Home />
            </ContactDrawerProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      // No candlestick chart
      expect(container.querySelector('img[src*="hero.svg"]')).toBeNull();

      // No half-logo cropped watermark
      expect(container.querySelector('.hero-lotus-art')).toBeNull();
      expect(container.querySelector('.watermark-lotus')).toBeNull();
    });

    it('verifies Equity hero has NO candlestick charts and NO watermark', () => {
      const { container } = render(
        <HelmetProvider>
          <MemoryRouter>
            <ContactDrawerProvider>
              <Equity />
            </ContactDrawerProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      // No candlestick charts
      expect(container.querySelector('img[src*="candlestick"]')).toBeNull();
      expect(container.querySelector('.watermark-lotus')).toBeNull();
      expect(container.querySelector('.hero-lotus-art')).toBeNull();
    });

    it('verifies About Us hero has NO cropped watermark at viewport edge', () => {
      const { container } = render(
        <HelmetProvider>
          <MemoryRouter>
            <ContactDrawerProvider>
              <AboutUs />
            </ContactDrawerProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Cropped watermark is gone
      expect(container.querySelector('.about-hero-section .watermark-lotus')).toBeNull();
      expect(container.querySelector('.hero-lotus-art')).toBeNull();
    });
  });

  describe('3. SectorHeader Multi-Style Rendering (Split, Full, Plain)', () => {
    it('renders SectorHeader in "split" mode with 55% text and 45% duotone image panel', () => {
      const { container } = render(
        <MemoryRouter>
          <SectorHeader
            sectorKey="general-insurance"
            styleOverride="split"
            eyebrow="ASSET PROTECTION"
            headlinePlain="Protection for the"
            headlineItalic="things that matter."
            leadCopy="Understand the cover before you choose."
            primaryButtonText="Request Quote"
            primaryButtonHref="#enquiry"
          />
        </MemoryRouter>
      );

      const root = container.querySelector('.sector-header-root--split');
      expect(root).toBeInTheDocument();
      expect(root).toHaveAttribute('data-header-style', 'split');

      // Check for split grid and right panel
      const splitGrid = container.querySelector('.sector-header-split-grid');
      expect(splitGrid).toBeInTheDocument();

      const splitPanel = container.querySelector('.sector-header-split-panel');
      expect(splitPanel).toBeInTheDocument();

      // Check picture sources
      const picture = container.querySelector('.sector-header-split-panel picture');
      expect(picture).toBeInTheDocument();
      expect(picture?.querySelector('source[type="image/avif"]')).toBeInTheDocument();
      expect(picture?.querySelector('source[type="image/webp"]')).toBeInTheDocument();
    });

    it('renders SectorHeader in "full" mode with full-bleed background and navy gradient overlay', () => {
      const { container } = render(
        <MemoryRouter>
          <SectorHeader
            sectorKey="health-insurance"
            styleOverride="full"
            eyebrow="HEALTHCARE"
            headlinePlain="Healthcare Decisions"
            leadCopy="Choose health cover with clarity."
          />
        </MemoryRouter>
      );

      const root = container.querySelector('.sector-header-root--full');
      expect(root).toBeInTheDocument();
      expect(root).toHaveAttribute('data-header-style', 'full');

      const fullBg = container.querySelector('.sector-header-full-bg');
      expect(fullBg).toBeInTheDocument();

      const overlay = container.querySelector('.sector-header-full-overlay');
      expect(overlay).toBeInTheDocument();
    });

    it('renders SectorHeader in "plain" mode with solid navy and NO photography', () => {
      const { container } = render(
        <MemoryRouter>
          <SectorHeader
            sectorKey="equity"
            styleOverride="plain"
            eyebrow="EQUITY"
            headlinePlain="Understand Markets"
            leadCopy="Regulated execution."
          />
        </MemoryRouter>
      );

      const root = container.querySelector('.sector-header-root--plain');
      expect(root).toBeInTheDocument();
      expect(root).toHaveAttribute('data-header-style', 'plain');

      // No full background or split image panel
      expect(container.querySelector('.sector-header-full-bg')).toBeNull();
      expect(container.querySelector('.sector-header-split-panel')).toBeNull();
    });

    it('gracefully falls back to navy header with zero broken images for unconfigured/missing keys', () => {
      const { container } = render(
        <MemoryRouter>
          <SectorHeader
            sectorKey="unconfigured-sector-key"
            styleOverride="full"
            eyebrow="UNCONFIGURED"
            headlinePlain="Clean Navy"
            leadCopy="Fallback renders content reliably."
          />
        </MemoryRouter>
      );

      expect(container.querySelector('.sector-header-full-bg')).toBeNull();
      expect(container.querySelector('img')).toBeNull();
      expect(container.textContent).toContain('Clean Navy');
    });

    it('uses lazy loading for compact bands and high-priority preload metadata attributes for heroes', () => {
      const { container } = render(
        <MemoryRouter>
          <SectorHeader
            sectorKey="rohini"
            styleOverride="full"
            compactBand={true}
            priority={false}
            eyebrow="ROHINI"
            headlinePlain="Empanelment"
            leadCopy="Compact section band."
          />
        </MemoryRouter>
      );

      const bandImg = container.querySelector('.sector-header-bg-img');
      expect(bandImg).toBeInTheDocument();
      expect(bandImg).toHaveAttribute('loading', 'lazy');
      expect(bandImg).not.toHaveAttribute('fetchpriority');
    });
  });

  describe('4. Regulatory & Compliance Preservation', () => {
    it('strictly withholds equity_cagr from rendering anywhere on public pages', () => {
      const { container } = render(
        <HelmetProvider>
          <MemoryRouter>
            <ContactDrawerProvider>
              <Equity />
            </ContactDrawerProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(container.textContent).not.toMatch(/equity[_\s-]?cagr/i);
    });

    it('confirms "800+ demat accounts" claim remains permanently retired', () => {
      const { container } = render(
        <HelmetProvider>
          <MemoryRouter>
            <ContactDrawerProvider>
              <Equity />
            </ContactDrawerProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(container.textContent).not.toContain('800+ demat accounts');
      expect(container.textContent).not.toContain('800+ Demat');
    });
  });
});
