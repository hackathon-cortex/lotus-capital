import React, { useState, useEffect, useMemo } from 'react';
import partnersSnapshot from '@content/data/partners.json';

export interface PartnerItem {
  id: string;
  displayName: string;
  name?: string;
  category: 'insurer' | 'broking' | 'developer' | 'lender' | 'hospital-client' | string;
  relationshipLabel: string;
  confirmed: boolean;
  permissionToDisplay: boolean;
  logo?: string | null;
  needsNameConfirmation?: boolean;
  order?: number;
  publishedAt?: string | null;
  status?: string;
}

export interface AssociateStripProps {
  category?: 'insurer' | 'broking' | 'developer' | 'lender' | 'hospital-client' | string;
  partners?: PartnerItem[];
  title?: string;
  subtitle?: string;
  smallPrint?: string;
  theme?: 'light' | 'dark';
}

function CategoryIcon({ category }: { category: string }) {
  switch (category) {
    case 'developer':
      return (
        <svg
          className="associate-strip__card-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
          <path d="M9 9v.01" />
          <path d="M9 12v.01" />
          <path d="M9 15v.01" />
          <path d="M9 18v.01" />
        </svg>
      );
    case 'lender':
      return (
        <svg
          className="associate-strip__card-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 21h18" />
          <path d="M3 10h18" />
          <path d="M5 10v11" />
          <path d="M19 10v11" />
          <path d="M9 10v11" />
          <path d="M15 10v11" />
          <path d="M12 2L2 7h20L12 2z" />
        </svg>
      );
    case 'hospital-client':
      return (
        <svg
          className="associate-strip__card-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'insurer':
      return (
        <svg
          className="associate-strip__card-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'broking':
    default:
      return (
        <svg
          className="associate-strip__card-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </svg>
      );
  }
}

export const AssociateStrip: React.FC<AssociateStripProps> = ({
  category,
  partners: propPartners,
  title,
  subtitle,
  smallPrint,
  theme = 'light',
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filter public items: confirmed AND permissionToDisplay only
  const activePartners: PartnerItem[] = useMemo(() => {
    const source: PartnerItem[] = propPartners || (partnersSnapshot as PartnerItem[]);
    return source.filter(
      (p) =>
        p.confirmed &&
        p.permissionToDisplay &&
        (!category || p.category === category)
    );
  }, [category, propPartners]);

  if (!activePartners || activePartners.length === 0) {
    return null;
  }

  // Determine row structure:
  // On desktop (lg+) when >6 items: 2 rows in opposite directions.
  // Otherwise: 1 row.
  const hasTwoRows = isDesktop && activePartners.length > 6;

  let row1Items: PartnerItem[] = [];
  let row2Items: PartnerItem[] = [];

  if (hasTwoRows) {
    const half = Math.ceil(activePartners.length / 2);
    row1Items = activePartners.slice(0, half);
    row2Items = activePartners.slice(half);
  } else {
    row1Items = activePartners;
  }

  // To guarantee seamless marquee loop, duplicate items to reach at least 8 items per track
  const duplicateForLoop = (items: PartnerItem[]) => {
    let result = [...items];
    while (result.length < 8) {
      result = [...result, ...items];
    }
    return result;
  };

  const track1Base = duplicateForLoop(row1Items);
  const track2Base = hasTwoRows ? duplicateForLoop(row2Items) : [];

  // Speed: 40px/s. Card width = 260px desktop, 220px mobile + 20px gap.
  const cardWidth = isDesktop ? 280 : 240;
  const track1Duration = (track1Base.length * cardWidth) / 40;
  const track2Duration = hasTwoRows ? (track2Base.length * cardWidth) / 40 : 25;

  return (
    <section
      className={`associate-strip ${theme === 'dark' ? 'associate-strip--dark' : ''}`}
      aria-label={title || 'Business Associates'}
    >
      {(title || subtitle) && (
        <div className="associate-strip__header container">
          {title && <h3 className="associate-strip__title">{title}</h3>}
          {subtitle && <p className="associate-strip__subtitle">{subtitle}</p>}
        </div>
      )}

      <div
        className="associate-strip__marquee-wrapper"
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div className="associate-strip__rows-container">
          {/* Row 1: Moves Left */}
          <ul
            className={`associate-strip__marquee-track associate-strip__marquee-track--left ${
              isPaused ? 'is-paused' : ''
            }`}
            style={{ animationDuration: `${track1Duration}s` }}
          >
            {track1Base.map((p, index) => (
              <li
                key={`row1-${p.id}-${index}`}
                className="associate-strip__card"
                tabIndex={0}
                aria-label={`${p.displayName}, ${p.relationshipLabel}`}
              >
                {p.logo ? (
                  <img
                    src={p.logo}
                    alt={p.displayName}
                    className="associate-strip__card-logo"
                    loading="lazy"
                  />
                ) : (
                  <>
                    <CategoryIcon category={p.category} />
                    <span className="associate-strip__card-name">{p.displayName}</span>
                  </>
                )}
                <span className="associate-strip__card-label">{p.relationshipLabel}</span>
              </li>
            ))}
            {/* Cloned set for continuous seamless loop */}
            {track1Base.map((p, index) => (
              <li
                key={`row1-clone-${p.id}-${index}`}
                className="associate-strip__card"
                aria-hidden="true"
                tabIndex={-1}
              >
                {p.logo ? (
                  <img
                    src={p.logo}
                    alt=""
                    className="associate-strip__card-logo"
                    loading="lazy"
                  />
                ) : (
                  <>
                    <CategoryIcon category={p.category} />
                    <span className="associate-strip__card-name">{p.displayName}</span>
                  </>
                )}
                <span className="associate-strip__card-label">{p.relationshipLabel}</span>
              </li>
            ))}
          </ul>

          {/* Row 2: Moves Right (Only on lg+ when >6 items) */}
          {hasTwoRows && (
            <ul
              className={`associate-strip__marquee-track associate-strip__marquee-track--right ${
                isPaused ? 'is-paused' : ''
              }`}
              style={{ animationDuration: `${track2Duration}s` }}
            >
              {track2Base.map((p, index) => (
                <li
                  key={`row2-${p.id}-${index}`}
                  className="associate-strip__card"
                  tabIndex={0}
                  aria-label={`${p.displayName}, ${p.relationshipLabel}`}
                >
                  {p.logo ? (
                    <img
                      src={p.logo}
                      alt={p.displayName}
                      className="associate-strip__card-logo"
                      loading="lazy"
                    />
                  ) : (
                    <>
                      <CategoryIcon category={p.category} />
                      <span className="associate-strip__card-name">{p.displayName}</span>
                    </>
                  )}
                  <span className="associate-strip__card-label">{p.relationshipLabel}</span>
                </li>
              ))}
              {/* Cloned set for continuous seamless loop */}
              {track2Base.map((p, index) => (
                <li
                  key={`row2-clone-${p.id}-${index}`}
                  className="associate-strip__card"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  {p.logo ? (
                    <img
                      src={p.logo}
                      alt=""
                      className="associate-strip__card-logo"
                      loading="lazy"
                    />
                  ) : (
                    <>
                      <CategoryIcon category={p.category} />
                      <span className="associate-strip__card-name">{p.displayName}</span>
                    </>
                  )}
                  <span className="associate-strip__card-label">{p.relationshipLabel}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {smallPrint && (
        <p className="associate-strip__smallprint container">{smallPrint}</p>
      )}
    </section>
  );
};
