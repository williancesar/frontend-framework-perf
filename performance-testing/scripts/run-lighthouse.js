#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const FRAMEWORKS = [
  { name: 'nextjs', port: 3000, config: 'lighthouse/configs/nextjs.json' },
  { name: 'angular', port: 4200, config: 'lighthouse/configs/angular.json' },
  { name: 'sveltekit', port: 5000, config: 'lighthouse/configs/sveltekit.json' }
];

const REPORTS_DIR = path.join(__dirname, '../reports/lighthouse');

// Ensure reports directory exists
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

async function checkServerRunning(url) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch (error) {
    return false;
  }
}

async function runLighthouse(framework) {
  console.log(chalk.blue(`\n🔍 Running Lighthouse tests for ${framework.name}...`));

  // Check if server is running
  const isRunning = await checkServerRunning(`http://localhost:${framework.port}`);
  if (!isRunning) {
    console.log(chalk.yellow(`⚠️  ${framework.name} server is not running on port ${framework.port}`));
    console.log(chalk.gray(`   Please start the server before running tests`));
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputDir = path.join(REPORTS_DIR, `${framework.name}-${timestamp}`);

  try {
    // Run Lighthouse CI
    execSync(`npx lhci collect --config=${framework.config}`, {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });

    // Run assertions
    execSync(`npx lhci assert --config=${framework.config}`, {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });

    console.log(chalk.green(`✅ ${framework.name} tests completed`));

    // Parse and return results
    const resultsPath = path.join(REPORTS_DIR, `${framework.name}-latest.json`);
    if (fs.existsSync(resultsPath)) {
      return JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
    }
  } catch (error) {
    console.error(chalk.red(`❌ Error running Lighthouse for ${framework.name}:`), error.message);
    return null;
  }
}

async function compareResults(results) {
  console.log(chalk.bold('\n📊 Performance Comparison:\n'));

  const metrics = [
    { key: 'first-contentful-paint', label: 'First Contentful Paint', unit: 'ms' },
    { key: 'largest-contentful-paint', label: 'Largest Contentful Paint', unit: 'ms' },
    { key: 'total-blocking-time', label: 'Total Blocking Time', unit: 'ms' },
    { key: 'cumulative-layout-shift', label: 'Cumulative Layout Shift', unit: '' },
    { key: 'speed-index', label: 'Speed Index', unit: 'ms' },
    { key: 'interactive', label: 'Time to Interactive', unit: 'ms' }
  ];

  const Table = require('cli-table3');
  const table = new Table({
    head: ['Metric', 'Next.js', 'Angular', 'SvelteKit', 'Winner'],
    colWidths: [30, 15, 15, 15, 15]
  });

  metrics.forEach(metric => {
    const values = {};
    let bestValue = Infinity;
    let winner = '';

    FRAMEWORKS.forEach(fw => {
      if (results[fw.name] && results[fw.name][metric.key]) {
        const value = results[fw.name][metric.key];
        values[fw.name] = value;
        if (value < bestValue) {
          bestValue = value;
          winner = fw.name;
        }
      }
    });

    table.push([
      metric.label,
      values.nextjs ? `${values.nextjs}${metric.unit}` : 'N/A',
      values.angular ? `${values.angular}${metric.unit}` : 'N/A',
      values.sveltekit ? `${values.sveltekit}${metric.unit}` : 'N/A',
      chalk.green(winner)
    ]);
  });

  console.log(table.toString());
}

async function main() {
  console.log(chalk.bold('🚀 Lighthouse Performance Testing Suite\n'));

  const results = {};

  for (const framework of FRAMEWORKS) {
    const result = await runLighthouse(framework);
    if (result) {
      results[framework.name] = result;
    }
  }

  if (Object.keys(results).length > 0) {
    await compareResults(results);

    // Save combined results
    const combinedResults = {
      timestamp: new Date().toISOString(),
      frameworks: results
    };

    fs.writeFileSync(
      path.join(REPORTS_DIR, 'combined-results.json'),
      JSON.stringify(combinedResults, null, 2)
    );

    console.log(chalk.green('\n✨ All tests completed! Results saved to reports/lighthouse/'));
  } else {
    console.log(chalk.red('\n❌ No tests were completed successfully'));
  }
}

main().catch(console.error);