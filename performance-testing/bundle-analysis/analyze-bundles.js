#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const chalk = require('chalk');

const PROJECTS = {
  nextjs: {
    path: '/home/willian/Repos/frontend-framework-perf/nextjs-pokedex',
    buildCommand: 'npm run build',
    distPath: '.next',
    analyzer: 'next-bundle-analyzer'
  },
  angular: {
    path: '/home/willian/Repos/frontend-framework-perf/angular-pokedex/frontend',
    buildCommand: 'npm run build:prod',
    distPath: 'dist',
    analyzer: 'webpack-bundle-analyzer'
  },
  sveltekit: {
    path: '/home/willian/Repos/frontend-framework-perf/sveltekit-pokedex',
    buildCommand: 'npm run build',
    distPath: '.svelte-kit',
    analyzer: 'vite-bundle-visualizer'
  }
};

function getDirectorySize(dirPath) {
  try {
    const output = execSync(`du -sb "${dirPath}"`, { encoding: 'utf8' });
    const size = parseInt(output.split('\t')[0]);
    return size;
  } catch (error) {
    console.error(`Error getting directory size: ${error.message}`);
    return 0;
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function analyzeJavaScriptBundles(distPath) {
  const jsFiles = [];

  function findJsFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory() && !file.startsWith('cache')) {
        findJsFiles(filePath);
      } else if (file.endsWith('.js') && !file.includes('LICENSE')) {
        jsFiles.push({
          path: filePath,
          size: stat.size,
          name: file
        });
      }
    }
  }

  if (fs.existsSync(distPath)) {
    findJsFiles(distPath);
  }

  return jsFiles.sort((a, b) => b.size - a.size);
}

function analyzeCSSBundles(distPath) {
  const cssFiles = [];

  function findCssFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory() && !file.startsWith('cache')) {
        findCssFiles(filePath);
      } else if (file.endsWith('.css')) {
        cssFiles.push({
          path: filePath,
          size: stat.size,
          name: file
        });
      }
    }
  }

  if (fs.existsSync(distPath)) {
    findCssFiles(distPath);
  }

  return cssFiles.sort((a, b) => b.size - a.size);
}

async function analyzeFramework(name, config) {
  console.log(chalk.blue(`\n📦 Analyzing ${name} bundles...`));

  const distPath = path.join(config.path, config.distPath);

  // Check if build exists
  if (!fs.existsSync(distPath)) {
    console.log(chalk.yellow(`⚠️  No build found for ${name}. Run build first.`));
    return null;
  }

  // Get total bundle size
  const totalSize = getDirectorySize(distPath);

  // Analyze JavaScript bundles
  const jsFiles = analyzeJavaScriptBundles(distPath);
  const totalJsSize = jsFiles.reduce((sum, file) => sum + file.size, 0);

  // Analyze CSS bundles
  const cssFiles = analyzeCSSBundles(distPath);
  const totalCssSize = cssFiles.reduce((sum, file) => sum + file.size, 0);

  const analysis = {
    framework: name,
    totalSize,
    jsSize: totalJsSize,
    cssSize: totalCssSize,
    otherSize: totalSize - totalJsSize - totalCssSize,
    largestJsFiles: jsFiles.slice(0, 5),
    largestCssFiles: cssFiles.slice(0, 3),
    timestamp: new Date().toISOString()
  };

  // Save individual analysis
  const reportPath = path.join(__dirname, `../reports/bundle-analysis/${name}-bundle.json`);
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(analysis, null, 2));

  return analysis;
}

function printComparison(analyses) {
  console.log(chalk.bold('\n📊 Bundle Size Comparison:\n'));

  const Table = require('cli-table3');
  const table = new Table({
    head: ['Metric', 'Next.js', 'Angular', 'SvelteKit', 'Winner'],
    colWidths: [25, 15, 15, 15, 15]
  });

  // Compare total sizes
  const metrics = [
    { key: 'totalSize', label: 'Total Build Size' },
    { key: 'jsSize', label: 'JavaScript Size' },
    { key: 'cssSize', label: 'CSS Size' },
    { key: 'otherSize', label: 'Other Assets' }
  ];

  metrics.forEach(metric => {
    const values = {};
    let smallestValue = Infinity;
    let winner = '';

    analyses.forEach(analysis => {
      if (analysis) {
        values[analysis.framework] = analysis[metric.key];
        if (analysis[metric.key] < smallestValue) {
          smallestValue = analysis[metric.key];
          winner = analysis.framework;
        }
      }
    });

    table.push([
      metric.label,
      values.nextjs ? formatBytes(values.nextjs) : 'N/A',
      values.angular ? formatBytes(values.angular) : 'N/A',
      values.sveltekit ? formatBytes(values.sveltekit) : 'N/A',
      chalk.green(winner)
    ]);
  });

  console.log(table.toString());

  // Show largest files
  console.log(chalk.bold('\n📁 Largest JavaScript Files:\n'));

  analyses.forEach(analysis => {
    if (analysis && analysis.largestJsFiles.length > 0) {
      console.log(chalk.cyan(`${analysis.framework}:`));
      analysis.largestJsFiles.slice(0, 3).forEach(file => {
        console.log(`  - ${file.name}: ${formatBytes(file.size)}`);
      });
      console.log();
    }
  });
}

async function main() {
  console.log(chalk.bold('🔍 Bundle Analysis Tool\n'));

  const analyses = [];

  for (const [name, config] of Object.entries(PROJECTS)) {
    const analysis = await analyzeFramework(name, config);
    if (analysis) {
      analyses.push(analysis);
    }
  }

  if (analyses.length > 0) {
    printComparison(analyses);

    // Save combined results
    const combinedReport = {
      timestamp: new Date().toISOString(),
      frameworks: analyses
    };

    const reportPath = path.join(__dirname, '../reports/bundle-analysis/combined-analysis.json');
    fs.writeFileSync(reportPath, JSON.stringify(combinedReport, null, 2));

    console.log(chalk.green('\n✨ Analysis complete! Results saved to reports/bundle-analysis/'));
  }
}

main().catch(console.error);