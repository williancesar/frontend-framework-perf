#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const REPORTS_DIR = path.join(__dirname, '../reports');

function loadJSONFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (error) {
    console.error(chalk.yellow(`Warning: Could not load ${filePath}`));
  }
  return null;
}

function formatTime(ms) {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function generateMarkdownReport() {
  console.log(chalk.blue('📄 Generating comprehensive performance report...\n'));

  // Load all test results
  const lighthouse = loadJSONFile(path.join(REPORTS_DIR, 'lighthouse/combined-results.json'));
  const bundle = loadJSONFile(path.join(REPORTS_DIR, 'bundle-analysis/combined-analysis.json'));
  const dx = loadJSONFile(path.join(REPORTS_DIR, 'dx-benchmarks/combined-benchmarks.json'));

  let markdown = `# Pokédex Performance Comparison Report

Generated: ${new Date().toLocaleString()}

## Executive Summary

This report provides a comprehensive performance comparison of three frontend frameworks implementing the same Pokédex application:

- **Next.js** (React-based, SSR/SSG)
- **Angular + NestJS** (Full-stack TypeScript)
- **SvelteKit** (Svelte-based, SSR/SSG)

---

## Test Methodology

All tests were conducted under identical conditions:
- Same hardware and network environment
- Same test data and API responses
- Same test scenarios and user flows
- Multiple test runs with median values reported

---

## 1. Core Web Vitals (Lighthouse)

Core Web Vitals measure real-world user experience metrics.

`;

  if (lighthouse && lighthouse.frameworks) {
    const frameworks = lighthouse.frameworks;

    markdown += `### Performance Scores

| Framework | Performance | Accessibility | Best Practices | SEO |
|-----------|-------------|---------------|----------------|-----|
`;

    Object.entries(frameworks).forEach(([name, data]) => {
      markdown += `| ${name.charAt(0).toUpperCase() + name.slice(1)} | ${(data.performanceScore * 100 || 0).toFixed(0)} | ${(data.accessibilityScore * 100 || 0).toFixed(0)} | ${(data.bestPracticesScore * 100 || 0).toFixed(0)} | ${(data.seoScore * 100 || 0).toFixed(0)} |\n`;
    });

    markdown += `\n### Key Metrics

| Metric | Next.js | Angular | SvelteKit | Winner |
|--------|---------|---------|-----------|--------|
`;

    const metrics = [
      { key: 'first-contentful-paint', label: 'First Contentful Paint', format: formatTime },
      { key: 'largest-contentful-paint', label: 'Largest Contentful Paint', format: formatTime },
      { key: 'total-blocking-time', label: 'Total Blocking Time', format: formatTime },
      { key: 'cumulative-layout-shift', label: 'Cumulative Layout Shift', format: (v) => v.toFixed(3) },
      { key: 'speed-index', label: 'Speed Index', format: formatTime },
      { key: 'interactive', label: 'Time to Interactive', format: formatTime }
    ];

    metrics.forEach(metric => {
      const values = {};
      let bestValue = Infinity;
      let winner = '';

      Object.entries(frameworks).forEach(([name, data]) => {
        const value = data[metric.key] || 0;
        values[name] = value;
        if (value > 0 && value < bestValue) {
          bestValue = value;
          winner = name;
        }
      });

      markdown += `| ${metric.label} | ${metric.format(values.nextjs || 0)} | ${metric.format(values.angular || 0)} | ${metric.format(values.sveltekit || 0)} | **${winner}** |\n`;
    });
  } else {
    markdown += `*Lighthouse data not available. Run \`npm run lighthouse:all\` to generate.*\n`;
  }

  markdown += `\n---

## 2. Bundle Size Analysis

Bundle size directly impacts load time and user experience.

`;

  if (bundle && bundle.frameworks) {
    markdown += `### Total Bundle Size

| Framework | Total Size | JavaScript | CSS | Other Assets |
|-----------|------------|------------|-----|--------------|
`;

    bundle.frameworks.forEach(fw => {
      markdown += `| ${fw.framework.charAt(0).toUpperCase() + fw.framework.slice(1)} | ${formatBytes(fw.totalSize)} | ${formatBytes(fw.jsSize)} | ${formatBytes(fw.cssSize)} | ${formatBytes(fw.otherSize)} |\n`;
    });

    markdown += `\n### Largest JavaScript Files

`;

    bundle.frameworks.forEach(fw => {
      markdown += `#### ${fw.framework.charAt(0).toUpperCase() + fw.framework.slice(1)}\n\n`;
      if (fw.largestJsFiles && fw.largestJsFiles.length > 0) {
        fw.largestJsFiles.slice(0, 5).forEach((file, index) => {
          markdown += `${index + 1}. ${file.name}: ${formatBytes(file.size)}\n`;
        });
      }
      markdown += `\n`;
    });
  } else {
    markdown += `*Bundle analysis data not available. Run \`npm run bundle:analyze\` to generate.*\n`;
  }

  markdown += `\n---

## 3. Developer Experience

Developer experience impacts productivity and time-to-market.

`;

  if (dx && dx.results) {
    markdown += `### Build Performance

| Framework | Cold Build | Incremental Build | Dev Server Startup | Bundle Size |
|-----------|------------|-------------------|-------------------|-------------|
`;

    dx.results.forEach(result => {
      const coldBuild = result.benchmarks?.coldBuild?.coldBuild || 0;
      const incBuild = result.benchmarks?.incrementalBuild?.incrementalBuild || 0;
      const devServer = result.benchmarks?.devServer?.devServerStartup || 0;
      const bundleSize = result.benchmarks?.bundleSize?.bundleSize || 0;

      markdown += `| ${result.framework} | ${formatTime(coldBuild)} | ${formatTime(incBuild)} | ${formatTime(devServer)} | ${bundleSize.toFixed(2)} MB |\n`;
    });

    markdown += `\n### Analysis

`;

    // Find winners
    const coldWinner = dx.results.reduce((min, r) => {
      const time = r.benchmarks?.coldBuild?.coldBuild || Infinity;
      return time < (min.benchmarks?.coldBuild?.coldBuild || Infinity) ? r : min;
    });

    const devWinner = dx.results.reduce((min, r) => {
      const time = r.benchmarks?.devServer?.devServerStartup || Infinity;
      return time < (min.benchmarks?.devServer?.devServerStartup || Infinity) ? r : min;
    });

    markdown += `- **Fastest Cold Build**: ${coldWinner.framework} (${formatTime(coldWinner.benchmarks?.coldBuild?.coldBuild || 0)})\n`;
    markdown += `- **Fastest Dev Server**: ${devWinner.framework} (${formatTime(devWinner.benchmarks?.devServer?.devServerStartup || 0)})\n`;
  } else {
    markdown += `*Developer experience data not available. Run \`npm run dx:benchmark\` to generate.*\n`;
  }

  markdown += `\n---

## 4. Load Testing Results

*Note: Load testing results require manual test execution with k6.*

Run load tests:
\`\`\`bash
cd performance-testing/load-tests
bash run-tests.sh
\`\`\`

---

## 5. Runtime Performance

*Note: Runtime performance results require manual test execution with Playwright.*

Run runtime tests:
\`\`\`bash
cd performance-testing
npm run runtime:test
\`\`\`

---

## Recommendations

### For Production Use

`;

  // Analyze results and provide recommendations
  if (lighthouse && lighthouse.frameworks) {
    const perfScores = Object.entries(lighthouse.frameworks).map(([name, data]) => ({
      name,
      score: data.performanceScore || 0
    })).sort((a, b) => b.score - a.score);

    markdown += `1. **Best Overall Performance**: ${perfScores[0].name} (Lighthouse score: ${(perfScores[0].score * 100).toFixed(0)})\n`;
  }

  if (bundle && bundle.frameworks) {
    const smallest = bundle.frameworks.reduce((min, fw) =>
      fw.totalSize < min.totalSize ? fw : min
    );

    markdown += `2. **Smallest Bundle**: ${smallest.framework} (${formatBytes(smallest.totalSize)})\n`;
  }

  if (dx && dx.results) {
    const fastestDev = dx.results.reduce((min, r) => {
      const time = r.benchmarks?.devServer?.devServerStartup || Infinity;
      const minTime = min.benchmarks?.devServer?.devServerStartup || Infinity;
      return time < minTime ? r : min;
    });

    markdown += `3. **Best Developer Experience**: ${fastestDev.framework} (fastest dev server startup)\n`;
  }

  markdown += `\n### Optimization Opportunities

Each framework has specific optimization opportunities:

#### Next.js
- Leverage Image optimization with next/image
- Implement Incremental Static Regeneration (ISR)
- Optimize bundle with dynamic imports
- Use App Router for better performance

#### Angular + NestJS
- Enable Ahead-of-Time (AOT) compilation
- Implement lazy loading for routes
- Optimize bundle with tree-shaking
- Use OnPush change detection strategy

#### SvelteKit
- Leverage Svelte's compile-time optimizations
- Implement proper code splitting
- Optimize adapter for deployment target
- Use server-side rendering strategically

---

## Testing Methodology

### Test Environment
- **Hardware**: [Specify hardware specs]
- **Network**: Wired connection, no throttling
- **Browser**: Chromium (latest stable)
- **Node.js**: v18+

### Test Execution
- Each test run 3 times, median reported
- Applications tested under identical conditions
- Cache cleared between test runs
- No background processes during testing

### Metrics Collection
- **Lighthouse**: Core Web Vitals, performance scores
- **Bundle Analysis**: Static file sizes, code splitting
- **Load Testing**: API performance under load (k6)
- **Runtime Tests**: Real user interaction performance (Playwright)
- **DX Benchmarks**: Development workflow efficiency

---

## Conclusion

All three frameworks are capable of delivering excellent performance for a Pokédex application. The choice depends on:

1. **Team expertise**: Choose the framework your team knows best
2. **Project requirements**: Consider SSR needs, SEO requirements, interactivity
3. **Ecosystem**: Evaluate available libraries and tools
4. **Long-term maintenance**: Consider community support and update frequency

---

## Next Steps

1. Review detailed test results in \`reports/\` directory
2. Run load tests to evaluate API performance
3. Run runtime tests to measure user interaction performance
4. Set up CI/CD pipeline for continuous monitoring
5. Establish performance budgets to prevent regressions

---

*Generated by Performance Testing Infrastructure*
*For questions or issues, see PERFORMANCE-TESTING-GUIDE.md*
`;

  // Save report
  const reportPath = path.join(REPORTS_DIR, 'PERFORMANCE-REPORT.md');
  fs.writeFileSync(reportPath, markdown);

  console.log(chalk.green(`✅ Report generated: ${reportPath}`));
  console.log(chalk.gray(`\nView the report:\ncat ${reportPath}\n`));

  return reportPath;
}

function main() {
  console.log(chalk.bold('📊 Performance Report Generator\n'));

  // Ensure reports directory exists
  if (!fs.existsSync(REPORTS_DIR)) {
    console.error(chalk.red('Error: Reports directory not found.'));
    console.log(chalk.yellow('Please run performance tests first:\n'));
    console.log(chalk.gray('  npm run test:all\n'));
    process.exit(1);
  }

  generateMarkdownReport();
}

main();