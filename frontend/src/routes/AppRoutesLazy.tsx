import React, { useEffect } from 'react';
import { RouteTable, RoutePageComponents } from './RouteTable';
import { PUBLIC_ROUTE_IMPORTERS, scheduleCoreRoutePrefetch } from './routePreloaders';

/**
 * Code-split route entry for production browser runtime (`App.tsx`).
 * Route definitions live once in `RouteTable.tsx`; each public page loads in its own chunk.
 */
const LAZY_PAGES: RoutePageComponents = {
  Home: React.lazy(PUBLIC_ROUTE_IMPORTERS.Home),
  AboutUs: React.lazy(PUBLIC_ROUTE_IMPORTERS.AboutUs),
  Services: React.lazy(PUBLIC_ROUTE_IMPORTERS.Services),
  GeneralInsurance: React.lazy(PUBLIC_ROUTE_IMPORTERS.GeneralInsurance),
  LifeInsurance: React.lazy(PUBLIC_ROUTE_IMPORTERS.LifeInsurance),
  HealthInsurance: React.lazy(PUBLIC_ROUTE_IMPORTERS.HealthInsurance),
  RohiniCashlessEmpanelment: React.lazy(PUBLIC_ROUTE_IMPORTERS.RohiniCashlessEmpanelment),
  MutualFunds: React.lazy(PUBLIC_ROUTE_IMPORTERS.MutualFunds),
  Equity: React.lazy(PUBLIC_ROUTE_IMPORTERS.Equity),
  OtherSolutions: React.lazy(PUBLIC_ROUTE_IMPORTERS.OtherSolutions),
  Insights: React.lazy(PUBLIC_ROUTE_IMPORTERS.Insights),
  InsightArticle: React.lazy(PUBLIC_ROUTE_IMPORTERS.InsightArticle),
  EnquiryThankYou: React.lazy(PUBLIC_ROUTE_IMPORTERS.EnquiryThankYou),
  LegalPage: React.lazy(PUBLIC_ROUTE_IMPORTERS.LegalPage),
  NotFound: React.lazy(PUBLIC_ROUTE_IMPORTERS.NotFound),
};

export const AppRoutesLazy: React.FC = () => {
  useEffect(() => {
    scheduleCoreRoutePrefetch();
  }, []);

  return <RouteTable pages={LAZY_PAGES} />;
};
