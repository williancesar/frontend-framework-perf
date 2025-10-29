#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const PROJECTS = {
  nextjs: {
    name: 'Next.js',
    path: '/home/willian/Repos/frontend-framework-perf/nextjs-pokedex',
    packageManager: 'npm',
    buildCommand: 'npm run build',
    devCommand: 'npm run dev',
    cleanCommand: 'rm -rf .next node_modules/.cache',
    installCommand: 'npm install'
  },
  angular: {
    name: 'Angular + NestJS',
    path: '/home/willian/Repos/frontend-framework-perf/angular-pokedex/frontend',
    packageManager: 'npm',
    buildCommand: 'npm run build:prod',
    devCommand: 'npm start',
    cleanCommand: 'rm -rf dist node_modules/.cache .angular',
    installCommand: 'npm install'
  },
  sveltekit: {
    name: 'SvelteKit',
    path: '/home/willian/Repos/frontend-framework-perf/sveltekit-pokedex',
    packageManager: 'npm',
    buildCommand: 'npm run build',
    devCommand: 'npm run dev',
    cleanCommand: 'rm -rf .svelte-kit build node_modules/.cache',
    installCommand: 'npm install'
  }
};

const REPORTS_DIR = path.join(__dirname, '../reports/dx-benchmarks');

function formatTime(ms) {
  if (ms < 1000) return `${ms}ms`;
  const seconds = (ms / 1000).toFixed(2);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = (seconds % 60).toFixed(0);
  return `${minutes}m ${remainingSeconds}s`;
}

function runCommand(command, cwd, description) {
  console.log(chalk.gray(`  Running: ${description}...`));
  const startTime = Date.now();

  try {
    execSync(command, {
      cwd,
      stdio: 'pipe',
      encoding: 'utf8'
    });
    const duration = Date.now() - startTime;
    console.log(chalk.green(`  ✓ Completed in ${formatTime(duration)}`));
    return { success: true, duration };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.log(chalk.red(`  ✗ Failed after ${formatTime(duration)}`));
    return { success: false, duration, error: error.message };
  }
}

async function benchmarkColdBuild(name, config) {
  console.log(chalk.blue(`\n🏗️  Cold Build Benchmark - ${name}`));

  // Clean build artifacts and cache
  runCommand(config.cleanCommand, config.path, 'Cleaning build artifacts');

  // Run cold build
  const result = runCommand(config.buildCommand, config.path, 'Cold build');

  return {
    coldBuild: result.duration,
    success: result.success
  };
}

async function benchmarkIncrementalBuild(name, config) {
  console.log(chalk.blue(`\n📦 Incremental Build Benchmark - ${name}`));

  // Make a small change to a file
  const testFilePath = path.join(config.path, 'test-change.txt');
  fs.writeFileSync(testFilePath, `Test change at ${new Date().toISOString()}`);

  // Run incremental build
  const result = runCommand(config.buildCommand, config.path, 'Incremental build');

  // Clean up test file
  if (fs.existsSync(testFilePath)) {
    fs.unlinkSync(testFilePath);
  }

  return {
    incrementalBuild: result.duration,
    success: result.success
  };
}

async function benchmarkInstallTime(name, config) {
  console.log(chalk.blue(`\n📥 Install Time Benchmark - ${name}`));

  // Remove node_modules
  const nodeModulesPath = path.join(config.path, 'node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    console.log(chalk.gray('  Removing node_modules...'));
    execSync(`rm -rf "${nodeModulesPath}"`, { cwd: config.path, stdio: 'pipe' });
  }

  // Run install
  const result = runCommand(config.installCommand, config.path, 'Installing dependencies');

  return {
    installTime: result.duration,
    success: result.success
  };
}

async function measureDevServerStartup(name, config) {
  console.log(chalk.blue(`\n🚀 Dev Server Startup Benchmark - ${name}`));

  const startupTimes = [];

  for (let i = 0; i < 3; i++) {
    console.log(chalk.gray(`  Attempt ${i + 1}/3...`));

    const startTime = Date.now();
    const child = require('child_process').spawn(config.packageManager, ['run', 'dev'], {
      cwd: config.path,
      stdio: 'pipe',
      detached: true
    });

    let serverReady = false;
    let serverStartTime = 0;

    const timeout = setTimeout(() => {
      if (!serverReady) {
        process.kill(-child.pid);
      }
    }, 60000); // 1 minute timeout

    await new Promise((resolve) => {
      child.stdout.on('data', (data) => {
        const output = data.toString();

        // Check for ready indicators
        if (!serverReady && (
          output.includes('ready') ||
          output.includes('started') ||
          output.includes('compiled') ||
          output.includes('Local:') ||
          output.includes('http://localhost')
        )) {
          serverReady = true;
          serverStartTime = Date.now() - startTime;
          clearTimeout(timeout);

          // Kill the dev server
          try {
            process.kill(-child.pid, 'SIGTERM');
          } catch (e) {
            // Server might already be killed
          }

          resolve();
        }
      });

      child.stderr.on('data', (data) => {
        // Some frameworks output to stderr
        const output = data.toString();
        if (!serverReady && (
          output.includes('ready') ||
          output.includes('started') ||
          output.includes('compiled')
        )) {
          serverReady = true;
          serverStartTime = Date.now() - startTime;
          clearTimeout(timeout);

          try {
            process.kill(-child.pid, 'SIGTERM');
          } catch (e) {
            // Server might already be killed
          }

          resolve();
        }
      });

      child.on('close', () => {
        clearTimeout(timeout);
        resolve();
      });
    });

    if (serverReady) {
      startupTimes.push(serverStartTime);
      console.log(chalk.green(`  ✓ Dev server ready in ${formatTime(serverStartTime)}`));
    } else {
      console.log(chalk.yellow(`  ⚠ Dev server did not start within timeout`));
    }

    // Wait a bit before next attempt
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  const avgStartupTime = startupTimes.length > 0
    ? startupTimes.reduce((a, b) => a + b, 0) / startupTimes.length
    : 0;

  return {
    devServerStartup: Math.round(avgStartupTime),
    attempts: startupTimes.length,
    allTimes: startupTimes
  };
}

async function analyzeBundleSize(name, config) {
  console.log(chalk.blue(`\n📊 Bundle Size Analysis - ${name}`));

  // Run build if not exists
  const buildCommand = config.buildCommand;
  runCommand(buildCommand, config.path, 'Building for analysis');

  // Find build directory
  let buildDir = null;
  if (fs.existsSync(path.join(config.path, 'dist'))) {
    buildDir = path.join(config.path, 'dist');
  } else if (fs.existsSync(path.join(config.path, '.next'))) {
    buildDir = path.join(config.path, '.next');
  } else if (fs.existsSync(path.join(config.path, 'build'))) {
    buildDir = path.join(config.path, 'build');
  }

  if (!buildDir) {
    return { bundleSize: 0, error: 'Build directory not found' };
  }

  // Get total size
  try {
    const output = execSync(`du -sb "${buildDir}"`, { encoding: 'utf8' });
    const sizeInBytes = parseInt(output.split('\t')[0]);
    const sizeInMB = (sizeInBytes / 1024 / 1024).toFixed(2);

    console.log(chalk.green(`  ✓ Bundle size: ${sizeInMB} MB`));

    return {
      bundleSize: parseFloat(sizeInMB),
      bundleSizeBytes: sizeInBytes
    };
  } catch (error) {
    return { bundleSize: 0, error: error.message };
  }
}

async function benchmarkFramework(name, config) {
  console.log(chalk.bold(`\n${'='.repeat(50)}`));
  console.log(chalk.bold(`📊 Benchmarking ${name}`));
  console.log(chalk.bold(`${'='.repeat(50)}`));

  const results = {
    framework: name,
    timestamp: new Date().toISOString(),
    benchmarks: {}
  };

  // Run benchmarks
  try {
    const coldBuild = await benchmarkColdBuild(name, config);
    results.benchmarks.coldBuild = coldBuild;

    const incrementalBuild = await benchmarkIncrementalBuild(name, config);
    results.benchmarks.incrementalBuild = incrementalBuild;

    const devServer = await measureDevServerStartup(name, config);
    results.benchmarks.devServer = devServer;

    const bundleSize = await analyzeBundleSize(name, config);
    results.benchmarks.bundleSize = bundleSize;

    // Skip install time benchmark as it takes too long
    // Uncomment if needed:
    // const installTime = await benchmarkInstallTime(name, config);
    // results.benchmarks.installTime = installTime;

  } catch (error) {
    console.error(chalk.red(`Error benchmarking ${name}:`), error);
    results.error = error.message;
  }

  return results;
}

function printComparison(results) {
  console.log(chalk.bold('\n\n📊 Developer Experience Comparison\n'));

  const Table = require('cli-table3');
  const table = new Table({
    head: ['Metric', 'Next.js', 'Angular', 'SvelteKit', 'Winner'],
    colWidths: [25, 15, 15, 15, 15]
  });

  const metrics = [
    { key: 'coldBuild.coldBuild', label: 'Cold Build', format: formatTime, lower: true },
    { key: 'incrementalBuild.incrementalBuild', label: 'Incremental Build', format: formatTime, lower: true },
    { key: 'devServer.devServerStartup', label: 'Dev Server Startup', format: formatTime, lower: true },
    { key: 'bundleSize.bundleSize', label: 'Bundle Size (MB)', format: (v) => `${v} MB`, lower: true }
  ];

  metrics.forEach(metric => {
    const values = {};
    let bestValue = metric.lower ? Infinity : -Infinity;
    let winner = '';

    results.forEach(result => {
      const keys = metric.key.split('.');
      let value = result.benchmarks;
      for (const key of keys) {
        value = value?.[key];
      }

      if (value !== undefined && value !== null && value !== 0) {
        values[result.framework] = value;
        if (metric.lower ? value < bestValue : value > bestValue) {
          bestValue = value;
          winner = result.framework;
        }
      }
    });

    table.push([
      metric.label,
      values['Next.js'] !== undefined ? metric.format(values['Next.js']) : 'N/A',
      values['Angular + NestJS'] !== undefined ? metric.format(values['Angular + NestJS']) : 'N/A',
      values['SvelteKit'] !== undefined ? metric.format(values['SvelteKit']) : 'N/A',
      chalk.green(winner || 'N/A')
    ]);
  });

  console.log(table.toString());
}

async function main() {
  console.log(chalk.bold('🔧 Developer Experience Benchmark Suite\n'));

  // Ensure reports directory exists
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }

  const allResults = [];

  for (const [key, config] of Object.entries(PROJECTS)) {
    const result = await benchmarkFramework(config.name, config);
    allResults.push(result);

    // Save individual results
    const reportPath = path.join(REPORTS_DIR, `${key}-benchmark.json`);
    fs.writeFileSync(reportPath, JSON.stringify(result, null, 2));
  }

  // Print comparison
  if (allResults.length > 0) {
    printComparison(allResults);

    // Save combined results
    const combinedReport = {
      timestamp: new Date().toISOString(),
      results: allResults
    };

    const reportPath = path.join(REPORTS_DIR, 'combined-benchmarks.json');
    fs.writeFileSync(reportPath, JSON.stringify(combinedReport, null, 2));

    console.log(chalk.green('\n✨ All benchmarks completed! Results saved to reports/dx-benchmarks/'));
  }
}

main().catch(console.error);