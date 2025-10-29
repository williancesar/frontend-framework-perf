#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const REPORTS_DIR = path.join(__dirname, '../reports');

function loadJSON(filePath) {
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

function printHeader(title) {
  console.log('\n' + chalk.bold.blue('='.repeat(60)));
  console.log(chalk.bold.blue(title.toUpperCase()));
  console.log(chalk.bold.blue('='.repeat(60)));
}

function printMetric(label, nextjs, angular, sveltekit, formatter = (v) => v) {
  const values = [
    { name: 'Next.js', value: nextjs, color: chalk.black },
    { name: 'Angular', value: angular, color: chalk.red },
    { name: 'SvelteKit', value: sveltekit, color: chalk.hex('#FF3E00') }
  ];

  // Find winner (lowest value is best for most metrics)
  const numericValues = values.filter(v => typeof v.value === 'number' && v.value > 0);
  if (numericValues.length === 0) return;

  const winner = numericValues.reduce((min, v) => v.value < min.value ? v : min);

  console.log(chalk.cyan(`\n${label}:`));
  values.forEach(v => {
    const formatted = formatter(v.value || 0);
    const isWinner = v.value === winner.value && v.value > 0;
    const prefix = isWinner ? chalk.green('🏆') : '  ';
    const style = isWinner ? chalk.bold.green : v.color;
    console.log(`${prefix} ${style(v.name.padEnd(15))} ${formatted}`);
  });
}

function compareAll() {
  console.log(chalk.bold('\n📊 Framework Performance Comparison\n'));
  console.log(chalk.gray(`Generated: ${new Date().toLocaleString()}\n`));

  // Load all data
  const lighthouse = loadJSON(path.join(REPORTS_DIR, 'lighthouse/combined-results.json'));
  const bundle = loadJSON(path.join(REPORTS_DIR, 'bundle-analysis/combined-analysis.json'));
  const dx = loadJSON(path.join(REPORTS_DIR, 'dx-benchmarks/combined-benchmarks.json'));

  // Lighthouse Comparison
  if (lighthouse?.frameworks) {
    printHeader('Core Web Vitals (Lighthouse)');

    const frameworks = lighthouse.frameworks;

    printMetric(
      'Performance Score',
      frameworks.nextjs?.performanceScore,
      frameworks.angular?.performanceScore,
      frameworks.sveltekit?.performanceScore,
      (v) => `${(v * 100).toFixed(0)}/100`
    );

    printMetric(
      'First Contentful Paint',
      frameworks.nextjs?.['first-contentful-paint'],
      frameworks.angular?.['first-contentful-paint'],
      frameworks.sveltekit?.['first-contentful-paint'],
      formatTime
    );

    printMetric(
      'Largest Contentful Paint',
      frameworks.nextjs?.['largest-contentful-paint'],
      frameworks.angular?.['largest-contentful-paint'],
      frameworks.sveltekit?.['largest-contentful-paint'],
      formatTime
    );

    printMetric(
      'Total Blocking Time',
      frameworks.nextjs?.['total-blocking-time'],
      frameworks.angular?.['total-blocking-time'],
      frameworks.sveltekit?.['total-blocking-time'],
      formatTime
    );

    printMetric(
      'Cumulative Layout Shift',
      frameworks.nextjs?.['cumulative-layout-shift'],
      frameworks.angular?.['cumulative-layout-shift'],
      frameworks.sveltekit?.['cumulative-layout-shift'],
      (v) => v.toFixed(3)
    );

    printMetric(
      'Speed Index',
      frameworks.nextjs?.['speed-index'],
      frameworks.angular?.['speed-index'],
      frameworks.sveltekit?.['speed-index'],
      formatTime
    );

    printMetric(
      'Time to Interactive',
      frameworks.nextjs?.['interactive'],
      frameworks.angular?.['interactive'],
      frameworks.sveltekit?.['interactive'],
      formatTime
    );
  } else {
    printHeader('Core Web Vitals (Lighthouse)');
    console.log(chalk.yellow('\n⚠ No Lighthouse data available'));
    console.log(chalk.gray('Run: npm run lighthouse:all'));
  }

  // Bundle Size Comparison
  if (bundle?.frameworks && bundle.frameworks.length > 0) {
    printHeader('Bundle Size');

    const nextjsBundle = bundle.frameworks.find(f => f.framework === 'nextjs');
    const angularBundle = bundle.frameworks.find(f => f.framework === 'angular');
    const sveltekitBundle = bundle.frameworks.find(f => f.framework === 'sveltekit');

    printMetric(
      'Total Bundle Size',
      nextjsBundle?.totalSize,
      angularBundle?.totalSize,
      sveltekitBundle?.totalSize,
      formatBytes
    );

    printMetric(
      'JavaScript Size',
      nextjsBundle?.jsSize,
      angularBundle?.jsSize,
      sveltekitBundle?.jsSize,
      formatBytes
    );

    printMetric(
      'CSS Size',
      nextjsBundle?.cssSize,
      angularBundle?.cssSize,
      sveltekitBundle?.cssSize,
      formatBytes
    );
  } else {
    printHeader('Bundle Size');
    console.log(chalk.yellow('\n⚠ No bundle analysis data available'));
    console.log(chalk.gray('Run: npm run bundle:analyze'));
  }

  // Developer Experience Comparison
  if (dx?.results && dx.results.length > 0) {
    printHeader('Developer Experience');

    const nextjsDx = dx.results.find(r => r.framework === 'Next.js');
    const angularDx = dx.results.find(r => r.framework === 'Angular + NestJS');
    const sveltekitDx = dx.results.find(r => r.framework === 'SvelteKit');

    printMetric(
      'Cold Build Time',
      nextjsDx?.benchmarks?.coldBuild?.coldBuild,
      angularDx?.benchmarks?.coldBuild?.coldBuild,
      sveltekitDx?.benchmarks?.coldBuild?.coldBuild,
      formatTime
    );

    printMetric(
      'Incremental Build Time',
      nextjsDx?.benchmarks?.incrementalBuild?.incrementalBuild,
      angularDx?.benchmarks?.incrementalBuild?.incrementalBuild,
      sveltekitDx?.benchmarks?.incrementalBuild?.incrementalBuild,
      formatTime
    );

    printMetric(
      'Dev Server Startup',
      nextjsDx?.benchmarks?.devServer?.devServerStartup,
      angularDx?.benchmarks?.devServer?.devServerStartup,
      sveltekitDx?.benchmarks?.devServer?.devServerStartup,
      formatTime
    );

    printMetric(
      'Production Bundle Size',
      nextjsDx?.benchmarks?.bundleSize?.bundleSize,
      angularDx?.benchmarks?.bundleSize?.bundleSize,
      sveltekitDx?.benchmarks?.bundleSize?.bundleSize,
      (v) => `${v.toFixed(2)} MB`
    );
  } else {
    printHeader('Developer Experience');
    console.log(chalk.yellow('\n⚠ No DX benchmark data available'));
    console.log(chalk.gray('Run: npm run dx:benchmark'));
  }

  // Summary
  printHeader('Summary & Recommendations');

  console.log(chalk.cyan('\n🏆 Winners by Category:\n'));

  if (lighthouse?.frameworks) {
    const perfScores = Object.entries(lighthouse.frameworks).map(([name, data]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      score: data.performanceScore || 0
    })).sort((a, b) => b.score - a.score);

    console.log(chalk.green(`  Performance (Lighthouse): ${perfScores[0].name} (${(perfScores[0].score * 100).toFixed(0)}/100)`));
  }

  if (bundle?.frameworks) {
    const smallest = bundle.frameworks.reduce((min, fw) =>
      fw.totalSize < min.totalSize ? fw : min
    );
    console.log(chalk.green(`  Smallest Bundle: ${smallest.framework.charAt(0).toUpperCase() + smallest.framework.slice(1)} (${formatBytes(smallest.totalSize)})`));
  }

  if (dx?.results) {
    const fastestBuild = dx.results.reduce((min, r) => {
      const time = r.benchmarks?.coldBuild?.coldBuild || Infinity;
      const minTime = min.benchmarks?.coldBuild?.coldBuild || Infinity;
      return time < minTime ? r : min;
    });
    console.log(chalk.green(`  Fastest Build: ${fastestBuild.framework} (${formatTime(fastestBuild.benchmarks?.coldBuild?.coldBuild || 0)})`));

    const fastestDev = dx.results.reduce((min, r) => {
      const time = r.benchmarks?.devServer?.devServerStartup || Infinity;
      const minTime = min.benchmarks?.devServer?.devServerStartup || Infinity;
      return time < minTime ? r : min;
    });
    console.log(chalk.green(`  Fastest Dev Server: ${fastestDev.framework} (${formatTime(fastestDev.benchmarks?.devServer?.devServerStartup || 0)})`));
  }

  console.log(chalk.cyan('\n💡 Recommendations:\n'));
  console.log(chalk.white('  • For SEO-critical applications: Consider Next.js or SvelteKit (SSR/SSG)'));
  console.log(chalk.white('  • For enterprise applications: Consider Angular (comprehensive tooling)'));
  console.log(chalk.white('  • For performance-critical apps: Consider SvelteKit (smaller bundles)'));
  console.log(chalk.white('  • For large teams: Consider Next.js or Angular (mature ecosystems)'));

  console.log(chalk.cyan('\n📈 Next Steps:\n'));
  console.log(chalk.white('  1. Review detailed reports in reports/ directory'));
  console.log(chalk.white('  2. Run missing tests to get complete picture'));
  console.log(chalk.white('  3. View visual dashboard: npm run dashboard:serve'));
  console.log(chalk.white('  4. Generate markdown report: npm run report:generate'));

  console.log('\n' + chalk.bold.blue('='.repeat(60)) + '\n');
}

// Run comparison
compareAll();