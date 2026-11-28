import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getApiUrl } from '../src/api/client';

describe('Centralized API URL Builder (getApiUrl) Suite', () => {
  const PROD_BASE = 'https://lotus-capital-backend-production-159912da.up.railway.app';
  const originalEnv = import.meta.env.VITE_API_BASE_URL;

  afterEach(() => {
    import.meta.env.VITE_API_BASE_URL = originalEnv;
  });

  describe('1. Production URL Construction without Trailing Slashes', () => {
    beforeEach(() => {
      import.meta.env.VITE_API_BASE_URL = PROD_BASE;
    });

    it('generates correct login URL for /auth/login', () => {
      const url = getApiUrl('/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('//api');
    });

    it('generates correct login URL when endpoint lacks leading slash', () => {
      const url = getApiUrl('auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
    });

    it('generates correct health check URL for /health', () => {
      const url = getApiUrl('/health');
      expect(url).toBe(`${PROD_BASE}/api/v1/health`);
    });

    it('prevents duplicate /api/v1 when endpoint already starts with /api/v1', () => {
      const url = getApiUrl('/api/v1/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('/api/v1/api/v1');
    });

    it('preserves query strings and search parameters', () => {
      const url = getApiUrl('/admin/enquiries?status=new&page=1&limit=20');
      expect(url).toBe(`${PROD_BASE}/api/v1/admin/enquiries?status=new&page=1&limit=20`);
    });

    it('collapses multiple accidental leading slashes in endpoint', () => {
      const url = getApiUrl('///auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('//api');
      expect(url).not.toContain('//auth');
    });
  });

  describe('2. Resilience to Trailing Slashes in VITE_API_BASE_URL', () => {
    it('handles base URL with single trailing slash without producing double slashes', () => {
      import.meta.env.VITE_API_BASE_URL = `${PROD_BASE}/`;
      const url = getApiUrl('/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('//api');
    });

    it('handles base URL with multiple trailing slashes', () => {
      import.meta.env.VITE_API_BASE_URL = `${PROD_BASE}///`;
      const url = getApiUrl('/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('//api');
    });

    it('handles base URL configured with redundant /api/v1 prefix', () => {
      import.meta.env.VITE_API_BASE_URL = `${PROD_BASE}/api/v1`;
      const url = getApiUrl('/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('/api/v1/api/v1');
    });

    it('handles base URL configured with redundant /api/v1/ with trailing slash', () => {
      import.meta.env.VITE_API_BASE_URL = `${PROD_BASE}/api/v1/`;
      const url = getApiUrl('/auth/login');
      expect(url).toBe(`${PROD_BASE}/api/v1/auth/login`);
      expect(url).not.toContain('/api/v1/api/v1');
      expect(url).not.toContain('//api');
    });
  });

  describe('3. Development Environment Behavior (Relative URLs for Vite Proxy)', () => {
    beforeEach(() => {
      import.meta.env.VITE_API_BASE_URL = '';
    });

    it('generates relative path /api/v1/auth/login when base URL is empty', () => {
      const url = getApiUrl('/auth/login');
      expect(url).toBe('/api/v1/auth/login');
    });

    it('generates relative path /api/v1/health when base URL is empty', () => {
      const url = getApiUrl('/health');
      expect(url).toBe('/api/v1/health');
    });

    it('preserves query parameters in development', () => {
      const url = getApiUrl('/admin/dashboard?period=30d');
      expect(url).toBe('/api/v1/admin/dashboard?period=30d');
    });
  });

  describe('4. Absolute URL Passthrough', () => {
    it('returns absolute https URL directly', () => {
      const external = 'https://external-service.com/api/v1/test';
      expect(getApiUrl(external)).toBe(external);
    });

    it('returns empty string when given empty input', () => {
      expect(getApiUrl('')).toBe('');
    });
  });
});
