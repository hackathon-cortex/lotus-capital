import React from 'react';
import registrations from '@content/data/registrations.json';

export const RERAStatus: React.FC = () => {
  const reraReg = registrations.find((r: any) => r.id === 'rera_gujarat');
  const isVerified = reraReg && reraReg.verified === true;

  return (
    <div
      className="rera-status-card"
      style={{
        backgroundColor: 'var(--silver-100, #f8f9fa)',
        border: '1.5px solid var(--silver-300, #d7d9dc)',
        borderRadius: '16px',
        padding: '1.5rem',
        marginTop: '1.5rem',
        marginBottom: '2rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: isVerified ? 'rgba(30, 126, 52, 0.1)' : 'rgba(18, 61, 103, 0.08)',
            border: isVerified ? '1px solid rgba(30, 126, 52, 0.3)' : '1px solid rgba(18, 61, 103, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: 'var(--navy-900, #123D67)',
          }}
          aria-hidden="true"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
            <h4
              style={{
                fontFamily: 'Cinzel, Georgia, serif',
                fontSize: '1.05rem',
                fontWeight: 700,
                color: 'var(--navy-900, #123D67)',
                margin: 0,
              }}
            >
              Gujarat RERA Status
            </h4>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                padding: '0.2rem 0.65rem',
                borderRadius: '6px',
                backgroundColor: isVerified ? '#e6f4ea' : '#fff3cd',
                color: isVerified ? '#137333' : '#856404',
                border: isVerified ? '1px solid #ceead6' : '1px solid #ffeeba',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {isVerified ? 'Registered' : 'Registration under process'}
            </span>
          </div>

          <p
            style={{
              fontSize: '0.92rem',
              lineHeight: 1.6,
              color: 'var(--slate-700, #4a5568)',
              margin: '0 0 0.75rem 0',
            }}
          >
            {isVerified
              ? `Gujarat RERA registration number: ${reraReg.number}`
              : 'Gujarat RERA: registration under process. Lotus Capital acts as a facilitator and does not represent unapproved projects.'}
          </p>

          <p
            style={{
              fontSize: '0.86rem',
              lineHeight: 1.55,
              color: 'var(--slate-600, #5a6a80)',
              margin: '0 0 0.75rem 0',
              fontStyle: 'italic',
            }}
          >
            Always verify a project&apos;s RERA registration number on the official Gujarat RERA website before you decide.
          </p>

          <a
            href="https://gujrera.gujarat.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--crimson-600, #a01720)',
              textDecoration: 'none',
            }}
          >
            <span>Visit Gujarat RERA Portal (gujrera.gujarat.gov.in)</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};
