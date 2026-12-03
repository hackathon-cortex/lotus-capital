import React from 'react';
import { RouteTable, RoutePageComponents } from './RouteTable';

import { Home } from '../pages/public/Home';
import { AboutUs } from '../pages/public/AboutUs';
import { Services } from '../pages/public/Services';
import { GeneralInsurance } from '../pages/public/GeneralInsurance';
import { LifeInsurance } from '../pages/public/LifeInsurance';
import { HealthInsurance } from '../pages/public/HealthInsurance';
import { RohiniCashlessEmpanelment } from '../pages/public/RohiniCashlessEmpanelment';
import { MutualFunds } from '../pages/public/MutualFunds';
import { Equity } from '../pages/public/Equity';
import { OtherSolutions } from '../pages/public/OtherSolutions';
import { Insights } from '../pages/public/Insights';
import { InsightArticle } from '../pages/public/InsightArticle';
import { EnquiryThankYou } from '../pages/public/EnquiryThankYou';
import { LegalPage } from '../pages/public/LegalPage';
import { NotFound } from '../pages/public/NotFound';

// Legacy insight slug redirects (canonical mappings enforced in RouteTable.tsx):
// /insights/mutual-funds-direct-vs-regular -> /insights/mutual-funds-direct-vs-regular-plan
// /insights/what-nav-means -> /insights/what-is-nav
// /insights/how-sips-work -> /insights/sips-how-they-work
// /insights/choosing-health-insurance -> /insights/questions-before-choosing-health-insurance
// /insights/policy-exclusions-waiting-periods -> /insights/how-to-review-policy-exclusions-and-waiting-periods

const SYNC_PAGES: RoutePageComponents = {
  Home,
  AboutUs,
  Services,
  GeneralInsurance,
  LifeInsurance,
  HealthInsurance,
  RohiniCashlessEmpanelment,
  MutualFunds,
  Equity,
  OtherSolutions,
  Insights,
  InsightArticle,
  EnquiryThankYou,
  LegalPage,
  NotFound,
};

export const AppRoutes: React.FC = () => <RouteTable pages={SYNC_PAGES} />;
