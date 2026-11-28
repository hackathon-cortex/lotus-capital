import { describe, it, expect } from 'vitest';
import {
  StatisticUpdatePayloadSchema,
  StatisticCreatePayloadSchema,
  PartnerCreatePayloadSchema,
  PartnerUpdatePayloadSchema,
  ContentCreatePayloadSchema,
  UserCreatePayloadSchema,
  ApiClientError,
} from '../src/api/types';

describe('Strict CMS Validation & Data-Type Safety Suite', () => {
  describe('1. Statistics CMS Validation', () => {
    it('accepts valid string values for statistics (standard, formatted, and numeric-looking strings)', () => {
      const validCases = ['50', '2,500+', '1,200+', '₹50 Cr+', '98.4%', '10+'];
      validCases.forEach((val) => {
        const res = StatisticUpdatePayloadSchema.safeParse({ value: val });
        expect(res.success).toBe(true);
        if (res.success) {
          expect(res.data.value).toBe(val);
        }
      });
    });

    it('rejects numbers for statistic value (no silent conversion to string)', () => {
      const res = StatisticUpdatePayloadSchema.safeParse({ value: 50 });
      expect(res.success).toBe(false);
    });

    it('rejects booleans for statistic value', () => {
      const res = StatisticUpdatePayloadSchema.safeParse({ value: true });
      expect(res.success).toBe(false);
    });

    it('accepts valid ISO date format YYYY-MM-DD', () => {
      const res = StatisticUpdatePayloadSchema.safeParse({
        value: '50',
        as_of_date: '2026-03-31',
        source_note: 'Audited AUM aggregation report',
        approval_status: 'approved',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.as_of_date).toBe('2026-03-31');
      }
    });

    it('rejects invalid date format', () => {
      const res = StatisticUpdatePayloadSchema.safeParse({
        value: '50',
        as_of_date: '31/03/2026', // Not ISO YYYY-MM-DD
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0].message).toContain('YYYY-MM-DD');
      }
    });
  });

  describe('2. Partner CMS Validation', () => {
    it('accepts valid partner payload', () => {
      const payload = {
        id: 'care-health',
        displayName: 'Care Health Insurance',
        category: 'insurer',
        relationshipLabel: 'Authorised Provider',
        confirmed: true,
        permissionToDisplay: true,
        order: 1,
        status: 'published',
      };
      const res = PartnerCreatePayloadSchema.safeParse(payload);
      expect(res.success).toBe(true);
    });

    it('rejects string for order integer', () => {
      const payload = {
        id: 'care-health',
        displayName: 'Care Health Insurance',
        category: 'insurer',
        relationshipLabel: 'Authorised Provider',
        order: '1',
      };
      const res = PartnerCreatePayloadSchema.safeParse(payload);
      expect(res.success).toBe(false);
    });

    it('rejects decimal float for order integer', () => {
      const payload = {
        id: 'care-health',
        displayName: 'Care Health Insurance',
        category: 'insurer',
        relationshipLabel: 'Authorised Provider',
        order: 1.5,
      };
      const res = PartnerCreatePayloadSchema.safeParse(payload);
      expect(res.success).toBe(false);
    });

    it('rejects numeric representations for boolean flags', () => {
      const res1 = PartnerCreatePayloadSchema.safeParse({
        id: 'p1',
        displayName: 'Partner',
        category: 'insurer',
        relationshipLabel: 'Label',
        confirmed: 1,
      });
      expect(res1.success).toBe(false);

      const res2 = PartnerCreatePayloadSchema.safeParse({
        id: 'p1',
        displayName: 'Partner',
        category: 'insurer',
        relationshipLabel: 'Label',
        confirmed: 'true',
      });
      expect(res2.success).toBe(false);
    });
  });

  describe('3. Content & Users CMS Validation', () => {
    it('accepts permitted CMS content types', () => {
      const types = ['page', 'service', 'faq', 'insight', 'team', 'testimonial', 'achievement'] as const;
      types.forEach((ctype) => {
        const res = ContentCreatePayloadSchema.safeParse({
          content_type: ctype,
          slug: `test-${ctype}`,
          title: `Title ${ctype}`,
          content_json: { test: true },
        });
        expect(res.success).toBe(true);
      });
    });

    it('rejects unknown content types', () => {
      const res = ContentCreatePayloadSchema.safeParse({
        content_type: 'unknown_cms_type',
        slug: 'slug',
        title: 'Title',
        content_json: {},
      });
      expect(res.success).toBe(false);
    });

    it('validates user creation: rejects passwords under 12 characters', () => {
      const res = UserCreatePayloadSchema.safeParse({
        full_name: 'Super Admin',
        email: 'admin@lotuscapital.in',
        password: 'short',
        role: 'admin',
      });
      expect(res.success).toBe(false);
    });

    it('validates user creation: rejects invalid emails', () => {
      const res = UserCreatePayloadSchema.safeParse({
        full_name: 'Super Admin',
        email: 'not-an-email',
        password: 'ValidPassword123!',
        role: 'admin',
      });
      expect(res.success).toBe(false);
    });
  });

  describe('4. ApiClientError Validation & Field Error Extraction', () => {
    it('creates ApiClientError with code VALIDATION_ERROR for 422', () => {
      const err = new ApiClientError('Input validation failed.', {
        status: 422,
        fieldErrors: { value: 'Input should be a valid string' },
      });
      expect(err.status).toBe(422);
      expect(err.code).toBe('VALIDATION_ERROR');
      expect(err.fieldErrors?.value).toBe('Input should be a valid string');
    });
  });
});
