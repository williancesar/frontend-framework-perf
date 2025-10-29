# Performance Testing Infrastructure - Overview

A comprehensive performance testing suite for comparing Next.js, Angular+NestJS, and SvelteKit implementations of a Pokédex application.

## Quick Start

```bash
cd performance-testing

# 1. Install dependencies
npm install
npx playwright install chromium

# 2. Start all applications (see below)

# 3. Run tests
npm run quick-start

# 4. View results
npm run dashboard:serve
# Open http://localhost:3000
```

## Prerequisites

### Required
- Node.js 18+
- npm
- All three applications running:
  - Next.js on port 3000
  - Angular on port 4200
  - NestJS backend on port 4000
  - SvelteKit on port 5000

### Optional
- k6 (for load testing)
- Docker (for containerized testing)

## Starting Applications

Open 4 separate terminals:

```bash
# Terminal 1: Next.js
cd /home/willian/Repos/frontend-framework-perf/nextjs-pokedex
npm install
npm run dev

# Terminal 2: Angular Frontend
cd /home/willian/Repos/frontend-framework-perf/angular-pokedex/frontend
npm install
npm start

# Terminal 3: NestJS Backend
cd /home/willian/Repos/frontend-framework-perf/angular-pokedex/backend
npm install
npm run start:dev

# Terminal 4: SvelteKit
cd /home/willian/Repos/frontend-framework-perf/sveltekit-pokedex
npm install
npm run dev
```

## Test Suites

### 1. Lighthouse CI - Core Web Vitals
**Time**: ~10 minutes
**Command**: `npm run lighthouse:all`

Measures:
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Total Blocking Time (TBT)
- Cumulative Layout Shift (CLS)
- Speed Index
- Time to Interactive (TTI)
- Performance, Accessibility, SEO scores

### 2. Bundle Analysis
**Time**: ~5 minutes
**Command**: `npm run bundle:analyze`

Measures:
- Total bundle size
- JavaScript bundle size
- CSS bundle size
- Largest individual files
- Code splitting effectiveness

### 3. Load Testing (k6)
**Time**: ~15-30 minutes
**Command**: `cd load-tests && bash run-tests.sh`

Scenarios:
- Smoke test (1 VU, 30s)
- Load test (up to 100 VUs)
- Stress test (up to 500 VUs)
- Spike test (sudden load)
- Soak test (sustained load)

Measures:
- API response times (p50, p95, p99)
- Requests per second
- Error rate
- Concurrent user capacity

### 4. Runtime Performance (Playwright)
**Time**: ~10 minutes
**Command**: `npm run runtime:test`

Tests:
- Scroll performance & FPS
- Input latency & responsiveness
- Memory usage & leaks
- DOM complexity

### 5. Developer Experience
**Time**: ~15-30 minutes
**Command**: `npm run dx:benchmark`

Measures:
- Cold build time
- Incremental build time
- Dev server startup time
- Production bundle size

## Available Commands

### Test Execution
```bash
npm run test:all        # Run all tests (30-45 min)
npm run test:quick      # Quick smoke test (10 min)
npm run lighthouse:all  # Only Lighthouse tests
npm run bundle:analyze  # Only bundle analysis
npm run runtime:test    # Only runtime tests
npm run dx:benchmark    # Only DX benchmarks
npm run quick-start     # Interactive test runner
```

### Results & Reports
```bash
npm run compare         # Quick comparison view
npm run report:generate # Generate markdown report
npm run dashboard:serve # Start visual dashboard
```

### Utilities
```bash
npm run install:deps    # Install all dependencies
```

## Directory Structure

```
performance-testing/
├── lighthouse/              # Lighthouse CI configuration
│   ├── lighthouserc.js     # Main config
│   └── configs/            # Framework-specific configs
├── bundle-analysis/         # Bundle size analysis
│   └── analyze-bundles.js  # Analysis script
├── load-tests/             # k6 load testing
│   ├── main.js             # Main test script
│   ├── config.js           # Configuration
│   └── run-tests.sh        # Test runner
├── runtime/                # Playwright runtime tests
│   ├── scroll-performance.spec.js
│   ├── input-latency.spec.js
│   └── memory-usage.spec.js
├── dx-benchmarks/          # Developer experience tests
│   └── run-all.js
├── dashboard/              # Performance dashboard
│   ├── index.html
│   └── dashboard.js
├── scripts/                # Utility scripts
│   ├── run-lighthouse.js
│   ├── generate-report.js
│   ├── compare-results.js
│   └── quick-start.sh
├── .github/workflows/      # CI/CD workflows
│   └── performance.yml
├── reports/                # Test results (generated)
│   ├── lighthouse/
│   ├── bundle-analysis/
│   ├── k6/
│   ├── runtime/
│   ├── dx-benchmarks/
│   └── PERFORMANCE-REPORT.md
├── package.json
├── playwright.config.js
├── README.md
└── PERFORMANCE-TESTING-GUIDE.md
```

## Viewing Results

### 1. Interactive Dashboard (Recommended)
```bash
npm run dashboard:serve
# Open http://localhost:3000
```

Features:
- Side-by-side comparisons
- Interactive charts
- Historical trends
- Export to CSV/JSON

### 2. Quick Comparison
```bash
npm run compare
```

Terminal-based comparison with:
- Core Web Vitals
- Bundle sizes
- Developer experience metrics
- Winners by category
- Recommendations

### 3. Markdown Report
```bash
npm run report:generate
cat reports/PERFORMANCE-REPORT.md
```

Comprehensive report with:
- Executive summary
- Detailed metrics
- Methodology
- Recommendations

### 4. Raw JSON Data
```bash
# View individual test results
cat reports/lighthouse/combined-results.json
cat reports/bundle-analysis/combined-analysis.json
cat reports/dx-benchmarks/combined-benchmarks.json
```

## Performance Budgets

Default thresholds for automated checks:

| Metric | Good | Warning | Fail |
|--------|------|---------|------|
| FCP | < 1.8s | 1.8-3.0s | > 3.0s |
| LCP | < 2.5s | 2.5-4.0s | > 4.0s |
| TBT | < 300ms | 300-600ms | > 600ms |
| CLS | < 0.1 | 0.1-0.25 | > 0.25 |
| Bundle Size | < 350KB | 350-500KB | > 500KB |
| API p95 | < 500ms | 500-1000ms | > 1000ms |

## CI/CD Integration

### GitHub Actions

Copy the workflow file:
```bash
cp performance-testing/.github/workflows/performance.yml .github/workflows/
```

Features:
- Runs on PRs and main branch
- Automated testing
- Result artifacts
- PR comments with results
- Performance budget checks

### Manual CI Setup

1. Install dependencies
2. Start all applications
3. Run tests
4. Upload artifacts
5. Check budgets
6. Comment results on PR

See `PERFORMANCE-TESTING-GUIDE.md` for detailed CI/CD setup.

## Common Workflows

### Daily Development
```bash
# Quick check during development
npm run test:quick
npm run compare
```

### Before PR
```bash
# Full test suite
npm run test:all
npm run report:generate
# Review reports/PERFORMANCE-REPORT.md
```

### Weekly Monitoring
```bash
# Full suite with load testing
npm run test:all
cd load-tests && bash run-tests.sh
npm run dx:benchmark
npm run report:generate
```

### Investigating Issues
```bash
# Focus on specific area
npm run lighthouse:all  # User-facing performance
npm run runtime:test    # Interaction performance
npm run bundle:analyze  # Bundle size issues
```

## Interpreting Results

### Lighthouse Scores (0-100)
- 90-100: Excellent ✅
- 50-89: Needs improvement ⚠️
- 0-49: Poor ❌

### Core Web Vitals
- **FCP < 1.8s**: Fast initial render
- **LCP < 2.5s**: Main content loads quickly
- **TBT < 300ms**: Responsive to user input
- **CLS < 0.1**: Stable layout

### Load Testing
- **p95 < 500ms**: 95% of requests fast
- **p99 < 1000ms**: Even slow requests acceptable
- **Error rate < 1%**: High reliability

### Runtime Performance
- **FPS > 30**: Smooth scrolling
- **Input latency < 50ms**: Responsive typing
- **Memory growth < 20MB**: No memory leaks

## Troubleshooting

### Applications Not Running
```bash
# Check if apps are running
lsof -i :3000 :4200 :4000 :5000

# Start missing applications
# See "Starting Applications" section above
```

### k6 Not Found
```bash
# macOS
brew install k6

# Linux (Ubuntu/Debian)
sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### Playwright Issues
```bash
# Reinstall browsers
npx playwright install chromium --with-deps
```

### Memory Issues
```bash
# Increase Node.js memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run test:all
```

### Port Conflicts
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

## Documentation

- **[README.md](./performance-testing/README.md)** - Quick reference
- **[PERFORMANCE-TESTING-GUIDE.md](./performance-testing/PERFORMANCE-TESTING-GUIDE.md)** - Complete guide
- **[Lighthouse Config](./performance-testing/lighthouse/lighthouserc.js)** - Lighthouse settings
- **[k6 Config](./performance-testing/load-tests/config.js)** - Load test settings
- **[Playwright Config](./performance-testing/playwright.config.js)** - Runtime test settings

## Key Features

✅ **Comprehensive Coverage**: All aspects of performance tested
✅ **Fair Comparison**: Identical test conditions for all frameworks
✅ **Automated**: One-command execution
✅ **Visual Dashboard**: Interactive comparison charts
✅ **CI/CD Ready**: GitHub Actions workflow included
✅ **Performance Budgets**: Prevent regressions
✅ **Real-world Scenarios**: Tests reflect actual usage
✅ **Detailed Reports**: Multiple report formats
✅ **Reproducible**: Consistent, repeatable results
✅ **Well Documented**: Extensive guides and examples

## Best Practices

1. **Establish Baseline**: Run all tests before making changes
2. **Test Consistently**: Same hardware, network, conditions
3. **Multiple Runs**: Run tests 3-5 times, use median
4. **One Change at a Time**: Isolate impact of optimizations
5. **Focus on UX**: Prioritize user-facing metrics
6. **Set Budgets**: Prevent future regressions
7. **Monitor Continuously**: Track trends over time
8. **Document Findings**: Record what works

## Framework Comparison Summary

### Next.js
**Strengths**: React ecosystem, SSR/SSG, Image optimization, Large community
**Best For**: SEO-critical sites, Large teams, React developers

### Angular + NestJS
**Strengths**: Enterprise features, Full TypeScript, Comprehensive tooling
**Best For**: Large applications, Enterprise, Full-stack TypeScript

### SvelteKit
**Strengths**: Small bundles, Compile-time optimization, Simple DX
**Best For**: Performance-critical apps, Smaller teams, Modern projects

## Getting Help

1. Check [PERFORMANCE-TESTING-GUIDE.md](./performance-testing/PERFORMANCE-TESTING-GUIDE.md)
2. Review test logs in `reports/` directory
3. Check application logs for errors
4. Verify all prerequisites installed
5. Ensure applications running on correct ports

## Next Steps

1. ✅ Install dependencies: `npm run install:deps`
2. ✅ Start all applications
3. ✅ Run quick test: `npm run test:quick`
4. ✅ View results: `npm run compare`
5. ✅ Explore dashboard: `npm run dashboard:serve`
6. ✅ Read full guide: `PERFORMANCE-TESTING-GUIDE.md`
7. ✅ Set up CI/CD: Copy GitHub Actions workflow
8. ✅ Establish performance budgets

## Contributing

To add new tests or improve existing ones:

1. Follow existing test patterns
2. Update configurations
3. Document in guides
4. Test with all frameworks
5. Update dashboard if needed

## License

MIT

---

**Ready to start?** Run `npm run quick-start` for an interactive setup guide.

**Need help?** See [PERFORMANCE-TESTING-GUIDE.md](./performance-testing/PERFORMANCE-TESTING-GUIDE.md) for detailed documentation.