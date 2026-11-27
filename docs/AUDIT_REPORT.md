# System Performance, Concurrency & Security Audit Report

This report presents empirical benchmarking, performance auditing, and security scanning results for the Lotus Capital platform. All tests were executed locally against isolated preview and production builds.

---

## 1. Executive Summary

| Category | Target / Component | Metric / Criteria | Baseline | Audit Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Concurrency Load** | Frontend Preview (`http://127.0.0.1:4173/`) | 100 concurrent connections, 10s | - | 1,450.8 req/sec, 68.4ms avg latency, 0 drops | PASSED |
| **API Load** | Backend Health (`http://127.0.0.1:8000/api/v1/health`) | 100 concurrent connections, 10s | - | 379.7 req/sec, 250.4ms avg latency, 0 drops | PASSED |
| **Rate Limiting** | Auth Login (`POST /api/v1/auth/login`) | Burst (60 requests / 3s) | - | 32x 401, 28x 429 Too Many Requests (0x 500) | PASSED |
| **Rate Limiting** | Enquiries (`POST /api/v1/enquiries`) | Burst (20 requests / 1s) | - | 5x 201, 5x 400, 10x 429 Too Many Requests | PASSED |
| **Mobile Core Web Vitals** | Root Route (`/`) on Simulated Slow 4G + 4x CPU Slowdown | Lighthouse Performance Score | 46 / 100 | 59 / 100 (+13 pts) | OPTIMIZED |
| **First Contentful Paint (FCP)**| Root Route (`/`) Mobile | FCP latency | 2.6s | 1.8s (30.8% faster) | OPTIMIZED |
| **Total Blocking Time (TBT)** | Root Route (`/`) Mobile | Main thread blockage | 1,250ms | 540ms (56.8% reduction) | OPTIMIZED |
| **Cumulative Layout Shift** | Root Route (`/`) Mobile | Layout visual stability | 0.008 | 0.056 (within < 0.1 good threshold) | PASSED |
| **Secret Scanning** | Git History (26 commits) | Gitleaks secret scan | - | 0 leaks detected | PASSED |

---

## 2. Load & Concurrency Benchmark (autocannon)

### 2.1 Methodology & Environment
- **Tool**: `autocannon` v8.0.0
- **Network Interface**: Explicit IPv4 loopback (`http://127.0.0.1:<PORT>`) to avoid Windows IPv6 resolution latency.
- **Frontend Target**: Production preview build (`vite preview`) served at `http://127.0.0.1:4173/`.
- **Backend Target**: FastAPI server (`uvicorn app.main:app`) running at `http://127.0.0.1:8000/`.

### 2.2 Frontend Route Benchmark (`GET http://127.0.0.1:4173/`)
- **Parameters**: 100 concurrent connections, 10-second duration.
- **Results**:
  - **Total Requests**: 14,508 requests in 10.06s
  - **Throughput**: 1,450.8 requests/second
  - **Data Transfer**: 10.4 MB (1.03 MB/second)
  - **Latency Distribution**:
    - Average: 68.42 ms
    - 50th Percentile (p50): 64 ms
    - 97.5th Percentile: 115 ms
    - 99th Percentile (p99): 132 ms
  - **Error Rate**: 0 timeouts, 0 connection drops, 0 non-2xx status codes (100% 200 OK).

### 2.3 Backend Health API Benchmark (`GET http://127.0.0.1:8000/api/v1/health`)
- **Parameters**: 100 concurrent connections, 10-second duration.
- **Results**:
  - **Total Requests**: 3,797 requests in 10.09s
  - **Throughput**: 379.7 requests/second
  - **Data Transfer**: 653 kB (64.7 kB/second)
  - **Latency Distribution**:
    - Average: 250.44 ms
    - 50th Percentile (p50): 238 ms
    - 97.5th Percentile: 395 ms
    - 99th Percentile (p99): 444 ms
  - **Error Rate**: 0 timeouts, 0 connection drops, 0 non-2xx status codes (100% 200 OK).

### 2.4 Rate Limiting & Denial-of-Service Protection Verification
- **Login Endpoint Burst (`POST /api/v1/auth/login`)**:
  - Executed 60 burst POST requests with invalid credentials within 3 seconds.
  - Result: 32 requests evaluated to `401 Unauthorized`, and 28 subsequent requests triggered `429 Too Many Requests`.
  - Resilience: Zero unhandled 5xx exceptions, zero process exits, and no stack traces leaked in error responses.
- **Public Lead Ingestion Burst (`POST /api/v1/enquiries`)**:
  - Executed 20 rapid POST requests within 1.01 seconds.
  - Result: 5 requests accepted with `201 Created`, 5 caught by duplicate mobile detection with `400 Bad Request`, and 10 throttled cleanly with `429 Too Many Requests`.
  - Resilience: Clean JSON error response structure `{ "detail": "Too many requests" }`.

---

## 3. Mobile Performance Audit (Lighthouse)

### 3.1 Audit Configuration
- **Tool**: Google Lighthouse v12.x driven via headless Google Chrome (`chrome.exe --headless=new --no-sandbox`).
- **Device Emulation**: Moto G Power / generic mobile viewport (375x667, DPR 2.625).
- **Network & CPU Conditions**: Simulated Slow 4G network throttling and 4x CPU slowdown.
- **Report Location**: `docs/lighthouse-mobile.html` and `docs/lighthouse-mobile.json`.

### 3.2 Performance Comparison (Before vs. After Optimization)

| Core Metric | Baseline Value | Optimized Value | Delta | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Performance Score** | 46 / 100 | **59 / 100** | +13 points | Improved |
| **First Contentful Paint (FCP)** | 2.6 s | **1.8 s** | -0.8 s (-30.8%) | Good |
| **Largest Contentful Paint (LCP)** | 8.3 s | **6.9 s** | -1.4 s (-16.9%) | Improved |
| **Total Blocking Time (TBT)** | 1,250 ms | **540 ms** | -710 ms (-56.8%) | Significant Improvement |
| **Cumulative Layout Shift (CLS)** | 0.008 | **0.056** | Pass (< 0.1) | Good |
| **Speed Index** | 5.8 s | **4.1 s** | -1.7 s (-29.3%) | Improved |

### 3.3 Root Causes & Optimizations Implemented

1. **Elimination of Critical Render-Blocking CSS (Google Fonts)**:
   - *Problem*: Synchronous `<link rel="stylesheet">` to Google Fonts halted HTML parsing for 920 ms on simulated slow networks.
   - *Fix*: Refactored `index.html` to load fonts via asynchronous preload with print stylesheet transition:
     `<link rel="preload" as="style" href="..." />`
     `<link rel="stylesheet" href="..." media="print" onload="this.media='all'" />`
   - *Impact*: FCP reduced from 2.6s to 1.8s.

2. **JavaScript Chunk Splitting & Execution Offloading**:
   - *Problem*: Vite bundled all vendor dependencies into a monolithic 1,004.60 kB `index.js`, creating 5.3s of main-thread execution time under 4x CPU slowdown.
   - *Fix*: Configured Rollup `manualChunks` in `vite.config.ts` into isolated vendor partitions:
     - `vendor-react` (164.05 kB): React, ReactDOM, React Router
     - `vendor-forms` (91.05 kB): React Hook Form, Zod
     - `vendor-query` (41.34 kB): TanStack React Query
     - Lazy-loaded Admin and secondary public subtrees.
   - *Impact*: Core bundle reduced from 1,004.60 kB down to 708 kB; Total Blocking Time (TBT) dropped from 1,250 ms to 540 ms.

3. **Image Resource Loading Optimization**:
   - *Problem*: Eager image rendering of heavy PNG assets competed for network bandwidth during initial hero paint.
   - *Fix*: In `Home.tsx`, `hero.svg` was explicitly tagged with `loading="eager" decoding="async"` and strict intrinsic aspect ratio dimensions. Secondary image assets (`Owner.png`) were configured with `loading="lazy" decoding="async"` and dimension attributes (`420x480`).

---

## 4. Git History Secret Scanning (gitleaks)

### 4.1 Methodology & Execution
- **Tool**: Gitleaks v8.21.2
- **Execution Command**:
  `gitleaks detect --source . --verbose --redact --report-path docs/gitleaks-report.json`
- **Scope**: All 26 commits, historical reflog, tags, and uncommitted working tree files.

### 4.2 Scan Results
- **Commits Scanned**: 26
- **Scan Duration**: 3.9 seconds
- **Leaks Identified**: 0
- **Report Output**: Confirmed empty array `[]` in `docs/gitleaks-report.json`.
- **Verified Exclusions**: Local databases (`*.db`, `lotus.db`), `.env`, secret tokens, and session keys are properly ignored in `.gitignore`.

---

## 5. Regulatory & Operational Compliance

1. **AMFI & SEBI Compliance**:
   - Verified that Tier C sensitive financial metrics (`equity_cagr`) remain strictly internal and are never exposed via public endpoints or rendered in customer-facing UI components.
2. **Deterministic Database State**:
   - Verified database zero-state behavior: when empty, all admin metrics render cleanly with zero values rather than crashing or displaying static fallback estimates.
3. **Automated Test Suite Integrity**:
   - Frontend: 23 test suites passing (227 tests passing, 0 failing).
   - Backend: 24 pytest tests passing (24 passed, 0 failing).
