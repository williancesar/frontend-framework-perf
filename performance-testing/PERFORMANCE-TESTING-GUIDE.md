# Performance Testing Guide

Comprehensive performance testing infrastructure for comparing Next.js, Angular+NestJS, and SvelteKit Pokédex applications.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Test Suites](#test-suites)
5. [Running Tests](#running-tests)
6. [Understanding Results](#understanding-results)
7. [Performance Budgets](#performance-budgets)
8. [CI/CD Integration](#cicd-integration)
9. [Troubleshooting](#troubleshooting)

---

## Overview

This testing infrastructure provides comprehensive performance analysis across multiple dimensions:

- **Lighthouse CI**: Core Web Vitals, accessibility, SEO, best practices
- **Bundle Analysis**: JavaScript/CSS bundle sizes, code splitting effectiveness
- **Load Testing (k6)**: API performance, scalability, stress testing
- **Runtime Performance (Playwright)**: Scroll performance, input latency, memory usage
- **Developer Experience**: Build times, HMR speed, dev server startup
- **Performance Dashboard**: Visual comparison and reporting

### Testing Philosophy

1. **Fair Comparison**: All frameworks tested under identical conditions
2. **Real-world Scenarios**: Tests simulate actual user behavior
3. **Comprehensive Coverage**: Both synthetic and real-user metrics
4. **Reproducible**: Automated, consistent, version-controlled
5. **Actionable**: Results guide optimization decisions

---

## Prerequisites

### System Requirements

- Node.js 18+ and npm
- k6 (for load testing)
- Chrome/Chromium (for Playwright)
- 4GB+ RAM
- Linux/macOS (recommended)

### Applications Running

Before running tests, ensure all three applications are running:

```bash
# Terminal 1: Next.js (port 3000)
cd /home/willian/Repos/frontend-framework-perf/nextjs-pokedex
npm run dev

# Terminal 2: Angular Frontend (port 4200)
cd /home/willian/Repos/frontend-framework-perf/angular-pokedex/frontend
npm start

# Terminal 3: NestJS Backend (port 4000)
cd /home/willian/Repos/frontend-framework-perf/angular-pokedex/backend
npm run start:dev

# Terminal 4: SvelteKit (port 5000)
cd /home/willian/Repos/frontend-framework-perf/sveltekit-pokedex
npm run dev
```

### Install k6

```bash
# macOS
brew install k6

# Linux (Debian/Ubuntu)
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6

# Verify installation
k6 version
```

---

## Installation

```bash
cd /home/willian/Repos/frontend-framework-perf/performance-testing

# Install all dependencies
npm install

# Install Playwright browsers
npx playwright install chromium
```

---

## Test Suites

### 1. Lighthouse CI - Core Web Vitals

**Purpose**: Measure page load performance, accessibility, SEO, and best practices.

**Key Metrics**:
- First Contentful Paint (FCP): < 1.8s
- Largest Contentful Paint (LCP): < 2.5s
- Total Blocking Time (TBT): < 300ms
- Cumulative Layout Shift (CLS): < 0.1
- Speed Index: < 3.4s
- Time to Interactive (TTI): < 3.8s

**What it tests**:
- Initial page load performance
- Individual Pokemon detail pages
- Favorites page
- Search functionality
- Static asset optimization
- Image optimization
- Code splitting effectiveness

**Configuration**: `lighthouse/lighthouserc.js`

### 2. Bundle Analysis

**Purpose**: Analyze JavaScript and CSS bundle sizes for each framework.

**Key Metrics**:
- Total bundle size (MB)
- JavaScript size
- CSS size
- Largest individual files
- Code splitting effectiveness
- Tree-shaking results

**What it tests**:
- Production build output
- Bundle composition
- Asset optimization
- Dead code elimination
- Vendor chunk sizes

**Configuration**: `bundle-analysis/analyze-bundles.js`

### 3. Load Testing (k6)

**Purpose**: Measure API performance and scalability under load.

**Scenarios**:
- **Smoke Test**: 1 VU for 30s (basic functionality)
- **Load Test**: Ramp up to 100 VUs over 15 minutes
- **Stress Test**: Ramp up to 500 VUs to find breaking point
- **Spike Test**: Sudden traffic spikes (100 → 1000 → 100 VUs)
- **Soak Test**: Sustained 100 VUs for 30 minutes (memory leaks)

**Key Metrics**:
- Request duration (p50, p95, p99)
- Requests per second
- Error rate
- Throughput
- Concurrent users supported

**What it tests**:
- GET /api/pokemon (list endpoint)
- GET /api/pokemon/:id (detail endpoint)
- GET /api/pokemon/search (search endpoint)
- Concurrent requests
- Error handling
- Cache effectiveness

**Configuration**: `load-tests/config.js`

### 4. Runtime Performance (Playwright)

**Purpose**: Measure real user interaction performance in the browser.

**Test Suites**:

#### Scroll Performance
- Average FPS during scrolling
- Frame drops (< 30 FPS)
- Scroll smoothness
- Infinite scroll load time

#### Input Latency
- Search input responsiveness
- Keystroke latency (avg, p95)
- Debouncing effectiveness
- Click responsiveness

#### Memory Usage
- Initial page load memory
- Memory leak detection
- DOM complexity
- Memory retention after scrolling

**Key Metrics**:
- FPS: > 30 FPS average, > 20 FPS minimum
- Input latency: < 50ms average, < 150ms p95
- Memory growth: < 20MB over 10 navigations
- DOM elements: < 5000

**Configuration**: `playwright.config.js`

### 5. Developer Experience Benchmarks

**Purpose**: Measure development workflow efficiency.

**Key Metrics**:
- Cold build time (clean build)
- Incremental build time (after small change)
- Dev server startup time
- Hot Module Replacement (HMR) speed
- TypeScript compilation time

**What it tests**:
- Development workflow speed
- Build tool performance
- Development server efficiency
- Incremental compilation

**Configuration**: `dx-benchmarks/run-all.js`

---

## Running Tests

### Quick Start - Run All Tests

```bash
cd /home/willian/Repos/frontend-framework-perf/performance-testing

# Install dependencies
npm install

# Run all test suites
npm run test:all
```

### Run Individual Test Suites

#### Lighthouse Tests

```bash
# Run for all frameworks
npm run lighthouse:all

# Or manually for specific framework
npx lhci collect --config=lighthouse/configs/nextjs.json
npx lhci collect --config=lighthouse/configs/angular.json
npx lhci collect --config=lighthouse/configs/sveltekit.json
```

#### Bundle Analysis

```bash
# Analyze all frameworks
npm run bundle:analyze

# Or run directly
node bundle-analysis/analyze-bundles.js
```

#### Load Tests (k6)

```bash
# Run all load tests
cd load-tests
bash run-tests.sh

# Run specific framework and scenario
k6 run -e FRAMEWORK=nextjs -e SCENARIO=load main.js
k6 run -e FRAMEWORK=angular -e SCENARIO=stress main.js
k6 run -e FRAMEWORK=sveltekit -e SCENARIO=smoke main.js

# Available scenarios: smoke, load, stress, spike, soak
# Available frameworks: nextjs, angular, sveltekit
```

#### Runtime Performance Tests

```bash
# Run all runtime tests
npm run runtime:test

# Run specific test file
npx playwright test runtime/scroll-performance.spec.js
npx playwright test runtime/input-latency.spec.js
npx playwright test runtime/memory-usage.spec.js

# Run for specific framework
npx playwright test --project=nextjs-chromium
npx playwright test --project=angular-chromium
npx playwright test --project=sveltekit-chromium
```

#### Developer Experience Benchmarks

```bash
# Run DX benchmarks (WARNING: Takes 15-30 minutes)
npm run dx:benchmark

# Or run directly
node dx-benchmarks/run-all.js
```

### View Performance Dashboard

```bash
# Start dashboard server
npm run dashboard:serve

# Open browser to http://localhost:3000
# Dashboard will load test results automatically
```

---

## Understanding Results

### Reports Directory Structure

```
reports/
├── lighthouse/           # Lighthouse CI reports
│   ├── nextjs-*.html
│   ├── angular-*.html
│   ├── sveltekit-*.html
│   └── combined-results.json
├── bundle-analysis/      # Bundle size reports
│   ├── nextjs-bundle.json
│   ├── angular-bundle.json
│   ├── sveltekit-bundle.json
│   └── combined-analysis.json
├── k6/                  # Load testing reports
│   ├── nextjs-load-*.json
│   ├── angular-stress-*.json
│   └── sveltekit-smoke-*.json
├── runtime/             # Playwright runtime tests
│   ├── nextjs-chromium-scroll.json
│   ├── nextjs-chromium-input.json
│   ├── nextjs-chromium-memory.json
│   └── ...
└── dx-benchmarks/       # Developer experience reports
    ├── nextjs-benchmark.json
    ├── angular-benchmark.json
    ├── sveltekit-benchmark.json
    └── combined-benchmarks.json
```

### Interpreting Metrics

#### Lighthouse Scores (0-100)

- **90-100**: Excellent - Production ready
- **50-89**: Needs improvement - Optimize before production
- **0-49**: Poor - Significant optimization required

#### Core Web Vitals Thresholds

| Metric | Good | Needs Improvement | Poor |
|--------|------|-------------------|------|
| FCP | < 1.8s | 1.8s - 3.0s | > 3.0s |
| LCP | < 2.5s | 2.5s - 4.0s | > 4.0s |
| TBT | < 300ms | 300ms - 600ms | > 600ms |
| CLS | < 0.1 | 0.1 - 0.25 | > 0.25 |

#### Load Testing Thresholds

| Metric | Excellent | Good | Acceptable | Poor |
|--------|-----------|------|------------|------|
| P95 Response Time | < 200ms | < 500ms | < 1000ms | > 1000ms |
| P99 Response Time | < 500ms | < 1000ms | < 2000ms | > 2000ms |
| Error Rate | < 0.1% | < 1% | < 5% | > 5% |
| Requests/sec | > 1000 | > 500 | > 100 | < 100 |

#### Runtime Performance Thresholds

| Metric | Good | Acceptable | Poor |
|--------|------|------------|------|
| Scroll FPS | > 55 | > 30 | < 30 |
| Input Latency (avg) | < 50ms | < 100ms | > 100ms |
| Memory Growth | < 10MB | < 20MB | > 20MB |
| DOM Elements | < 2000 | < 5000 | > 5000 |

---

## Performance Budgets

Performance budgets prevent regressions and maintain user experience.

### Bundle Size Budgets

```javascript
{
  "total": "500 KB",      // Total initial bundle
  "javascript": "350 KB", // Total JS
  "css": "50 KB",         // Total CSS
  "images": "100 KB",     // Initial images
  "fonts": "50 KB"        // Web fonts
}
```

### Core Web Vitals Budgets

```javascript
{
  "fcp": 1800,      // First Contentful Paint (ms)
  "lcp": 2500,      // Largest Contentful Paint (ms)
  "tbt": 300,       // Total Blocking Time (ms)
  "cls": 0.1,       // Cumulative Layout Shift
  "tti": 3800,      // Time to Interactive (ms)
  "speedIndex": 3400 // Speed Index (ms)
}
```

### API Performance Budgets

```javascript
{
  "list_p95": 500,      // List endpoint p95 (ms)
  "detail_p95": 300,    // Detail endpoint p95 (ms)
  "search_p95": 400,    // Search endpoint p95 (ms)
  "error_rate": 0.01    // Maximum error rate (1%)
}
```

### Enforcing Budgets

Add to CI/CD pipeline:

```bash
# Lighthouse CI will automatically fail if budgets are exceeded
npx lhci assert --config=lighthouse/lighthouserc.js

# Custom budget validation
node scripts/validate-budgets.js
```

---

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/performance.yml`:

```yaml
name: Performance Tests

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  performance:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install k6
        run: |
          sudo gpg -k
          sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6

      - name: Install dependencies
        run: |
          cd performance-testing
          npm install
          npx playwright install chromium

      - name: Start applications
        run: |
          # Start all three applications in background
          cd nextjs-pokedex && npm install && npm run build && npm start &
          cd angular-pokedex/frontend && npm install && npm run build && npx http-server dist -p 4200 &
          cd angular-pokedex/backend && npm install && npm run build && npm run start:prod &
          cd sveltekit-pokedex && npm install && npm run build && npm run preview &

      - name: Wait for applications
        run: |
          npx wait-on http://localhost:3000 http://localhost:4200 http://localhost:4000 http://localhost:5000

      - name: Run Lighthouse tests
        run: |
          cd performance-testing
          npm run lighthouse:all

      - name: Run load tests
        run: |
          cd performance-testing/load-tests
          k6 run -e FRAMEWORK=nextjs -e SCENARIO=smoke main.js
          k6 run -e FRAMEWORK=angular -e SCENARIO=smoke main.js
          k6 run -e FRAMEWORK=sveltekit -e SCENARIO=smoke main.js

      - name: Run runtime tests
        run: |
          cd performance-testing
          npm run runtime:test

      - name: Upload reports
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: performance-reports
          path: performance-testing/reports/

      - name: Comment PR
        uses: actions/github-script@v6
        if: github.event_name == 'pull_request'
        with:
          script: |
            // Parse results and post comment with performance comparison
            const fs = require('fs');
            // Implementation details for commenting results
```

### Running in Docker

Create `Dockerfile`:

```dockerfile
FROM node:18

# Install k6
RUN apt-get update && \
    apt-get install -y wget gnupg && \
    wget -q -O - https://dl.k6.io/key.gpg | apt-key add - && \
    echo "deb https://dl.k6.io/deb stable main" | tee /etc/apt/sources.list.d/k6.list && \
    apt-get update && \
    apt-get install -y k6

# Install Playwright dependencies
RUN npx playwright install-deps chromium

WORKDIR /app

COPY performance-testing/package*.json ./
RUN npm install

COPY performance-testing .

CMD ["npm", "run", "test:all"]
```

---

## Troubleshooting

### Common Issues

#### 1. Applications Not Running

**Error**: "Server not running on port XXXX"

**Solution**:
```bash
# Check if ports are in use
lsof -i :3000  # Next.js
lsof -i :4200  # Angular
lsof -i :4000  # NestJS
lsof -i :5000  # SvelteKit

# Start missing applications
cd <app-directory>
npm run dev
```

#### 2. k6 Not Found

**Error**: "k6: command not found"

**Solution**:
```bash
# Install k6 (see Prerequisites section)
# Verify installation
k6 version
```

#### 3. Playwright Browsers Missing

**Error**: "Executable doesn't exist at ..."

**Solution**:
```bash
cd performance-testing
npx playwright install chromium
```

#### 4. Memory Issues During Tests

**Error**: "JavaScript heap out of memory"

**Solution**:
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"

# Run tests again
npm run test:all
```

#### 5. Port Conflicts

**Error**: "Port XXXX already in use"

**Solution**:
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in application config
```

#### 6. Lighthouse Timeout

**Error**: "Lighthouse timeout waiting for page load"

**Solution**:
```bash
# Increase timeout in lighthouserc.js
{
  ci: {
    collect: {
      settings: {
        maxWaitForLoad: 60000  // Increase to 60 seconds
      }
    }
  }
}
```

#### 7. Test Results Not Showing in Dashboard

**Solution**:
```bash
# Check reports directory exists and has data
ls -la reports/

# Verify JSON files are valid
cat reports/lighthouse/combined-results.json | jq .

# Restart dashboard server
npm run dashboard:serve
```

---

## Best Practices

### 1. Testing Environment

- **Use dedicated hardware**: Avoid running tests on development machine
- **Close unnecessary applications**: Reduce background interference
- **Consistent network**: Use wired connection, avoid WiFi
- **Multiple runs**: Run each test 3-5 times, use median
- **Same conditions**: Test all frameworks under identical conditions

### 2. Result Interpretation

- **Look for trends**: Single test results can vary, look for patterns
- **Context matters**: Consider app complexity, features, trade-offs
- **Real-world impact**: Focus on metrics that affect actual users
- **Holistic view**: Don't optimize one metric at expense of others

### 3. Optimization Workflow

1. **Establish baseline**: Run all tests before optimization
2. **Identify bottlenecks**: Find highest-impact issues
3. **One change at a time**: Isolate effect of each optimization
4. **Measure impact**: Re-run tests after each change
5. **Document findings**: Record what worked and what didn't
6. **Set budgets**: Prevent future regressions

### 4. Continuous Monitoring

- Run smoke tests on every commit
- Run full suite weekly or before releases
- Track metrics over time
- Alert on budget violations
- Review performance in PR reviews

---

## Additional Resources

### Documentation Links

- [Lighthouse Documentation](https://developer.chrome.com/docs/lighthouse/)
- [k6 Documentation](https://k6.io/docs/)
- [Playwright Documentation](https://playwright.dev/)
- [Web Vitals](https://web.dev/vitals/)
- [Bundle Size Optimization](https://web.dev/reduce-javascript-payloads-with-code-splitting/)

### Framework-Specific Optimization Guides

- [Next.js Performance](https://nextjs.org/docs/advanced-features/measuring-performance)
- [Angular Performance](https://angular.io/guide/performance-best-practices)
- [SvelteKit Performance](https://kit.svelte.dev/docs/performance)

### Tools

- [Chrome DevTools](https://developer.chrome.com/docs/devtools/)
- [WebPageTest](https://www.webpagetest.org/)
- [Bundle Analyzer](https://www.npmjs.com/package/webpack-bundle-analyzer)

---

## Support

For issues or questions:

1. Check the troubleshooting section above
2. Review test logs in `reports/` directory
3. Check application logs for errors
4. Verify all prerequisites are installed
5. Ensure applications are running on correct ports

---

## License

MIT