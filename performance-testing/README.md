# Performance Testing Infrastructure

Comprehensive performance testing suite for comparing Next.js, Angular+NestJS, and SvelteKit Pokédex applications.

## Quick Start

```bash
# 1. Install dependencies
npm install
npx playwright install chromium

# 2. Start all applications (in separate terminals)
# See PERFORMANCE-TESTING-GUIDE.md for details

# 3. Run all tests
npm run test:all

# 4. View results in dashboard
npm run dashboard:serve
# Open http://localhost:3000
```

## What's Included

### Test Suites

1. **Lighthouse CI** - Core Web Vitals, performance scores
2. **Bundle Analysis** - JavaScript/CSS bundle sizes
3. **Load Testing (k6)** - API performance and scalability
4. **Runtime Tests (Playwright)** - Scroll, input, memory performance
5. **DX Benchmarks** - Build times, dev server startup

### Tools & Reports

- **Performance Dashboard** - Visual comparison and charts
- **Automated Reports** - JSON and Markdown reports
- **CI/CD Ready** - GitHub Actions workflow examples
- **Performance Budgets** - Prevent regressions

## Directory Structure

```
performance-testing/
├── lighthouse/           # Lighthouse CI configuration
│   ├── lighthouserc.js
│   └── configs/
├── bundle-analysis/      # Bundle size analysis
│   └── analyze-bundles.js
├── load-tests/          # k6 load testing scripts
│   ├── main.js
│   ├── config.js
│   └── run-tests.sh
├── runtime/             # Playwright runtime tests
│   ├── scroll-performance.spec.js
│   ├── input-latency.spec.js
│   └── memory-usage.spec.js
├── dx-benchmarks/       # Developer experience tests
│   └── run-all.js
├── dashboard/           # Performance dashboard
│   ├── index.html
│   └── dashboard.js
├── scripts/             # Utility scripts
│   ├── run-lighthouse.js
│   └── generate-report.js
└── reports/             # Test results (generated)
```

## Running Tests

### Individual Test Suites

```bash
# Lighthouse tests
npm run lighthouse:all

# Bundle analysis
npm run bundle:analyze

# Load tests (requires k6)
cd load-tests && bash run-tests.sh

# Runtime tests
npm run runtime:test

# Developer experience benchmarks
npm run dx:benchmark

# Generate report
npm run report:generate
```

### Specific Framework Tests

```bash
# Lighthouse for specific framework
npx lhci collect --config=lighthouse/configs/nextjs.json

# Load test for specific framework
k6 run -e FRAMEWORK=nextjs -e SCENARIO=load load-tests/main.js

# Runtime test for specific framework
npx playwright test --project=nextjs-chromium
```

## Prerequisites

- Node.js 18+
- k6 (for load testing)
- Chromium (auto-installed by Playwright)
- All three applications running:
  - Next.js on port 3000
  - Angular on port 4200
  - NestJS backend on port 4000
  - SvelteKit on port 5000

## Performance Budgets

| Metric | Target | Maximum |
|--------|--------|---------|
| FCP | < 1.8s | 3.0s |
| LCP | < 2.5s | 4.0s |
| TBT | < 300ms | 600ms |
| CLS | < 0.1 | 0.25 |
| Bundle Size | < 350KB | 500KB |
| API p95 | < 500ms | 1000ms |

## Key Metrics

### Core Web Vitals
- **FCP** (First Contentful Paint): Time until first content appears
- **LCP** (Largest Contentful Paint): Time until main content loads
- **TBT** (Total Blocking Time): Time page is blocked from interaction
- **CLS** (Cumulative Layout Shift): Visual stability measure

### Load Testing
- **p50, p95, p99**: Response time percentiles
- **RPS**: Requests per second
- **Error Rate**: Percentage of failed requests

### Runtime Performance
- **FPS**: Frames per second during scrolling
- **Input Latency**: Time between keystroke and UI update
- **Memory Growth**: Memory increase over time

### Developer Experience
- **Cold Build**: Full build from scratch
- **Incremental Build**: Build after small change
- **Dev Server Startup**: Time to start development server

## Viewing Results

### Dashboard

```bash
npm run dashboard:serve
# Open http://localhost:3000
```

Interactive dashboard with:
- Side-by-side comparisons
- Historical trends
- Visual charts
- Export to CSV/JSON

### Reports Directory

```bash
ls reports/
# lighthouse/          - Lighthouse CI reports
# bundle-analysis/     - Bundle size reports
# k6/                  - Load testing results
# runtime/             - Playwright test results
# dx-benchmarks/       - Developer experience metrics
# PERFORMANCE-REPORT.md - Comprehensive report
```

### Generate Markdown Report

```bash
npm run report:generate
cat reports/PERFORMANCE-REPORT.md
```

## CI/CD Integration

See `PERFORMANCE-TESTING-GUIDE.md` for:
- GitHub Actions workflow
- Docker setup
- Budget enforcement
- PR comment automation

## Troubleshooting

### Applications Not Running
```bash
# Check if apps are running
curl http://localhost:3000  # Next.js
curl http://localhost:4200  # Angular
curl http://localhost:5000  # SvelteKit
curl http://localhost:4000/api  # NestJS
```

### k6 Not Found
```bash
# Install k6 (macOS)
brew install k6

# Install k6 (Linux)
# See PERFORMANCE-TESTING-GUIDE.md
```

### Playwright Issues
```bash
# Reinstall browsers
npx playwright install chromium
```

### Memory Issues
```bash
# Increase Node.js memory
export NODE_OPTIONS="--max-old-space-size=4096"
```

## Documentation

- **[PERFORMANCE-TESTING-GUIDE.md](./PERFORMANCE-TESTING-GUIDE.md)** - Complete testing guide
- **[Lighthouse Config](./lighthouse/lighthouserc.js)** - Lighthouse configuration
- **[k6 Config](./load-tests/config.js)** - Load testing configuration
- **[Playwright Config](./playwright.config.js)** - Runtime test configuration

## Framework Comparison

| Framework | Strengths | Best For |
|-----------|-----------|----------|
| **Next.js** | React ecosystem, SSR/SSG, Image optimization | SEO-critical sites, large teams |
| **Angular** | Enterprise features, TypeScript, Full-stack | Large applications, enterprise |
| **SvelteKit** | Small bundles, Compiler optimizations, Simple | Performance-critical apps |

## Test Scenarios

### Lighthouse
- Homepage load
- Pokemon detail pages
- Favorites page
- Search functionality

### Load Tests
- Pokemon list endpoint
- Pokemon detail endpoint
- Search endpoint
- Concurrent requests
- Error handling

### Runtime Tests
- Scroll performance
- Search input latency
- Memory leak detection
- DOM complexity

### DX Benchmarks
- Cold build time
- Incremental build time
- Dev server startup
- Bundle generation

## Performance Best Practices

1. **Measure First**: Always establish baseline before optimizing
2. **One Change at a Time**: Isolate impact of each optimization
3. **Real-world Testing**: Test with realistic data and scenarios
4. **Set Budgets**: Prevent regressions with performance budgets
5. **Monitor Continuously**: Track metrics over time
6. **Optimize for Users**: Focus on metrics that affect UX

## Contributing

To add new tests:

1. Create test file in appropriate directory
2. Follow existing test patterns
3. Update configurations if needed
4. Document in PERFORMANCE-TESTING-GUIDE.md
5. Test with all three frameworks

## Resources

- [Lighthouse Documentation](https://developer.chrome.com/docs/lighthouse/)
- [k6 Documentation](https://k6.io/docs/)
- [Playwright Documentation](https://playwright.dev/)
- [Web Vitals](https://web.dev/vitals/)
- [Next.js Performance](https://nextjs.org/docs/advanced-features/measuring-performance)
- [Angular Performance](https://angular.io/guide/performance-best-practices)
- [SvelteKit Performance](https://kit.svelte.dev/docs/performance)

## License

MIT

---

**Need Help?** See [PERFORMANCE-TESTING-GUIDE.md](./PERFORMANCE-TESTING-GUIDE.md) for detailed documentation.