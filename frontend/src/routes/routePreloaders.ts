import { RoutePageComponents } from './RouteTable';

type RouteImporter = () => Promise<{ default: React.ComponentType }>;

/**
 * Shared dynamic import map for lazy public routes.
 * Used both by React.lazy in AppRoutesLazy and hover/idle route prefetching.
 */
export const PUBLIC_ROUTE_IMPORTERS: Record<keyof RoutePageComponents, RouteImporter> = {
  Home: () => import('../pages/public/Home').then((m) => ({ default: m.Home })),
  AboutUs: () => import('../pages/public/AboutUs').then((m) => ({ default: m.AboutUs })),
  Services: () => import('../pages/public/Services').then((m) => ({ default: m.Services })),
  GeneralInsurance: () =>
    import('../pages/public/GeneralInsurance').then((m) => ({ default: m.GeneralInsurance })),
  LifeInsurance: () =>
    import('../pages/public/LifeInsurance').then((m) => ({ default: m.LifeInsurance })),
  HealthInsurance: () =>
    import('../pages/public/HealthInsurance').then((m) => ({ default: m.HealthInsurance })),
  RohiniCashlessEmpanelment: () =>
    import('../pages/public/RohiniCashlessEmpanelment').then((m) => ({
      default: m.RohiniCashlessEmpanelment,
    })),
  MutualFunds: () =>
    import('../pages/public/MutualFunds').then((m) => ({ default: m.MutualFunds })),
  Equity: () => import('../pages/public/Equity').then((m) => ({ default: m.Equity })),
  OtherSolutions: () =>
    import('../pages/public/OtherSolutions').then((m) => ({ default: m.OtherSolutions })),
  Insights: () => import('../pages/public/Insights').then((m) => ({ default: m.Insights })),
  InsightArticle: () =>
    import('../pages/public/InsightArticle').then((m) => ({ default: m.InsightArticle })),
  EnquiryThankYou: () =>
    import('../pages/public/EnquiryThankYou').then((m) => ({ default: m.EnquiryThankYou })),
  LegalPage: () => import('../pages/public/LegalPage').then((m) => ({ default: m.LegalPage })),
  NotFound: () => import('../pages/public/NotFound').then((m) => ({ default: m.NotFound })),
};

const PATH_TO_IMPORTER: Record<string, RouteImporter> = {
  '/': PUBLIC_ROUTE_IMPORTERS.Home,
  '/about-us': PUBLIC_ROUTE_IMPORTERS.AboutUs,
  '/services': PUBLIC_ROUTE_IMPORTERS.Services,
  '/services/general-insurance': PUBLIC_ROUTE_IMPORTERS.GeneralInsurance,
  '/services/life-insurance': PUBLIC_ROUTE_IMPORTERS.LifeInsurance,
  '/services/health-insurance': PUBLIC_ROUTE_IMPORTERS.HealthInsurance,
  '/services/rohini-cashless-empanelment': PUBLIC_ROUTE_IMPORTERS.RohiniCashlessEmpanelment,
  '/investments/mutual-funds': PUBLIC_ROUTE_IMPORTERS.MutualFunds,
  '/investments/equity': PUBLIC_ROUTE_IMPORTERS.Equity,
  '/investments/other-solutions': PUBLIC_ROUTE_IMPORTERS.OtherSolutions,
  '/insights': PUBLIC_ROUTE_IMPORTERS.Insights,
  '/enquiry/thank-you': PUBLIC_ROUTE_IMPORTERS.EnquiryThankYou,
  '/privacy-policy': PUBLIC_ROUTE_IMPORTERS.LegalPage,
  '/terms-and-conditions': PUBLIC_ROUTE_IMPORTERS.LegalPage,
  '/disclosures': PUBLIC_ROUTE_IMPORTERS.LegalPage,
  '/complaints': PUBLIC_ROUTE_IMPORTERS.LegalPage,
};

const prefetchedPaths = new Set<string>();

/**
 * Prefetch the lazy chunk for a public route path at most once.
 * Safe in SSR and test environments.
 */
export function prefetchRoute(path?: string): void {
  if (!path || typeof window === 'undefined' || import.meta.env.MODE === 'test') {
    return;
  }

  const normalized = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (prefetchedPaths.has(normalized)) return;

  let importer = PATH_TO_IMPORTER[normalized];
  if (!importer && normalized.startsWith('/insights/')) {
    importer = PUBLIC_ROUTE_IMPORTERS.InsightArticle;
  }
  if (!importer) return;

  prefetchedPaths.add(normalized);
  importer().catch(() => {
    prefetchedPaths.delete(normalized);
  });
}

const CORE_PREFETCH_PATHS = [
  '/about-us',
  '/services',
  '/services/health-insurance',
  '/services/general-insurance',
  '/services/life-insurance',
  '/investments/mutual-funds',
  '/investments/equity',
  '/insights',
];

let idlePrefetchScheduled = false;

/**
 * Warm top-level public route chunks during browser idle time after initial load
 * so subsequent navigations render instantaneously without a loading flash.
 */
export function scheduleCoreRoutePrefetch(): void {
  if (
    idlePrefetchScheduled ||
    typeof window === 'undefined' ||
    import.meta.env.MODE === 'test'
  ) {
    return;
  }
  idlePrefetchScheduled = true;

  const run = () => {
    CORE_PREFETCH_PATHS.forEach((p, idx) => {
      window.setTimeout(() => prefetchRoute(p), idx * 120);
    });
  };

  if ('requestIdleCallback' in window && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 1500);
  }
}
