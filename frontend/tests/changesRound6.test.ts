import { describe, it, expect } from 'vitest';
import partnersData from '@content/data/partners.json';
import statsData from '@content/data/statistics.json';
import loansData from '@content/data/loans.json';
import { ALL_SERVICES_CONFIG } from '../src/components/enquiry/EnquiryForm';
import { SHOW_REAL_ESTATE } from '../src/config/features';

describe('Round 6 Architectural, Content, and Regulatory Compliance Verification', () => {
  describe('Change 1: Demat 800+ Retirement & Stat Strip Reflow', () => {
    it('verifies demat_accounts is retired and withheld in statistics.json', () => {
      const dematStat = (statsData as any[]).find((s) => s.id === 'demat_accounts');
      expect(dematStat).toBeDefined();
      expect(dematStat.retired).toBe(true);
      expect(dematStat.approvalStatus).toBe('withheld');
      expect(dematStat.pages).toEqual([]);
    });

    it('verifies demat_accounts is not present in active statistics register for public pages', () => {
      const activeStats = (statsData as any[]).filter((s) => !s.retired && s.approvalStatus === 'approved');
      const dematActive = activeStats.find((s) => s.id === 'demat_accounts');
      expect(dematActive).toBeUndefined();
    });
  });

  describe('Change 2 & Shared Model: Partners Data & Category Extension', () => {
    it('verifies company associates only (insurers, broking, developers, lenders) and no hospitals', () => {
      const categories = new Set((partnersData as any[]).map((p) => p.category));
      expect(categories.has('insurer')).toBe(true);
      expect(categories.has('broking')).toBe(true);
      expect(categories.has('developer')).toBe(true);
      expect(categories.has('lender')).toBe(true);
      expect(categories.has('hospital-client')).toBe(false);

      const hospitals = (partnersData as any[]).filter((p) => p.category === 'hospital-client');
      expect(hospitals.length).toBe(0);
    });

    it('verifies developers are present and permissioned', () => {
      const developers = (partnersData as any[]).filter((p) => p.category === 'developer');
      expect(developers.length).toBe(9);
      const names = developers.map((d) => d.displayName);
      expect(names).toContain('Goyal');
      expect(names).toContain('Safal');
      expect(names).toContain('Shivalik');
      expect(names).toContain('Gift City');
      expect(names).toContain('Adani');
      expect(names).toContain('Godrej Properties');
      expect(names).toContain('Arvind Smart Space');
      expect(names).toContain('Samanvay');
      expect(names).toContain('Nyalkaran');
    });

    it('verifies associate lenders are present and permissioned', () => {
      const lenders = (partnersData as any[]).filter((p) => p.category === 'lender');
      expect(lenders.length).toBe(5);
      const names = lenders.map((l) => l.displayName);
      expect(names).toContain('Andromeda');
      expect(names).toContain('HDFC Bank');
      expect(names).toContain('Axis Bank');
      expect(names).toContain('SBI');
      expect(names).toContain('Prime Co Op Bank');
    });


  });

  describe('Change 3: Real Estate, Feature Flag & RERA', () => {
    it('verifies SHOW_REAL_ESTATE is active', () => {
      expect(SHOW_REAL_ESTATE).toBe(true);
    });

    it('verifies EnquiryForm includes real estate in other-solutions', () => {
      const otherSolutionsDetails = ALL_SERVICES_CONFIG['other-solutions'].details;
      const realEstate = otherSolutionsDetails.find((d) => d.id === 'real-estate');
      expect(realEstate).toBeDefined();
    });
  });

  describe('Change 4: Loans Data & Enquiry Options', () => {
    it('verifies loans.json exists with 4 core loan types all defaulted to offered: false', () => {
      expect(loansData.length).toBe(4);
      const ids = loansData.map((l: any) => l.id);
      expect(ids).toContain('home-loan');
      expect(ids).toContain('lap');
      expect(ids).toContain('business-loan');
      expect(ids).toContain('personal-loan');
      loansData.forEach((l: any) => {
        expect(l.offered).toBe(false);
      });
    });

    it('verifies EnquiryForm includes loans and sub-loan chips', () => {
      const details = ALL_SERVICES_CONFIG['other-solutions'].details.map((d) => d.id);
      expect(details).toContain('loans');
      expect(details).toContain('home-loan');
      expect(details).toContain('lap');
      expect(details).toContain('business-loan');
      expect(details).toContain('personal-loan');
    });
  });

  describe('Change 5: Removal of Travel Insurance, Small/Micro & Gold/Silver Finance', () => {
    it('verifies EnquiryForm does NOT include small-micro-finance and gold-silver-finance', () => {
      const details = ALL_SERVICES_CONFIG['other-solutions'].details.map((d) => d.id);
      expect(details).not.toContain('small-micro-finance');
      expect(details).not.toContain('gold-silver-finance');
    });
  });

  describe('Change 6: Exclusive Placement of Associate Developers and Lenders on Home', () => {
    it('confirms developers and lenders are present in partners.json for Home display', () => {
      const developers = (partnersData as any[]).filter((p) => p.category === 'developer' && p.confirmed && p.permissionToDisplay);
      const lenders = (partnersData as any[]).filter((p) => p.category === 'lender' && p.confirmed && p.permissionToDisplay);
      expect(developers.length).toBe(9);
      expect(lenders.length).toBe(5);
    });

    it('confirms institutional partners marquee has only partners with logo SVGs', () => {
      const logoPartners = (partnersData as any[]).filter(
        (p) =>
          ['insurer', 'broking'].includes(p.category) &&
          (p.status === 'confirmed' || p.confirmed) &&
          p.permissionToDisplay !== false &&
          p.logo !== null
      );
      expect(logoPartners.length).toBe(8);
      logoPartners.forEach((p) => {
        expect(p.logo).toMatch(/\.svg$/);
        expect(['insurer', 'broking']).toContain(p.category);
      });
    });

    it('verifies every partner logo file exists in public/images/partners with valid size', async () => {
      const fs = await import('fs');
      const path = await import('path');
      const logoPartners = (partnersData as any[]).filter(
        (p) => ['insurer', 'broking'].includes(p.category) && p.logo !== null
      );
      logoPartners.forEach((p) => {
        const filePath = path.resolve(__dirname, '../public', p.logo.replace(/^\//, ''));
        expect(fs.existsSync(filePath)).toBe(true);
        const stats = fs.statSync(filePath);
        expect(stats.size).toBeGreaterThan(100);
      });
    });
  });
});
