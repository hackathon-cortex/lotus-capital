import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import seoData from '@content/data/seo.json';
import { useStatistics } from '../../hooks/useStatistics';
import { ServiceHero } from '../../components/insurance/ServiceHero';
import { OtherSolutionsOptionsBoard } from '../../components/solutions/OtherSolutionsOptionsBoard';
import { FaqAccordion } from '../../components/insurance/FaqAccordion';
import { EnquiryPanel, ServiceDetailOption } from '../../components/enquiry/EnquiryPanel';
import { ScrollProgressBar } from '../../components/common/ScrollProgressBar';
import { RERAStatus } from '../../components/solutions/RERAStatus';
import { SHOW_REAL_ESTATE } from '../../config/features';

const OTHER_SOLUTIONS_OPTIONS: ServiceDetailOption[] = [
  { id: 'corporate-fd', label: 'Corporate fixed deposits' },
  { id: 'bonds', label: 'Bonds & debentures' },
  { id: 'nps', label: 'NPS / pension' },
  { id: 'real-estate', label: 'Real estate assistance' },
  { id: 'loans', label: 'Loans' },
  { id: 'home-loan', label: 'Home loan' },
  { id: 'lap', label: 'Loan against property' },
  { id: 'business-loan', label: 'Business loan' },
  { id: 'personal-loan', label: 'Personal loan' },
  { id: 'mlds', label: 'Market-linked debentures' },
];

interface CategoryTab {
  id: string;
  label: string;
}

const CATEGORY_TABS: CategoryTab[] = [
  { id: 'fixed-income', label: 'Fixed Income' },
  { id: 'bonds', label: 'Bonds & Debt' },
  { id: 'nps', label: 'NPS / Pension' },
  ...(SHOW_REAL_ESTATE ? [{ id: 'real-estate', label: 'Real Estate' }] : []),
  { id: 'loans', label: 'Loans' },
];

export const OtherSolutions: React.FC = () => {
  const seo = seoData['/investments/other-solutions'];
  const { stats } = useStatistics(['fd_aum']);
  const [searchParams] = useSearchParams();
  const sectionQuery = searchParams.get('section');

  const [activeTab, setActiveTab] = useState<string>('fixed-income');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['corporate-fd']);

  // Smooth scroll handler for URL section param
  useEffect(() => {
    if (sectionQuery) {
      const scrollTarget = () => {
        const el = document.getElementById(sectionQuery);
        if (el) {
          window.scrollTo({
            top: Math.max(0, el.offsetTop - 90),
            behavior: 'instant' as ScrollBehavior,
          });
          setActiveTab(sectionQuery);
        }
      };
      scrollTarget();
      const t1 = setTimeout(scrollTarget, 80);
      const t2 = setTimeout(scrollTarget, 250);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [sectionQuery]);

  // Observer to update activeTab on scroll
  useEffect(() => {
    const sectionIds = CATEGORY_TABS.map((t) => t.id);
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollY) {
          setActiveTab(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSolutionSelect = (serviceDetail: string) => {
    setSelectedCategories((prev) =>
      prev.includes(serviceDetail) ? prev : [...prev, serviceDetail]
    );
    const enquiryEl = document.getElementById('enquiry');
    if (enquiryEl) {
      enquiryEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleActionScroll = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      const topPos = el.offsetTop - 80;
      window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
    }
  };

  const handleExploreFixedIncome = () => {
    setSelectedCategories((prev) =>
      prev.includes('corporate-fd') ? prev : ['corporate-fd', ...prev]
    );
    handleActionScroll('enquiry');
  };

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
      </Helmet>

      {/* Thin Red Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Page Content Layout */}
      <div className="other-solutions-page-wrapper" style={{ overflowX: 'hidden' }}>
        {/* 1. Page Hero with Options Board */}
        <div id="hero">
          <ServiceHero
            sectorKey="more-solutions"
            breadcrumb={[
              { label: 'Home', path: '/' },
              { label: 'Services', path: '/services' },
              { label: 'More Solutions' },
            ]}
            eyebrow="CAPITAL PRESERVATION & STRATEGIC SOLUTIONS • GODHRA, GUJARAT"
            headlinePlain="More Ways to Build and"
            headlineItalic="Protect Your Wealth."
            leadCopy="Explore these options with their terms and trade-offs in view. Fixed deposits, bonds, pension planning, real estate assistance, loans, and specialised financing have distinct credit parameters, liquidity rules, and regulatory frameworks."
            primaryButtonText="Explore Solutions"
            primaryButtonHref="#fixed-income"
            secondaryButtonText="Talk to our team"
            secondaryButtonHref="#enquiry"
            backgroundGradient="radial-gradient(ellipse at 85% 25%, rgba(18, 61, 103, 0.45) 0%, rgba(10, 37, 64, 0) 70%), linear-gradient(135deg, #051329 0%, #0a2540 50%, #123D67 100%)"
            customRightBoard={
              <OtherSolutionsOptionsBoard
                onActionClick={handleActionScroll}
                fdAumDisplayText={stats[0]?.displayText}
              />
            }
            onEnquiryClick={handleExploreFixedIncome}
          />
        </div>

        {/* 2. STICKY CATEGORY NAV / ANCHOR BAR */}
        <nav
          aria-label="Solutions Categories"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 40,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--silver-300, #d7d9dc)',
            boxShadow: '0 4px 16px rgba(10, 37, 64, 0.05)',
          }}
        >
          <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0.65rem 1rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                scrollbarWidth: 'none',
              }}
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleActionScroll(tab.id)}
                    style={{
                      padding: '0.45rem 1rem',
                      borderRadius: '9999px',
                      fontSize: '0.84rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#ffffff' : 'var(--navy-900, #123D67)',
                      backgroundColor: isActive ? 'var(--navy-900, #123D67)' : 'var(--silver-100, #f8f9fa)',
                      border: isActive ? '1px solid var(--navy-900, #123D67)' : '1px solid var(--silver-300, #d7d9dc)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      flexShrink: 0,
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* ========================================================
            SECTION A: FIXED INCOME (Light tone: #ffffff)
           ======================================================== */}
        <section
          id="fixed-income"
          data-tone="light"
          className="other-solutions-section"
          style={{
            backgroundColor: '#ffffff',
            padding: '5rem 1.5rem',
            borderBottom: '1px solid var(--silver-200, #e2e8f0)',
          }}
        >
          <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--crimson-600, #a01720)',
                  textTransform: 'uppercase',
                }}
              >
                CAPITAL PRESERVATION
              </span>
              <h2
                style={{
                  fontFamily: 'Cinzel, Georgia, serif',
                  fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)',
                  color: 'var(--navy-950, #051329)',
                  marginTop: '0.4rem',
                  marginBottom: '1rem',
                }}
              >
                Corporate Fixed Deposits
              </h2>
              <p style={{ color: 'var(--slate-700, #4a5568)', fontSize: '1rem', lineHeight: 1.65 }}>
                Term deposits placed with credit-rated corporate and NBFC issuers. These instruments offer scheduled interest payouts with specified tenure and liquidity parameters.
              </p>
            </div>

            <div
              className="other-solutions-cards-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem',
              }}
            >
              <div
                style={{
                  backgroundColor: 'var(--silver-100, #f8f9fa)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Credit-Rated Issuers
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  We evaluate high-grade issuers with proven balance sheet track records and verified credit ratings from CRISIL, ICRA, and CARE.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--silver-100, #f8f9fa)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Tenure & Payout Flexibility
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  Options ranging from 12 to 60 months with cumulative compounding or monthly, quarterly, and annual payout schedules.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--silver-100, #f8f9fa)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Premature Withdrawal Terms
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  Clear understanding of lock-in periods, penalty clauses, and liquidity mechanics before committing funds.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSolutionSelect('corporate-fd')}
              className="btn btn-primary"
              style={{
                backgroundColor: 'var(--navy-900, #123D67)',
                color: '#ffffff',
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Enquire About Corporate FDs
            </button>
          </div>
        </section>

        {/* ========================================================
            SECTION B: BONDS & DEBENTURES (Silver tone: #f8f9fa)
           ======================================================== */}
        <section
          id="bonds"
          data-tone="silver"
          className="other-solutions-section"
          style={{
            backgroundColor: 'var(--silver-100, #f8f9fa)',
            padding: '5rem 1.5rem',
            borderBottom: '1px solid var(--silver-200, #e2e8f0)',
          }}
        >
          <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--crimson-600, #a01720)',
                  textTransform: 'uppercase',
                }}
              >
                DEBT CAPITAL INSTRUMENTS
              </span>
              <h2
                style={{
                  fontFamily: 'Cinzel, Georgia, serif',
                  fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)',
                  color: 'var(--navy-950, #051329)',
                  marginTop: '0.4rem',
                  marginBottom: '1rem',
                }}
              >
                Bonds, Debentures & Capital Gain Instruments
              </h2>
              <p style={{ color: 'var(--slate-700, #4a5568)', fontSize: '1rem', lineHeight: 1.65 }}>
                Fixed coupon debt securities including Government Securities (G-Secs), State Development Loans (SDLs), Section 54EC Capital Gain Bonds, and high-rated Non-Convertible Debentures (NCDs).
              </p>
            </div>

            <div
              className="other-solutions-cards-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem',
              }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Section 54EC Capital Gain Bonds
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  Assisting long-term property sellers with investments in REC, PFC, and NHAI bonds for tax exemptions under Section 54EC.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Sovereign & State Securities
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  Sovereign-backed G-Secs and SDLs offering predictable coupon structures for conservative, institution-grade allocations.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                }}
              >
                <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.5rem 0', fontSize: '1.05rem' }}>
                  Secondary Market Bonds
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  Exchange-traded debt options with market-linked yields. Subject to prevailing interest rate and liquidity conditions.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSolutionSelect('bonds')}
              className="btn btn-primary"
              style={{
                backgroundColor: 'var(--navy-900, #123D67)',
                color: '#ffffff',
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Enquire About Bonds & 54EC
            </button>
          </div>
        </section>

        {/* ========================================================
            SECTION C: NPS / PENSION (Light tone: #ffffff)
           ======================================================== */}
        <section
          id="nps"
          data-tone="light"
          className="other-solutions-section"
          style={{
            backgroundColor: '#ffffff',
            padding: '5rem 1.5rem',
            borderBottom: '1px solid var(--silver-200, #e2e8f0)',
          }}
        >
          <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--crimson-600, #a01720)',
                  textTransform: 'uppercase',
                }}
              >
                RETIREMENT ARCHITECTURE
              </span>
              <h2
                style={{
                  fontFamily: 'Cinzel, Georgia, serif',
                  fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)',
                  color: 'var(--navy-950, #051329)',
                  marginTop: '0.4rem',
                  marginBottom: '1rem',
                }}
              >
                National Pension System (NPS)
              </h2>
              <p style={{ color: 'var(--slate-700, #4a5568)', fontSize: '1rem', lineHeight: 1.65 }}>
                Voluntary, cost-effective retirement savings framework facilitated through Religare Broking Limited (PFRDA POP/POSP Reg: 4199).
              </p>
            </div>

            <div
              style={{
                backgroundColor: 'var(--silver-100, #f8f9fa)',
                borderRadius: '16px',
                padding: '2rem',
                border: '1px solid var(--silver-300, #d7d9dc)',
                marginBottom: '2rem',
              }}
            >
              <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 1rem 0', fontSize: '1.1rem' }}>
                Key NPS Considerations
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--slate-700, #4a5568)', lineHeight: 1.8 }}>
                <li>
                  <strong>Tax benefits:</strong> Additional deduction under Section 80CCD(1B) up to ₹50,000, over and above Section 80C.
                </li>
                <li>
                  <strong>Asset choice:</strong> Active choice or auto choice across Equity (E), Corporate Debt (C), and Government Securities (G).
                </li>
                <li>
                  <strong>Tier I lock-in:</strong> Long-term corpus preservation until age 60, with mandatory annuity purchase on superannuation.
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSolutionSelect('nps')}
              className="btn btn-primary"
              style={{
                backgroundColor: 'var(--navy-900, #123D67)',
                color: '#ffffff',
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Start NPS Consultation
            </button>
          </div>
        </section>

        {/* ========================================================
            SECTION D: REAL ESTATE (Gated by SHOW_REAL_ESTATE)
            (Silver tone: #f8f9fa)
           ======================================================== */}
        {SHOW_REAL_ESTATE && (
          <section
            id="real-estate"
            data-tone="silver"
            className="other-solutions-section"
            style={{
              backgroundColor: 'var(--silver-100, #f8f9fa)',
              padding: '5rem 1.5rem',
              borderBottom: '1px solid var(--silver-200, #e2e8f0)',
            }}
          >
            <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
              <div style={{ maxWidth: '720px', marginBottom: '2rem' }}>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: 'var(--crimson-600, #a01720)',
                    textTransform: 'uppercase',
                  }}
                >
                  PROPERTY ASSISTANCE
                </span>
                <h2
                  style={{
                    fontFamily: 'Cinzel, Georgia, serif',
                    fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)',
                    color: 'var(--navy-950, #051329)',
                    marginTop: '0.4rem',
                    marginBottom: '1rem',
                  }}
                >
                  Real Estate Solutions
                </h2>
                <p style={{ color: 'var(--slate-700, #4a5568)', fontSize: '1rem', lineHeight: 1.65 }}>
                  Property assistance in Vadodara and Ahmedabad. Lotus Capital works with verified regional and national developers to guide clients through commercial and residential opportunities.
                </p>
              </div>

              {/* RERA Status Component */}
              <div style={{ marginBottom: '2.5rem' }}>
                <RERAStatus />
              </div>

              {/* Real Estate Disclosure Box */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--silver-300, #d7d9dc)',
                  borderRadius: '14px',
                  padding: '1.25rem 1.5rem',
                  marginBottom: '2rem',
                }}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                  <strong>Real Estate Disclosure:</strong> Lotus Capital facilitates connections and introductory assistance for property inquiries. All real estate transactions, titles, clearances, and developer covenants are between the buyer and the respective developer. Customers are advised to carry out independent legal and technical due diligence and verify project registration on the official Gujarat RERA portal before entering into any transaction.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleSolutionSelect('real-estate')}
                className="btn btn-primary"
                style={{
                  backgroundColor: 'var(--navy-900, #123D67)',
                  color: '#ffffff',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '8px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Enquire About Real Estate
              </button>
            </div>
          </section>
        )}

        {/* ========================================================
            SECTION E: LOANS (Light tone: #ffffff)
           ======================================================== */}
        <section
          id="loans"
          data-tone="light"
          className="other-solutions-section"
          style={{
            backgroundColor: '#ffffff',
            padding: '5rem 1.5rem',
            borderBottom: '1px solid var(--silver-200, #e2e8f0)',
          }}
        >
          <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--crimson-600, #a01720)',
                  textTransform: 'uppercase',
                }}
              >
                CREDIT ASSISTANCE
              </span>
              <h2
                style={{
                  fontFamily: 'Cinzel, Georgia, serif',
                  fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)',
                  color: 'var(--navy-950, #051329)',
                  marginTop: '0.4rem',
                  marginBottom: '1rem',
                }}
              >
                Loans & Financing Assistance
              </h2>
              <p style={{ color: 'var(--slate-700, #4a5568)', fontSize: '1rem', lineHeight: 1.65 }}>
                Lotus Capital assists customers with loan enquiries by connecting them with established banking and lending institutions.
              </p>
            </div>

            {/* 4 Loan Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.25rem',
                marginBottom: '2rem',
              }}
            >
              {[
                { id: 'home-loan', name: 'Home loan', desc: 'Assistance for purchase, construction, or extension of residential homes.' },
                { id: 'lap', name: 'Loan against property', desc: 'Mortgage facilities against commercial or residential property value.' },
                { id: 'business-loan', name: 'Business loan', desc: 'Credit facilities and working capital financing for commercial operations.' },
                { id: 'personal-loan', name: 'Personal loan', desc: 'Unsecured credit assistance for immediate personal capital requirements.' },
              ].map((loan) => (
                <div
                  key={loan.id}
                  style={{
                    backgroundColor: 'var(--silver-100, #f8f9fa)',
                    borderRadius: '14px',
                    padding: '1.5rem',
                    border: '1px solid var(--silver-300, #d7d9dc)',
                  }}
                >
                  <h4 style={{ color: 'var(--navy-900, #123D67)', margin: '0 0 0.4rem 0', fontSize: '1.02rem' }}>
                    {loan.name}
                  </h4>
                  <p style={{ fontSize: '0.86rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.55, margin: '0 0 1rem 0' }}>
                    {loan.desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSolutionSelect(loan.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'var(--crimson-600, #a01720)',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Enquire for {loan.name} &rarr;
                  </button>
                </div>
              ))}
            </div>

            {/* Statutory Loan Disclosures */}
            <div
              style={{
                backgroundColor: 'var(--silver-100, #f8f9fa)',
                border: '1px solid var(--silver-300, #d7d9dc)',
                borderRadius: '14px',
                padding: '1.25rem 1.5rem',
                marginBottom: '2rem',
              }}
            >
              <p style={{ fontSize: '0.84rem', color: 'var(--slate-600, #5a6a80)', lineHeight: 1.6, margin: 0 }}>
                <strong>Statutory Lending Notice:</strong> Lotus Capital is not a bank or an NBFC and does not lend money directly. Lotus Capital acts solely as a referral facilitator assisting clients with enquiry submissions. All credit appraisals, interest rate determinations, tenures, processing fees, documentation requirements, and loan sanctions or rejections are at the absolute discretion of the respective lending institution. Approval is not guaranteed.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleSolutionSelect('loans')}
              className="btn btn-primary"
              style={{
                backgroundColor: 'var(--navy-900, #123D67)',
                color: '#ffffff',
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Enquire About Loans
            </button>
          </div>
        </section>

        {/* 3. FAQ + Notice */}
        <div style={{ position: 'relative', zIndex: 14 }}>
          <FaqAccordion
            page="other-solutions"
            title="Questions, answered."
            subtitle="Clear explanations on corporate fixed deposits, bonds, NPS rules, credit risks, and taxation."
            onEnquiryClick={() => handleActionScroll('enquiry')}
          />

          {/* Important Notice directly below accordion */}
          <div
            style={{
              backgroundColor: 'var(--silver-100, #f8f9fa)',
              padding: '0 1.5rem 3.5rem',
              marginTop: '-1.5rem',
            }}
          >
            <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
              <div
                className="solutions-important-notice"
                style={{
                  backgroundColor: 'var(--white, #ffffff)',
                  border: '1.5px solid var(--silver-300, #d7d9dc)',
                  borderRadius: '24px',
                  padding: '1.75rem 2rem',
                  boxShadow: '0 6px 20px rgba(10,37,64,0.04)',
                  display: 'flex',
                  gap: '1.25rem',
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--navy-100, #eaf1f8)',
                    color: 'var(--navy-900, #123D67)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  ⓘ
                </div>
                <div>
                  <strong
                    style={{
                      color: 'var(--navy-950, #051329)',
                      fontSize: '0.96rem',
                      display: 'block',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Important statutory notice
                  </strong>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.88rem',
                      color: 'var(--ink, #1f2933)',
                      lineHeight: 1.6,
                    }}
                  >
                    All investment and financing products involve risk. Terms, payout frequency, credit eligibility, and taxation are set by the respective issuer or lending institution and applicable rules. Read all offer and scheme documents carefully before you decide.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Enquiry Panel */}
        <section
          id="enquiry"
          style={{
            position: 'relative',
            zIndex: 15,
            backgroundColor: 'var(--silver-100, #f8f9fa)',
            paddingBottom: '5rem',
          }}
        >
          <EnquiryPanel
            defaultService="other-solutions"
            serviceDetailOptions={OTHER_SOLUTIONS_OPTIONS}
            selectedServiceDetails={selectedCategories}
            onServiceDetailChange={setSelectedCategories}
            title="Request a consultation on fixed income, real estate & other solutions"
            subtitle="Share your preferences for an objective discussion on terms, credit risks, and liquidity with our Godhra team."
            reassuranceLines={[
              'Direct consultation with our team in Godhra',
              'Objective review of terms and lock-in conditions',
              'No unsolicited cold calls or aggressive sales pressure',
            ]}
          />
        </section>
      </div>
    </>
  );
};
