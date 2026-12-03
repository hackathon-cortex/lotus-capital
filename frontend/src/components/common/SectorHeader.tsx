import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHeaderStyle, HeaderStyle } from '../../utils/headerStyle';
import headerImagesData from '@content/data/headerImages.json';
import '../../styles/sectorHeader.css';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface FocalPointValue {
  x?: number;
  y?: number;
  css?: string;
}

export interface HeaderImageEntry {
  id: string;
  title?: string;
  file?: string | null;
  alt?: string;
  ariaHidden?: boolean;
  enabled?: boolean;
  missing?: boolean;
  width?: number;
  height?: number;
  focalPoint?: FocalPointValue | string;
  sectionVariantFocal?: FocalPointValue | string;
  overlayStrength?: number;
  side?: 'left' | 'right';
  defaultStyle?: HeaderStyle;
  lqip?: string;
  variants?: {
    avif?: Record<string, string>;
    webp?: Record<string, string>;
    jpeg?: Record<string, string>;
  };
  portrait?: {
    avif?: string;
    webp?: string;
    jpeg?: string;
    width?: number;
    height?: number;
  };
}

export function getHeaderImageEntry(sectorKey?: string): HeaderImageEntry | null {
  if (!sectorKey) return null;
  const entry = (headerImagesData as Record<string, HeaderImageEntry>)[sectorKey];
  if (!entry || !entry.file || entry.enabled === false || entry.missing === true) {
    return null;
  }
  return entry;
}

export function resolveFocalCss(
  focal: FocalPointValue | string | undefined,
  fallback = '60% 50%'
): string {
  if (!focal) return fallback;
  if (typeof focal === 'string') return focal;
  if (focal.css) return focal.css;
  if (typeof focal.x === 'number' && typeof focal.y === 'number') {
    const px = focal.x <= 1 ? Math.round(focal.x * 100) : Math.round(focal.x);
    const py = focal.y <= 1 ? Math.round(focal.y * 100) : Math.round(focal.y);
    return `${px}% ${py}%`;
  }
  return fallback;
}

function buildSrcSet(map?: Record<string, string>): string | undefined {
  if (!map) return undefined;
  const widths = ['480', '768', '1200', '1600', '2400'].filter((w) => Boolean(map[w]));
  if (widths.length === 0) return undefined;
  return widths.map((w) => `${map[w]} ${w}w`).join(', ');
}

function computeOverlayCssVars(strengthRaw?: number): React.CSSProperties {
  const strength = Math.max(0.55, Math.min(0.85, strengthRaw ?? 0.72));
  const scale = strength / 0.72;
  const c = (base: number) => Math.max(0, Math.min(1, Number((base * scale).toFixed(3))));
  return {
    ['--overlay-d0' as string]: c(0.92),
    ['--overlay-d1' as string]: c(0.78),
    ['--overlay-d2' as string]: c(0.35),
    ['--overlay-d3' as string]: c(0.15),
    ['--overlay-t0' as string]: c(0.95),
    ['--overlay-t1' as string]: c(0.90),
    ['--overlay-t2' as string]: c(0.84),
    ['--overlay-t3' as string]: c(0.76),
    ['--overlay-m0' as string]: c(0.78),
    ['--overlay-m1' as string]: c(0.90),
  };
}

export interface SectorHeaderBackgroundProps {
  sectorKey?: string;
  mode?: 'full' | 'section' | 'panel' | 'plain';
  isHero?: boolean;
  useSectionFocal?: boolean;
  compactBand?: boolean;
  className?: string;
}

/**
 * ONE shared header & compact band background layer:
 * Renders <picture> (z0) -> navy gradient overlay + 80px bottom fade (z1).
 * Content sits at z-index: 2 above this layer.
 * Safely renders null when file is missing or mode is 'plain' (no broken img / console error).
 */
export const SectorHeaderBackground: React.FC<SectorHeaderBackgroundProps> = ({
  sectorKey,
  mode = 'full',
  isHero = true,
  useSectionFocal = false,
  compactBand = false,
  className = '',
}) => {
  const imageInfo = getHeaderImageEntry(sectorKey);
  const imgRef = useRef<HTMLImageElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  // Sync immediate cache hit on mount or sectorKey change
  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [sectorKey, mode]);

  // Subtle parallax ONLY at lg+ (>= 1024px), non-touch pointer, and not reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !imageInfo || mode === 'plain' || failed) {
      setParallaxY(0);
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopViewport =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(min-width: 1024px)').matches;
    const isFinePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (prefersReduced || !isDesktopViewport || !isFinePointer) {
      setParallaxY(0);
      return;
    }

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (isHero) {
          const y = Math.min(18, Math.max(-18, Math.round(window.scrollY * 0.04)));
          setParallaxY(y);
        } else if (bgRef.current) {
          const rect = bgRef.current.getBoundingClientRect();
          const viewportMid = window.innerHeight / 2;
          const elMid = rect.top + rect.height / 2;
          const delta = Math.min(14, Math.max(-14, Math.round((viewportMid - elMid) * 0.03)));
          setParallaxY(delta);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [imageInfo, isHero, mode, failed]);

  // Preload LCP hero image on document.head ONLY for the active route's hero
  useEffect(() => {
    if (typeof document === 'undefined' || !isHero || !imageInfo || mode === 'plain' || failed) {
      return;
    }

    const avifSrcSetVal = buildSrcSet(imageInfo.variants?.avif);
    const webpSrcSetVal = buildSrcSet(imageInfo.variants?.webp);
    const preloadHrefVal = avifSrcSetVal
      ? imageInfo.variants?.avif?.['1200'] || imageInfo.variants?.avif?.['1600']
      : imageInfo.variants?.webp?.['1200'] || imageInfo.variants?.webp?.['1600'];
    const preloadSrcSetVal = avifSrcSetVal || webpSrcSetVal;
    const preloadTypeVal = avifSrcSetVal ? 'image/avif' : 'image/webp';
    const sizesVal = compactBand || mode === 'section' ? '(max-width: 767px) 100vw, 1200px' : '100vw';

    const createdLinks: HTMLLinkElement[] = [];

    if (!compactBand && mode !== 'section' && (imageInfo.portrait?.avif || imageInfo.portrait?.webp)) {
      const mobileHref = imageInfo.portrait?.avif || imageInfo.portrait?.webp;
      const mobileType = imageInfo.portrait?.avif ? 'image/avif' : 'image/webp';
      if (mobileHref) {
        const mLink = document.createElement('link');
        mLink.rel = 'preload';
        mLink.as = 'image';
        mLink.media = '(max-width: 767px)';
        mLink.href = mobileHref;
        mLink.type = mobileType;
        mLink.setAttribute('fetchpriority', 'high');
        mLink.setAttribute('data-sector-hero-preload', imageInfo.id);
        document.head.appendChild(mLink);
        createdLinks.push(mLink);
      }
    }

    if (preloadHrefVal) {
      const dLink = document.createElement('link');
      dLink.rel = 'preload';
      dLink.as = 'image';
      if (!compactBand && mode !== 'section' && (imageInfo.portrait?.avif || imageInfo.portrait?.webp)) {
        dLink.media = '(min-width: 768px)';
      }
      dLink.href = preloadHrefVal;
      dLink.type = preloadTypeVal;
      if (preloadSrcSetVal) {
        dLink.setAttribute('imagesrcset', preloadSrcSetVal);
        dLink.setAttribute('imagesizes', sizesVal);
      }
      dLink.setAttribute('fetchpriority', 'high');
      dLink.setAttribute('data-sector-hero-preload', imageInfo.id);
      document.head.appendChild(dLink);
      createdLinks.push(dLink);
    }

    return () => {
      for (const l of createdLinks) {
        if (l.parentNode) l.parentNode.removeChild(l);
      }
    };
  }, [isHero, imageInfo, mode, failed, compactBand]);

  if (!imageInfo || mode === 'plain' || failed) {
    return null;
  }

  const focalCss = resolveFocalCss(
    useSectionFocal || compactBand || mode === 'section'
      ? imageInfo.sectionVariantFocal || imageInfo.focalPoint
      : imageInfo.focalPoint,
    '60% 50%'
  );

  const avifSrcSet = buildSrcSet(imageInfo.variants?.avif);
  const webpSrcSet = buildSrcSet(imageInfo.variants?.webp);
  const fallbackSrc =
    imageInfo.variants?.webp?.['1600'] ||
    imageInfo.variants?.webp?.['1200'] ||
    imageInfo.variants?.jpeg?.['1600'] ||
    `/images/headers/${imageInfo.file}`;

  const altText = typeof imageInfo.alt === 'string' ? imageInfo.alt : '';
  const isDecorative = altText === '' || imageInfo.ariaHidden !== false;

  const imgWidth = imageInfo.width || 1600;
  const imgHeight = imageInfo.height || 600;
  const sizesAttr = compactBand || mode === 'section'
    ? '(max-width: 767px) 100vw, 1200px'
    : '100vw';

  const overlayStyleVars = computeOverlayCssVars(imageInfo.overlayStrength);

  if (mode === 'panel') {
    return (
      <div
        ref={bgRef}
        className={`sector-header-split-panel-bg ${className}`}
        aria-hidden={isDecorative ? 'true' : undefined}
        style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}
      >
        <div className="sector-header-media-frame">
          <picture className="sector-header-picture">
            {imageInfo.portrait?.avif && (
              <source
                media="(max-width: 767px)"
                type="image/avif"
                srcSet={imageInfo.portrait.avif}
                width={imageInfo.portrait.width || 800}
                height={imageInfo.portrait.height || 1000}
              />
            )}
            {imageInfo.portrait?.webp && (
              <source
                media="(max-width: 767px)"
                type="image/webp"
                srcSet={imageInfo.portrait.webp}
                width={imageInfo.portrait.width || 800}
                height={imageInfo.portrait.height || 1000}
              />
            )}
            {avifSrcSet && (
              <source
                type="image/avif"
                srcSet={avifSrcSet}
                sizes="(max-width: 1023px) 100vw, 45vw"
                width={imgWidth}
                height={imgHeight}
              />
            )}
            {webpSrcSet && (
              <source
                type="image/webp"
                srcSet={webpSrcSet}
                sizes="(max-width: 1023px) 100vw, 45vw"
                width={imgWidth}
                height={imgHeight}
              />
            )}
            <img
              ref={imgRef}
              src={fallbackSrc}
              alt={altText}
              aria-hidden={isDecorative ? 'true' : undefined}
              width={imgWidth}
              height={imgHeight}
              loading={isHero ? 'eager' : 'lazy'}
              {...(isHero ? { fetchpriority: 'high' as any } : {})}
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={`sector-header-split-img sector-header-bg-img ${loaded ? 'sector-header-bg-img--loaded' : ''}`}
              style={{
                backgroundImage: imageInfo.lqip ? `url(${imageInfo.lqip})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: focalCss,
                objectPosition: focalCss,
              }}
            />
          </picture>
        </div>
        <div className="sector-header-split-fade" aria-hidden="true" />
      </div>
    );
  }

  return (
    <>
      {/* Image Layer (z-index: 0) */}
      <div
        ref={bgRef}
        className={`sector-header-full-bg ${className}`}
        aria-hidden={isDecorative ? 'true' : undefined}
        style={{ zIndex: 0 }}
      >
        <div
          className="sector-header-parallax-wrap"
          style={{ transform: parallaxY ? `translate3d(0, ${parallaxY}px, 0)` : undefined }}
        >
          <div className="sector-header-media-frame">
            <picture className="sector-header-picture">
              {/* Mobile portrait 4:5 crop using configured focal point */}
              {!compactBand && mode !== 'section' && imageInfo.portrait?.avif && (
                <source
                  media="(max-width: 767px)"
                  type="image/avif"
                  srcSet={imageInfo.portrait.avif}
                  width={imageInfo.portrait.width || 800}
                  height={imageInfo.portrait.height || 1000}
                />
              )}
              {!compactBand && mode !== 'section' && imageInfo.portrait?.webp && (
                <source
                  media="(max-width: 767px)"
                  type="image/webp"
                  srcSet={imageInfo.portrait.webp}
                  width={imageInfo.portrait.width || 800}
                  height={imageInfo.portrait.height || 1000}
                />
              )}
              {avifSrcSet && (
                <source
                  type="image/avif"
                  srcSet={avifSrcSet}
                  sizes={sizesAttr}
                  width={imgWidth}
                  height={imgHeight}
                />
              )}
              {webpSrcSet && (
                <source
                  type="image/webp"
                  srcSet={webpSrcSet}
                  sizes={sizesAttr}
                  width={imgWidth}
                  height={imgHeight}
                />
              )}
              <img
                ref={imgRef}
                src={fallbackSrc}
                alt={altText}
                aria-hidden={isDecorative ? 'true' : undefined}
                width={imgWidth}
                height={imgHeight}
                loading={isHero ? 'eager' : 'lazy'}
                {...(isHero ? { fetchpriority: 'high' as any } : {})}
                decoding="async"
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
                className={`sector-header-bg-img ${loaded ? 'sector-header-bg-img--loaded' : ''}`}
                style={{
                  backgroundImage: imageInfo.lqip ? `url(${imageInfo.lqip})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: focalCss,
                  objectPosition: focalCss,
                }}
              />
            </picture>
          </div>
        </div>
      </div>

      {/* Overlay Layer (z-index: 1) — Plain gradient overlay + 80px bottom fade, zero CSS filter/blend modes */}
      <div
        className="sector-header-full-overlay"
        aria-hidden="true"
        style={{ ...overlayStyleVars, zIndex: 1 }}
      />
      <div
        className="sector-header-bottom-fade"
        aria-hidden="true"
        style={{ zIndex: 1 }}
      />
    </>
  );
};

export interface SectorHeaderProps {
  sectorKey: string;
  styleOverride?: HeaderStyle;
  breadcrumb?: BreadcrumbItem[];
  eyebrow?: string;
  headlinePlain?: string;
  headlineItalic?: string;
  leadCopy?: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  onPrimaryClick?: (e: React.MouseEvent<HTMLElement>) => void;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  onSecondaryClick?: (e: React.MouseEvent<HTMLElement>) => void;
  actions?: React.ReactNode;
  rightNode?: React.ReactNode;
  compactBand?: boolean;
  priority?: boolean;
  useSectionFocal?: boolean;
  id?: string;
  className?: string;
}

export const SectorHeader: React.FC<SectorHeaderProps> = ({
  sectorKey,
  styleOverride,
  breadcrumb,
  eyebrow,
  headlinePlain = 'Guidance for your',
  headlineItalic = 'financial journey.',
  leadCopy,
  primaryButtonText,
  primaryButtonHref = '#enquiry',
  onPrimaryClick,
  secondaryButtonText,
  secondaryButtonHref,
  onSecondaryClick,
  actions,
  rightNode,
  compactBand = false,
  priority = true,
  useSectionFocal = false,
  id = 'hero',
  className = '',
}) => {
  const { style: resolvedStyle } = useHeaderStyle(styleOverride, sectorKey);
  const currentStyle: HeaderStyle = styleOverride || resolvedStyle;
  const hasImage = Boolean(getHeaderImageEntry(sectorKey));
  const showFullBg = currentStyle === 'full' || (compactBand && currentStyle !== 'plain');

  const rootClass = [
    'sector-header-root',
    `sector-header-root--${currentStyle}`,
    compactBand ? 'sector-header-root--compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section id={id} className={rootClass} data-tone="dark" data-header-style={currentStyle}>
      {/* Shared Image (z0) + Gradient Overlay (z1) */}
      {showFullBg && hasImage && (
        <SectorHeaderBackground
          sectorKey={sectorKey}
          mode={compactBand ? 'section' : 'full'}
          isHero={priority && !compactBand}
          useSectionFocal={useSectionFocal || compactBand}
          compactBand={compactBand}
        />
      )}

      {/* Content Layer (z-index: 2) */}
      <div className="sector-header-container" style={{ zIndex: 2 }}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb navigation" className="sector-header-breadcrumb">
            {breadcrumb.map((crumb, idx) => {
              const isLast = idx === breadcrumb.length - 1;
              return (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="sector-header-breadcrumb-sep">›</span>}
                  {crumb.path && !isLast ? (
                    <Link to={crumb.path}>{crumb.label}</Link>
                  ) : (
                    <span className="sector-header-breadcrumb-active">{crumb.label}</span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        {/* Mobile Split strip above text */}
        {currentStyle === 'split' && !compactBand && hasImage && (
          <div className="sector-header-mobile-strip" aria-hidden="true">
            <SectorHeaderBackground
              sectorKey={sectorKey}
              mode="panel"
              isHero={priority}
            />
          </div>
        )}

        <div className={currentStyle === 'split' && !compactBand ? 'sector-header-split-grid' : 'sector-header-single-col'}>
          <div className="sector-header-split-text">
            {eyebrow && (
              <div className="sector-header-eyebrow">
                <span className="sector-header-eyebrow-dot" aria-hidden="true" />
                {eyebrow}
              </div>
            )}

            <h1 className={`sector-header-headline ${showFullBg && hasImage ? 'sector-header-headline--protected' : ''}`}>
              {headlinePlain}{' '}
              {headlineItalic && (
                <span className="sector-header-underline-wrap">
                  <span className="sector-header-headline-italic">{headlineItalic}</span>
                  <span className="sector-header-draw-underline" aria-hidden="true" />
                </span>
              )}
            </h1>

            {leadCopy && <p className="sector-header-lead">{leadCopy}</p>}

            {(primaryButtonText || secondaryButtonText || actions) && (
              <div className="sector-header-actions">
                {actions}
                {primaryButtonText && (
                  primaryButtonHref?.startsWith('/') ? (
                    <Link
                      to={primaryButtonHref}
                      onClick={onPrimaryClick}
                      className="btn btn-primary btn-lg"
                      style={{ borderRadius: 'var(--radius-btn, 14px)', backgroundColor: 'var(--red-600, #C81B29)' }}
                    >
                      {primaryButtonText}
                    </Link>
                  ) : (
                    <a
                      href={primaryButtonHref}
                      onClick={onPrimaryClick}
                      className="btn btn-primary btn-lg"
                      style={{ borderRadius: 'var(--radius-btn, 14px)', backgroundColor: 'var(--red-600, #C81B29)' }}
                    >
                      {primaryButtonText}
                    </a>
                  )
                )}
                {secondaryButtonText && (
                  secondaryButtonHref?.startsWith('/') ? (
                    <Link
                      to={secondaryButtonHref}
                      onClick={onSecondaryClick}
                      className="btn btn-secondary-light btn-lg"
                      style={{ borderRadius: 'var(--radius-btn, 14px)', cursor: 'pointer' }}
                    >
                      {secondaryButtonText}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={onSecondaryClick}
                      className="btn btn-secondary-light btn-lg"
                      style={{ borderRadius: 'var(--radius-btn, 14px)', cursor: 'pointer' }}
                    >
                      {secondaryButtonText}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {currentStyle === 'split' && !compactBand && (
            <div className="sector-header-split-right">
              {rightNode ? (
                rightNode
              ) : hasImage ? (
                <div className="sector-header-split-panel" aria-hidden="true">
                  <SectorHeaderBackground
                    sectorKey={sectorKey}
                    mode="panel"
                    isHero={priority}
                  />
                </div>
              ) : null}
            </div>
          )}

          {currentStyle !== 'split' && rightNode && (
            <div className="sector-header-custom-right" style={{ marginTop: '2.5rem' }}>
              {rightNode}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SectorHeader;
