import React, { Suspense } from 'react';
import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { RequireAuth } from '../guards/RequireAuth';
import { RequireRole } from '../guards/RequireRole';
import { TrailingSlashRedirect } from './redirects';

// Dev routes (HeaderLab lazy; DataRegisterPage lightweight)
import { DataRegisterPage } from '../pages/dev/DataRegisterPage';
const HeaderLab = React.lazy(() => import('../pages/dev/HeaderLab'));

// Lazy-loaded Admin Layout & Auth Pages
const AdminLayout = React.lazy(() =>
  import('../layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLogin = React.lazy(() =>
  import('../pages/admin/AdminAuthPages').then((m) => ({ default: m.AdminLogin }))
);
const AdminSignUp = React.lazy(() =>
  import('../pages/admin/AdminAuthPages').then((m) => ({ default: m.AdminSignUp }))
);
const AdminForgotPassword = React.lazy(() =>
  import('../pages/admin/AdminAuthPages').then((m) => ({ default: m.AdminForgotPassword }))
);
const AdminResetPassword = React.lazy(() =>
  import('../pages/admin/AdminAuthPages').then((m) => ({ default: m.AdminResetPassword }))
);

// Lazy-loaded Admin Screens
const AdminDashboard = React.lazy(() =>
  import('../pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminLeads = React.lazy(() =>
  import('../pages/admin/AdminLeads').then((m) => ({ default: m.AdminLeads }))
);
const AdminFollowups = React.lazy(() =>
  import('../pages/admin/AdminFollowups').then((m) => ({ default: m.AdminFollowups }))
);
const AdminReports = React.lazy(() =>
  import('../pages/admin/AdminReports').then((m) => ({ default: m.AdminReports }))
);
const AdminContentPages = React.lazy(() =>
  import('../pages/admin/AdminContentPages').then((m) => ({ default: m.AdminContentPages }))
);
const AdminPageEditor = React.lazy(() =>
  import('../pages/admin/AdminPageEditor').then((m) => ({ default: m.AdminPageEditor }))
);
const AdminFaqs = React.lazy(() =>
  import('../pages/admin/AdminFaqs').then((m) => ({ default: m.AdminFaqs }))
);
const AdminTeam = React.lazy(() =>
  import('../pages/admin/AdminTeam').then((m) => ({ default: m.AdminTeam }))
);
const AdminPartnersAwards = React.lazy(() =>
  import('../pages/admin/AdminPartnersAwards').then((m) => ({ default: m.AdminPartnersAwards }))
);
const AdminTestimonials = React.lazy(() =>
  import('../pages/admin/AdminTestimonials').then((m) => ({ default: m.AdminTestimonials }))
);
const AdminContactSettings = React.lazy(() =>
  import('../pages/admin/AdminContactSettings').then((m) => ({ default: m.AdminContactSettings }))
);
const AdminInsights = React.lazy(() =>
  import('../pages/admin/AdminInsights').then((m) => ({ default: m.AdminInsights }))
);
const AdminInsightEditor = React.lazy(() =>
  import('../pages/admin/AdminInsightEditor').then((m) => ({ default: m.AdminInsightEditor }))
);
const AdminStatistics = React.lazy(() =>
  import('../pages/admin/AdminStatistics').then((m) => ({ default: m.AdminStatistics }))
);
const AdminMedia = React.lazy(() =>
  import('../pages/admin/AdminMedia').then((m) => ({ default: m.AdminMedia }))
);
const AdminUsers = React.lazy(() =>
  import('../pages/admin/AdminUsers').then((m) => ({ default: m.AdminUsers }))
);
const AdminAuditLogs = React.lazy(() =>
  import('../pages/admin/AdminAuditLogs').then((m) => ({ default: m.AdminAuditLogs }))
);
const AdminAccount = React.lazy(() =>
  import('../pages/admin/AdminAccount').then((m) => ({ default: m.AdminAccount }))
);

export interface RoutePageComponents {
  Home: React.ComponentType;
  AboutUs: React.ComponentType;
  Services: React.ComponentType;
  GeneralInsurance: React.ComponentType;
  LifeInsurance: React.ComponentType;
  HealthInsurance: React.ComponentType;
  RohiniCashlessEmpanelment: React.ComponentType;
  MutualFunds: React.ComponentType;
  Equity: React.ComponentType;
  OtherSolutions: React.ComponentType;
  Insights: React.ComponentType;
  InsightArticle: React.ComponentType;
  EnquiryThankYou: React.ComponentType;
  LegalPage: React.ComponentType;
  NotFound: React.ComponentType;
}

const ContactRedirect: React.FC = () => {
  const [searchParams] = useSearchParams();
  const nextParams = new URLSearchParams(searchParams);
  nextParams.set('contact', 'open');
  return <Navigate to={`/?${nextParams.toString()}`} replace />;
};

const PublicLoader: React.FC = () => (
  <div style={{ minHeight: '100vh', backgroundColor: '#071B30' }} aria-hidden="true" />
);

const AdminLoader: React.FC = () => (
  <div
    data-testid="admin-chunk-loader"
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#071B30',
      color: '#FFFFFF',
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
      <div
        style={{
          width: '32px',
          height: '32px',
          border: '3px solid rgba(255, 255, 255, 0.15)',
          borderTopColor: '#D9232D',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <span
        style={{
          fontSize: '11px',
          letterSpacing: '0.12em',
          color: '#8A949D',
          textTransform: 'uppercase',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        Loading Administration...
      </span>
    </div>
  </div>
);

export const RouteTable: React.FC<{ pages: RoutePageComponents }> = ({ pages }) => {
  const {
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
  } = pages;

  return (
    <TrailingSlashRedirect>
      <Routes>
        {/* 1. Legacy URL Redirects */}
        <Route path="/about" element={<Navigate to="/about-us" replace />} />
        <Route path="/contact" element={<ContactRedirect />} />
        <Route path="/mutual-funds" element={<Navigate to="/investments/mutual-funds" replace />} />
        <Route path="/equity" element={<Navigate to="/investments/equity" replace />} />
        <Route path="/general-insurance" element={<Navigate to="/services/general-insurance" replace />} />
        <Route path="/life-insurance" element={<Navigate to="/services/life-insurance" replace />} />
        <Route path="/health-insurance" element={<Navigate to="/services/health-insurance" replace />} />
        <Route path="/rohini" element={<Navigate to="/services/rohini-cashless-empanelment" replace />} />
        <Route path="/rohini-cashless-empanelment" element={<Navigate to="/services/rohini-cashless-empanelment" replace />} />
        <Route path="/investments" element={<Navigate to="/services" replace />} />
        <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
        <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />

        {/* Insights legacy slug redirects */}
        <Route path="/insights/mutual-funds-direct-vs-regular" element={<Navigate to="/insights/mutual-funds-direct-vs-regular-plan" replace />} />
        <Route path="/insights/what-nav-means" element={<Navigate to="/insights/what-is-nav" replace />} />
        <Route path="/insights/how-sips-work" element={<Navigate to="/insights/sips-how-they-work" replace />} />
        <Route path="/insights/choosing-health-insurance" element={<Navigate to="/insights/questions-before-choosing-health-insurance" replace />} />
        <Route path="/insights/policy-exclusions-waiting-periods" element={<Navigate to="/insights/how-to-review-policy-exclusions-and-waiting-periods" replace />} />

        {/* 2. Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Suspense fallback={<PublicLoader />}><Home /></Suspense>} />
          <Route path="/about-us" element={<Suspense fallback={<PublicLoader />}><AboutUs /></Suspense>} />
          <Route path="/services" element={<Suspense fallback={<PublicLoader />}><Services /></Suspense>} />
          <Route path="/services/general-insurance" element={<Suspense fallback={<PublicLoader />}><GeneralInsurance /></Suspense>} />
          <Route path="/services/life-insurance" element={<Suspense fallback={<PublicLoader />}><LifeInsurance /></Suspense>} />
          <Route path="/services/health-insurance" element={<Suspense fallback={<PublicLoader />}><HealthInsurance /></Suspense>} />
          <Route path="/services/rohini-cashless-empanelment" element={<Suspense fallback={<PublicLoader />}><RohiniCashlessEmpanelment /></Suspense>} />
          <Route path="/investments/mutual-funds" element={<Suspense fallback={<PublicLoader />}><MutualFunds /></Suspense>} />
          <Route path="/investments/equity" element={<Suspense fallback={<PublicLoader />}><Equity /></Suspense>} />
          <Route path="/investments/other-solutions" element={<Suspense fallback={<PublicLoader />}><OtherSolutions /></Suspense>} />
          <Route path="/insights" element={<Suspense fallback={<PublicLoader />}><Insights /></Suspense>} />
          <Route path="/insights/:slug" element={<Suspense fallback={<PublicLoader />}><InsightArticle /></Suspense>} />
          <Route path="/contact-us" element={<ContactRedirect />} />
          <Route path="/enquiry/thank-you" element={<Suspense fallback={<PublicLoader />}><EnquiryThankYou /></Suspense>} />
          <Route path="/privacy-policy" element={<Suspense fallback={<PublicLoader />}><LegalPage /></Suspense>} />
          <Route path="/terms-and-conditions" element={<Suspense fallback={<PublicLoader />}><LegalPage /></Suspense>} />
          <Route path="/disclosures" element={<Suspense fallback={<PublicLoader />}><LegalPage /></Suspense>} />
          <Route path="/complaints" element={<Suspense fallback={<PublicLoader />}><LegalPage /></Suspense>} />

          {(import.meta.env.DEV || (typeof window !== 'undefined' && window.sessionStorage?.getItem('lotus_header_preview_allowed') === 'true')) && (
            <>
              <Route path="/dev/data-register" element={<Suspense fallback={null}><DataRegisterPage /></Suspense>} />
              <Route path="/dev/header-lab" element={<Suspense fallback={null}><HeaderLab /></Suspense>} />
            </>
          )}

          <Route path="*" element={<Suspense fallback={<PublicLoader />}><NotFound /></Suspense>} />
        </Route>

        {/* 3. Admin Auth Routes */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/login" element={<Suspense fallback={<AdminLoader />}><AdminLogin defaultTab="login" /></Suspense>} />
        <Route path="/admin/signup" element={<Suspense fallback={<AdminLoader />}><AdminSignUp /></Suspense>} />
        <Route path="/admin/register" element={<Suspense fallback={<AdminLoader />}><AdminSignUp /></Suspense>} />
        <Route path="/admin/forgot-password" element={<Suspense fallback={<AdminLoader />}><AdminForgotPassword /></Suspense>} />
        <Route path="/admin/reset-password/:token" element={<Suspense fallback={<AdminLoader />}><AdminResetPassword /></Suspense>} />

        {/* 4. Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <Suspense fallback={<AdminLoader />}>
                <AdminLayout />
              </Suspense>
            </RequireAuth>
          }
        >
          <Route path="dashboard" element={<Suspense fallback={<AdminLoader />}><AdminDashboard /></Suspense>} />
          <Route path="leads" element={<Suspense fallback={<AdminLoader />}><AdminLeads /></Suspense>} />
          <Route path="enquiries" element={<Navigate to="/admin/leads" replace />} />
          <Route path="leads/:id" element={<Suspense fallback={<AdminLoader />}><AdminLeads /></Suspense>} />
          <Route path="followups" element={<Suspense fallback={<AdminLoader />}><AdminFollowups /></Suspense>} />
          <Route path="reports" element={<Suspense fallback={<AdminLoader />}><AdminReports /></Suspense>} />
          <Route path="content" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminContentPages /></Suspense></RequireRole>} />
          <Route path="content/:pageKey" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminPageEditor /></Suspense></RequireRole>} />
          <Route path="faqs" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminFaqs /></Suspense></RequireRole>} />
          <Route path="team" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminTeam /></Suspense></RequireRole>} />
          <Route path="partners" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminPartnersAwards /></Suspense></RequireRole>} />
          <Route path="testimonials" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminTestimonials /></Suspense></RequireRole>} />
          <Route path="contact-settings" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminContactSettings /></Suspense></RequireRole>} />
          <Route path="insights" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminInsights /></Suspense></RequireRole>} />
          <Route path="insights/:id" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminInsightEditor /></Suspense></RequireRole>} />
          <Route path="statistics" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminStatistics /></Suspense></RequireRole>} />
          <Route path="media" element={<Suspense fallback={<AdminLoader />}><AdminMedia /></Suspense>} />
          <Route path="users" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminUsers /></Suspense></RequireRole>} />
          <Route path="users/:userId" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminUsers /></Suspense></RequireRole>} />
          <Route path="audit-logs" element={<RequireRole role="admin"><Suspense fallback={<AdminLoader />}><AdminAuditLogs /></Suspense></RequireRole>} />
          <Route path="account" element={<Suspense fallback={<AdminLoader />}><AdminAccount /></Suspense>} />
          <Route
            path="*"
            element={
              <div className="card" style={{ padding: '2rem', backgroundColor: '#0A2540', color: '#fff' }}>
                <h3>Admin Page Not Found</h3>
                <p>The requested administrative screen does not exist.</p>
              </div>
            }
          />
        </Route>
      </Routes>
    </TrailingSlashRedirect>
  );
};
