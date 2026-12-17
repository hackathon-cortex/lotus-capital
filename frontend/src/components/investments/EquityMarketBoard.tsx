import React from 'react';


interface EquityMarketBoardProps {
  onActionClick?: (targetId: string, chipId?: string) => void;
}

export const EquityMarketBoard: React.FC<EquityMarketBoardProps> = ({ onActionClick }) => {
  const handleClick = (e: React.MouseEvent, targetId: string, chipId?: string) => {
    e.preventDefault();
    if (onActionClick) {
      onActionClick(targetId, chipId);
    } else {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      className="equity-market-board"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '540px',
        margin: '0 auto',
        backgroundColor: 'rgba(10, 37, 64, 0.84)',
        borderRadius: '32px',
        border: '1px solid rgba(143, 163, 200, 0.22)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45), 0 0 40px rgba(79, 95, 176, 0.18)',
        padding: '1.75rem',
        color: '#FFFFFF',
        overflow: 'hidden',
        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease',
      }}
    >
      {/* Background radial indigo glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-15%',
          right: '-10%',
          width: '280px',
          height: '280px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79, 95, 176, 0.3) 0%, rgba(18, 61, 103, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Top Header Row with Exchange Chips & Count-Up Stat */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          {/* Exchange Chips with Drift */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              className="equity-drift-chip equity-drift-1"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.3rem 0.75rem',
                borderRadius: '9999px',
                backgroundColor: 'rgba(79, 95, 176, 0.25)',
                border: '1px solid rgba(143, 163, 200, 0.35)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#D7D9DC',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#8FA3C8',
                }}
              />
              NSE
            </span>

            <span
              className="equity-drift-chip equity-drift-2"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.3rem 0.75rem',
                borderRadius: '9999px',
                backgroundColor: 'rgba(18, 61, 103, 0.35)',
                border: '1px solid rgba(143, 163, 200, 0.3)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#D7D9DC',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#8FA3C8',
                }}
              />
              BSE
            </span>
          </div>

          {/* Non-Numeric Card: Open a demat account with Religare Authorised Person note */}
          <div
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              gap: '0.2rem',
              padding: '0.4rem 0.85rem',
              backgroundColor: 'rgba(255, 255, 255, 0.07)',
              borderRadius: '12px',
              border: '1px solid rgba(215, 217, 220, 0.2)',
              maxWidth: '220px',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-heading, Poppins, sans-serif)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#FFFFFF',
                lineHeight: 1.2,
              }}
            >
              Open a demat account
            </span>
            <span
              style={{
                fontSize: '0.7rem',
                color: '#8FA3C8',
                lineHeight: 1.2,
              }}
            >
              Religare Broking Limited Authorised Person
            </span>
          </div>
        </div>

        {/* Regulated Secondary Market Architecture (No Candlestick or Decorative Chart Backgrounds) */}
        <div
          style={{
            position: 'relative',
            backgroundColor: 'rgba(5, 19, 41, 0.65)',
            borderRadius: '20px',
            border: '1px solid rgba(79, 95, 176, 0.25)',
            padding: '1.25rem 1rem',
            marginBottom: '1.25rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.85rem',
              fontSize: '0.7rem',
              color: '#8FA3C8',
            }}
          >
            <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Secondary Market Execution Architecture
            </span>
            <span
              style={{
                color: '#D7D9DC',
                fontSize: '0.65rem',
                opacity: 0.8,
              }}
            >
              Religare Broking Limited AP
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ fontSize: '0.7rem', color: '#8FA3C8', textTransform: 'uppercase' }}>Step 1</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF', marginTop: '4px' }}>Order Placement</div>
              <div style={{ fontSize: '0.75rem', color: '#D7D9DC', marginTop: '2px' }}>Direct terminal or app routing</div>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ fontSize: '0.7rem', color: '#8FA3C8', textTransform: 'uppercase' }}>Step 2</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF', marginTop: '4px' }}>Exchange Matching</div>
              <div style={{ fontSize: '0.75rem', color: '#D7D9DC', marginTop: '2px' }}>NSE / BSE order matching</div>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ fontSize: '0.7rem', color: '#8FA3C8', textTransform: 'uppercase' }}>Step 3</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF', marginTop: '4px' }}>Depository Credit</div>
              <div style={{ fontSize: '0.75rem', color: '#D7D9DC', marginTop: '2px' }}>CDSL / NSDL direct delivery</div>
            </div>
          </div>
        </div>

        {/* Three Compact Action Cards with Micro-Animations */}
        <div
          className="board-actions-grid-3"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.65rem',
          }}
        >
          {/* Card 1: Open a demat account */}
          <a
            href="#enquiry"
            onClick={(e) => handleClick(e, 'enquiry', 'demat-account')}
            className="equity-action-card group"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '0.85rem 0.75rem',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              border: '1px solid rgba(143, 163, 200, 0.2)',
              textDecoration: 'none',
              color: '#FFFFFF',
              transition: 'all 0.25s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div
                className="action-icon-flip"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(79, 95, 176, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D7D9DC',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#8FA3C8' }}>→</span>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.25 }}>
                Open a Demat Account
              </div>
              <div style={{ fontSize: '0.66rem', color: '#8FA3C8', marginTop: '0.2rem' }}>
                Initiate KYC onboarding
              </div>
            </div>
          </a>

          {/* Card 2: Trade through broking partner */}
          <a
            href="#services"
            onClick={(e) => handleClick(e, 'services')}
            className="equity-action-card group"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '0.85rem 0.75rem',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              border: '1px solid rgba(143, 163, 200, 0.2)',
              textDecoration: 'none',
              color: '#FFFFFF',
              transition: 'all 0.25s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div
                className="action-icon-pulse"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(18, 61, 103, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D7D9DC',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#8FA3C8' }}>→</span>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.25 }}>
                Trade via Broking Partner
              </div>
              <div style={{ fontSize: '0.66rem', color: '#8FA3C8', marginTop: '0.2rem' }}>
                NSE & BSE secondary access
              </div>
            </div>
          </a>

          {/* Card 3: Apply for IPOs */}
          <a
            href="#journey"
            onClick={(e) => handleClick(e, 'journey')}
            className="equity-action-card group"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '0.85rem 0.75rem',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              border: '1px solid rgba(143, 163, 200, 0.2)',
              textDecoration: 'none',
              color: '#FFFFFF',
              transition: 'all 0.25s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div
                className="action-icon-slide"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(79, 95, 176, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D7D9DC',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
                  <path d="M13 5v2" />
                  <path d="M13 17v2" />
                  <path d="M13 11v2" />
                </svg>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#8FA3C8' }}>→</span>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.25 }}>
                Apply for IPOs
              </div>
              <div style={{ fontSize: '0.66rem', color: '#8FA3C8', marginTop: '0.2rem' }}>
                Primary public offerings
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

