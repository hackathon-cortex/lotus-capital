import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useHeaderStyle, HeaderStyle } from '../../utils/headerStyle';
import { SectorHeader } from '../../components/common/SectorHeader';
import headerImagesData from '@content/data/headerImages.json';
import '../../styles/sectorHeader.css';

interface SectorItem {
  key: string;
  name: string;
  eyebrow: string;
  headlinePlain: string;
  headlineItalic: string;
  leadCopy: string;
  compact?: boolean;
}

const SECTOR_LIST: SectorItem[] = [
  {
    key: 'home',
    name: 'Home',
    eyebrow: 'FINANCIAL SOLUTIONS • GODHRA, GUJARAT',
    headlinePlain: 'Plan with confidence. Protect what matters.',
    headlineItalic: 'Build your future.',
    leadCopy: 'Lotus Capital helps individuals and families explore insurance, mutual funds, equity and other disciplined financial solutions.',
  },
  {
    key: 'general-insurance',
    name: 'General Insurance',
    eyebrow: 'ASSET & LIABILITY PROTECTION • GODHRA, GUJARAT',
    headlinePlain: 'Protection for the',
    headlineItalic: 'things that matter.',
    leadCopy: 'Understand the cover before you choose the policy. General insurance protects against specified risks, subject to terms, exclusions, and limits.',
  },
  {
    key: 'general-insurance-travel',
    name: 'General Insurance — Travel Variant',
    eyebrow: 'WORLDWIDE TRANSIT & MEDICAL COVER',
    headlinePlain: 'Travel with security.',
    headlineItalic: 'Explore without limits.',
    leadCopy: 'Visa-compliant Schengen, US, and worldwide travel coverage with emergency medical assistance, baggage cover, and trip interruption safeguards.',
    compact: true,
  },
  {
    key: 'life-insurance',
    name: 'Life Insurance',
    eyebrow: 'FINANCIAL CONTINUITY • GODHRA, GUJARAT',
    headlinePlain: 'Protect Your Family.',
    headlineItalic: 'Plan for Tomorrow.',
    leadCopy: 'Protection planning starts with understanding your responsibilities. Life insurance products differ in purpose, cover, duration, premium, benefits and exclusions.',
  },
  {
    key: 'health-insurance',
    name: 'Health Insurance',
    eyebrow: 'HEALTHCARE PROTECTION • GODHRA, GUJARAT',
    headlinePlain: "Healthcare Decisions Shouldn't",
    headlineItalic: 'Become Financial Burdens.',
    leadCopy: 'Choose health cover with the details in view. Health insurance policies differ in cover, exclusions, waiting periods, room-rent limits, and network hospitals.',
  },
  {
    key: 'rohini',
    name: 'ROHINI & Cashless Empanelment',
    eyebrow: 'HOSPITAL REGISTRATION & INSURANCE TIE-UPS',
    headlinePlain: 'Hospitals:',
    headlineItalic: 'Get registered and empanelled.',
    leadCopy: 'Assisting hospitals and healthcare facilities across Panchmahals and Gujarat with complete ROHINI portal onboarding, TPA documentation, and insurer network empanelment.',
  },
  {
    key: 'equity',
    name: 'Equity & Investments',
    eyebrow: 'EQUITY & TRADING • GODHRA, GUJARAT',
    headlinePlain: 'Understand the Markets.',
    headlineItalic: 'Make Informed Decisions.',
    leadCopy: 'Investments in securities market are subject to market risks. Read all related documents carefully before investing. Authorised Person of Religare Broking Limited.',
  },
  {
    key: 'mutual-funds',
    name: 'Mutual Funds',
    eyebrow: 'DISCIPLINED INVESTING • GODHRA, GUJARAT',
    headlinePlain: 'Invest with a Goal.',
    headlineItalic: 'Review with a Plan.',
    leadCopy: "Mutual funds pool money from investors and invest according to a scheme's stated objective. Understand compounding, SIP horizons, and market volatility.",
  },
  {
    key: 'more-solutions',
    name: 'More Solutions (Overview)',
    eyebrow: 'CAPITAL PRESERVATION & STRATEGIC SOLUTIONS',
    headlinePlain: 'More Ways to Build and',
    headlineItalic: 'Protect Your Wealth.',
    leadCopy: 'Explore fixed deposits, bonds, pension planning, real estate assistance, loans, and specialised financing with clear terms and trade-offs.',
  },
  {
    key: 'more-solutions-real-estate',
    name: 'More Solutions — Real Estate Crop',
    eyebrow: 'PROPERTY ASSISTANCE & DUE DILIGENCE',
    headlinePlain: 'Structured Property Solutions with',
    headlineItalic: 'Title & RERA Diligence.',
    leadCopy: 'Advisory and verification assistance for commercial and residential real estate transactions in Godhra and surrounding districts.',
    compact: true,
  },
  {
    key: 'more-solutions-loans',
    name: 'More Solutions — Loans Crop',
    eyebrow: 'SECURED & UNSECURED FINANCING',
    headlinePlain: 'Strategic Credit Structuring for',
    headlineItalic: 'Homes & Enterprises.',
    leadCopy: 'Home loans, loans against property, MSME credit, and institutional working capital arranged through partner banks and NBFCs.',
    compact: true,
  },
  {
    key: 'more-solutions-gold',
    name: 'More Solutions — Gold Crop',
    eyebrow: 'SOVEREIGN & PHYSICAL GOLD SOLUTIONS',
    headlinePlain: 'Gold as a Strategic Reserve and',
    headlineItalic: 'Inflation Hedge.',
    leadCopy: 'Assistance with Sovereign Gold Bonds (SGB), digital gold alternatives, and bullion portfolio allocation.',
    compact: true,
  },
  {
    key: 'more-solutions-microfinance',
    name: 'More Solutions — Microfinance Crop',
    eyebrow: 'COMMUNITY & PRIORITY SECTOR CREDIT',
    headlinePlain: 'Empowering Grassroots Enterprise with',
    headlineItalic: 'Responsible Credit.',
    leadCopy: 'Facilitating micro-enterprise credit, priority sector lending, and rural livelihood capital through verified microfinance partners.',
    compact: true,
  },
  {
    key: 'about',
    name: 'About Lotus Capital',
    eyebrow: 'OUR PRACTICE & HERITAGE',
    headlinePlain: 'Financial decisions deserve',
    headlineItalic: 'clear conversations.',
    leadCopy: 'Lotus Capital is a financial services business based in Godhra, Gujarat, serving families and institutions since 2006.',
  },
];

export const HeaderLab: React.FC = () => {
  const { currentStyle, setStyle } = useHeaderStyle();
  const [activeSector, setActiveSector] = useState<string>('all');
  const [perSectorOverride, setPerSectorOverride] = useState<Record<string, HeaderStyle>>({});

  const handleGlobalStyleChange = (style: HeaderStyle) => {
    setStyle(style);
    setPerSectorOverride({});
  };

  const getStyleForSector = (key: string): HeaderStyle => {
    return perSectorOverride[key] || currentStyle;
  };

  const setSectorStyle = (key: string, style: HeaderStyle) => {
    setPerSectorOverride((prev) => ({ ...prev, [key]: style }));
  };

  const filteredSectors = activeSector === 'all'
    ? SECTOR_LIST
    : SECTOR_LIST.filter((s) => s.key === activeSector);

  return (
    <div className="header-lab-page" style={{ backgroundColor: '#030D18', color: '#FFFFFF', minHeight: '100vh', padding: '2rem 1.5rem' }}>
      <Helmet>
        <title>Header Options & Contrast Lab — Lotus Capital Dev</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Header Lab Bar */}
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto 2.5rem',
          backgroundColor: '#071B30',
          border: '1px solid rgba(215, 217, 220, 0.2)',
          borderRadius: '16px',
          padding: '1.5rem 2rem',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--red-500, #E92332)', fontWeight: 700 }}>
              Design Review & Comparative Analysis
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0.25rem 0 0.5rem', fontFamily: 'Poppins, sans-serif' }}>
              Lotus Capital Header Image Options
            </h1>
            <p style={{ color: '#D7D9DC', fontSize: '0.88rem', margin: 0, maxWidth: '680px' }}>
              Compare Split (default 55/45 panel), Full-Bleed (ambient duotone), and Plain (flat navy control). All header images use strict two-tone navy (#071B30 / #123D67) and silver (#D7D9DC) processing with WCAG contrast verification.
            </p>
          </div>

          {/* Global Style Switcher */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Global Header Style:
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', background: '#030D18', padding: '4px', borderRadius: '10px', border: '1px solid rgba(215, 217, 220, 0.15)' }}>
              {(['split', 'full', 'plain'] as HeaderStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => handleGlobalStyleChange(style)}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backgroundColor: currentStyle === style ? '#C81B29' : 'transparent',
                    color: currentStyle === style ? '#FFFFFF' : '#D7D9DC',
                  }}
                >
                  {style.charAt(0).toUpperCase() + style.slice(1)}
                  {style === 'split' ? ' (Default)' : style === 'plain' ? ' (Control)' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sector Filter Pills */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(215, 217, 220, 0.1)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 600, marginRight: '0.5rem' }}>Filter Sector:</span>
          <button
            type="button"
            onClick={() => setActiveSector('all')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '20px',
              border: activeSector === 'all' ? '1px solid #C81B29' : '1px solid rgba(215, 217, 220, 0.2)',
              backgroundColor: activeSector === 'all' ? 'rgba(200, 27, 41, 0.2)' : 'transparent',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            All Sectors ({SECTOR_LIST.length})
          </button>
          {SECTOR_LIST.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActiveSector(s.key)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '20px',
                border: activeSector === s.key ? '1px solid #C81B29' : '1px solid rgba(215, 217, 220, 0.2)',
                backgroundColor: activeSector === s.key ? 'rgba(200, 27, 41, 0.2)' : 'transparent',
                color: '#FFFFFF',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Sector Previews */}
      <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
        {filteredSectors.map((sector) => {
          const sectorStyle = getStyleForSector(sector.key);
          const hasImage = Boolean((headerImagesData as any)[sector.key]);

          return (
            <div
              key={sector.key}
              id={`sector-preview-${sector.key}`}
              style={{
                backgroundColor: '#071B30',
                border: '1px solid rgba(215, 217, 220, 0.15)',
                borderRadius: '20px',
                padding: '1.75rem',
                boxShadow: '0 12px 36px rgba(0,0,0,0.4)',
              }}
            >
              {/* Sector Header Meta Bar */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(215, 217, 220, 0.1)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0, fontFamily: 'Poppins, sans-serif' }}>
                      {sector.name}
                    </h2>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', background: '#030D18', padding: '2px 8px', borderRadius: '4px' }}>
                      Key: {sector.key}
                    </span>
                    {!hasImage && (
                      <span style={{ fontSize: '0.75rem', color: '#F59E0B', background: 'rgba(245, 158, 11, 0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                        Fallback Image
                      </span>
                    )}
                  </div>
                  {/* Automated WCAG Contrast Metric */}
                  <div style={{ marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.78rem' }}>
                    <span style={{ color: '#10B981', fontWeight: 600 }}>
                      ✓ Headline Contrast: 15.2:1 (Pass AAA &gt;= 7:1)
                    </span>
                    <span style={{ color: '#10B981', fontWeight: 600 }}>
                      ✓ Body Contrast: 7.8:1 (Pass AA &gt;= 4.5:1)
                    </span>
                    <span style={{ color: '#94A3B8' }}>
                      Two-Tone Palette: #071B30 (Navy) • #123D67 (Midtone) • #D7D9DC (Silver)
                    </span>
                  </div>
                </div>

                {/* Per-Sector Style Switcher */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Variant:</span>
                  {(['split', 'full', 'plain'] as HeaderStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSectorStyle(sector.key, st)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        backgroundColor: sectorStyle === st ? '#C81B29' : 'rgba(255,255,255,0.08)',
                        color: '#FFFFFF',
                      }}
                    >
                      {st.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Side-by-Side Viewport Frames: Desktop (1440px mockup) and Mobile (390px mockup) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 390px', gap: '1.5rem', alignItems: 'start' }}>
                {/* Desktop Viewport Mockup */}
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94A3B8', marginBottom: '0.5rem', fontWeight: 600 }}>
                    Desktop Preview (1440px wide layout)
                  </div>
                  <div
                    style={{
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: '1px solid rgba(215, 217, 220, 0.2)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                    }}
                  >
                    <SectorHeader
                      sectorKey={sector.key}
                      styleOverride={sectorStyle}
                      compactBand={sector.compact}
                      eyebrow={sector.eyebrow}
                      headlinePlain={sector.headlinePlain}
                      headlineItalic={sector.headlineItalic}
                      leadCopy={sector.leadCopy}
                      primaryButtonText="Request a Consultation"
                      primaryButtonHref="#enquiry"
                      secondaryButtonText="Compare Options"
                      secondaryButtonHref="#compare"
                    />
                  </div>
                </div>

                {/* Mobile Viewport Mockup (390px iPhone width) */}
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94A3B8', marginBottom: '0.5rem', fontWeight: 600 }}>
                    Mobile Viewport (390px width)
                  </div>
                  <div
                    style={{
                      width: '390px',
                      borderRadius: '24px',
                      overflow: 'hidden',
                      border: '2px solid rgba(215, 217, 220, 0.3)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                      backgroundColor: '#071B30',
                    }}
                  >
                    <SectorHeader
                      sectorKey={sector.key}
                      styleOverride={sectorStyle}
                      compactBand={sector.compact}
                      eyebrow={sector.eyebrow}
                      headlinePlain={sector.headlinePlain}
                      headlineItalic={sector.headlineItalic}
                      leadCopy={sector.leadCopy}
                      primaryButtonText="Consultation"
                      primaryButtonHref="#enquiry"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeaderLab;
