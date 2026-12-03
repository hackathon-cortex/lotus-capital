import { useState, useEffect } from 'react';
import siteData from '@content/data/site.json';
import headerImagesData from '@content/data/headerImages.json';

export type HeaderStyle = 'split' | 'full' | 'plain';

export const VALID_HEADER_STYLES: HeaderStyle[] = ['split', 'full', 'plain'];
export const STORAGE_KEY = 'lotus_header_style';

/**
 * Header preview (?header=split|full|plain) is allowed in development, staging,
 * localhost test servers, or when VITE_ALLOW_HEADER_PREVIEW is set to true.
 */
export function isHeaderPreviewAllowed(): boolean {
  if (typeof window === 'undefined') return true;
  if (import.meta.env.DEV) return true;
  if (import.meta.env.MODE === 'staging') return true;
  if (import.meta.env.VITE_ALLOW_HEADER_PREVIEW === 'true') return true;
  try {
    const host = window.location?.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return true;
    }
    if (window.localStorage && window.localStorage.getItem('lotus_dev_preview') === 'true') {
      return true;
    }
  } catch (err) {
    void err;
  }
  return false;
}

/**
 * Determine default header style for a sector (per-sector defaultStyle -> site.json fallback 'split')
 */
export function getDefaultHeaderStyle(sectorKey?: string): HeaderStyle {
  if (sectorKey) {
    const entry = (headerImagesData as Record<string, any>)[sectorKey];
    if (entry?.defaultStyle && VALID_HEADER_STYLES.includes(entry.defaultStyle as HeaderStyle)) {
      return entry.defaultStyle as HeaderStyle;
    }
  }
  const configured = (siteData as any)?.headerStyle;
  if (configured && VALID_HEADER_STYLES.includes(configured as HeaderStyle)) {
    return configured as HeaderStyle;
  }
  return 'split';
}

/**
 * Resolve active header style checking query param override, sessionStorage, localStorage, and sector/site defaults
 */
export function resolveHeaderStyle(sectorKey?: string): HeaderStyle {
  if (typeof window === 'undefined') {
    return getDefaultHeaderStyle(sectorKey);
  }

  const allowed = isHeaderPreviewAllowed();

  // 1. Check URL Search Param (?header=split|full|plain)
  try {
    const params = new URLSearchParams(window.location.search);
    const queryStyle = params.get('header')?.toLowerCase() as HeaderStyle | null;
    if (queryStyle && VALID_HEADER_STYLES.includes(queryStyle)) {
      if (allowed) {
        window.sessionStorage.setItem(STORAGE_KEY, queryStyle);
        return queryStyle;
      }
    }
  } catch (err) {
    void err;
  }

  // 2. Check SessionStorage
  if (allowed) {
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY) as HeaderStyle | null;
      if (stored && VALID_HEADER_STYLES.includes(stored)) {
        return stored;
      }
    } catch (err) {
      void err;
    }
  }

  // 3. Check LocalStorage global override
  if (allowed) {
    try {
      const local = window.localStorage.getItem(STORAGE_KEY) as HeaderStyle | null;
      if (local && VALID_HEADER_STYLES.includes(local)) {
        return local;
      }
    } catch (err) {
      void err;
    }
  }

  // 4. Default for sector or from site.json
  return getDefaultHeaderStyle(sectorKey);
}

/**
 * Explicitly set a header style override in session/local storage
 */
export function setHeaderStyleOverride(style: HeaderStyle, global = false): void {
  if (typeof window === 'undefined') return;
  try {
    if (VALID_HEADER_STYLES.includes(style)) {
      window.sessionStorage.setItem(STORAGE_KEY, style);
      if (global) {
        window.localStorage.setItem(STORAGE_KEY, style);
      }
      window.dispatchEvent(new CustomEvent('lotus:header-style-changed', { detail: { style } }));
    }
  } catch (err) {
    void err;
  }
}

/**
 * React Hook for consuming and dynamically switching header styles
 */
export function useHeaderStyle(initialOverride?: HeaderStyle, sectorKey?: string) {
  const [style, setStyle] = useState<HeaderStyle>(
    () => initialOverride || resolveHeaderStyle(sectorKey)
  );

  useEffect(() => {
    if (initialOverride) {
      setStyle(initialOverride);
      return;
    }

    const update = () => {
      setStyle(resolveHeaderStyle(sectorKey));
    };

    update();
    window.addEventListener('lotus:header-style-changed', update as EventListener);
    window.addEventListener('popstate', update);

    return () => {
      window.removeEventListener('lotus:header-style-changed', update as EventListener);
      window.removeEventListener('popstate', update);
    };
  }, [initialOverride, sectorKey]);

  return {
    style,
    currentStyle: style,
    setStyle: (s: HeaderStyle, global?: boolean) => {
      setHeaderStyleOverride(s, global);
      setStyle(s);
    },
    isPreviewAllowed: isHeaderPreviewAllowed(),
  };
}
