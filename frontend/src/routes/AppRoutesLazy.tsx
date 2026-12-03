import React from 'react';
import { RouteTable, RoutePageComponents } from './RouteTable';

/**
 * Code-split route entry for production browser runtime (`App.tsx`).
 * Route definitions live once in `RouteTable.tsx`; each public page loads in its own chunk.
 */
const LAZY_PAGES: RoutePageComponents = {
  Home: React.lazy(() => import('../pages/public/Home').then((m) => ({ default: m.Home }))),
  AboutUs: React.lazy(() => import('../pages/public/AboutUs').then((m) => ({ default: m.AboutUs }))),
  Services: React.lazy(() => import('../pages/public/Services').then((m) => ({ default: m.Services }))),
  GeneralInsurance: React.lazy(() => import('../pages/public/GeneralInsurance').then((m) => ({ default: m.GeneralInsurance }))),
  LifeInsurance: React.lazy(() => import('../pages/public/LifeInsurance').then((m) => ({ default: m.LifeInsurance }))),
  HealthInsurance: React.lazy(() => import('../pages/public/HealthInsurance').then((m) => ({ default: m.HealthInsurance }))),
  RohiniCashlessEmpanelment: React.lazy(() => import('../pages/public/RohiniCashlessEmpanelment').then((m) => ({ default: m.RohiniCashlessEmpanelment }))),
  MutualFunds: React.lazy(() => import('../pages/public/MutualFunds').then((m) => ({ default: m.MutualFunds }))),
  Equity: React.lazy(() => import('../pages/public/Equity').then((m) => ({ default: m.Equity }))),
  OtherSolutions: React.lazy(() => import('../pages/public/OtherSolutions').then((m) => ({ default: m.OtherSolutions }))),
  Insights: React.lazy(() => import('../pages/public/Insights').then((m) => ({ default: m.Insights }))),
  InsightArticle: React.lazy(() => import('../pages/public/InsightArticle').then((m) => ({ default: m.InsightArticle }))),
  EnquiryThankYou: React.lazy(() => import('../pages/public/EnquiryThankYou').then((m) => ({ default: m.EnquiryThankYou }))),
  LegalPage: React.lazy(() => import('../pages/public/LegalPage').then((m) => ({ default: m.LegalPage }))),
  NotFound: React.lazy(() => import('../pages/public/NotFound').then((m) => ({ default: m.NotFound }))),
};

export const AppRoutesLazy: React.FC = () => <RouteTable pages={LAZY_PAGES} />;
