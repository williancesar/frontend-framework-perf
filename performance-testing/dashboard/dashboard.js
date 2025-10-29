// Performance Dashboard JavaScript

let performanceData = {
  lighthouse: null,
  bundle: null,
  loadTests: null,
  runtime: null,
  dx: null
};

// Load all performance data
async function loadData() {
  document.getElementById('loading').style.display = 'block';
  document.getElementById('dashboard').style.display = 'none';

  try {
    // Load Lighthouse data
    performanceData.lighthouse = await loadJSON('../reports/lighthouse/combined-results.json');

    // Load Bundle analysis
    performanceData.bundle = await loadJSON('../reports/bundle-analysis/combined-analysis.json');

    // Load k6 load tests
    performanceData.loadTests = await loadK6Results();

    // Load runtime tests
    performanceData.runtime = await loadRuntimeResults();

    // Load DX benchmarks
    performanceData.dx = await loadJSON('../reports/dx-benchmarks/combined-benchmarks.json');

    // Update dashboard
    updateDashboard();

    document.getElementById('lastUpdated').textContent = `Last updated: ${new Date().toLocaleString()}`;
    document.getElementById('loading').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
  } catch (error) {
    console.error('Error loading data:', error);
    document.getElementById('loading').innerHTML = `
      <p>Error loading performance data</p>
      <p style="font-size: 0.9em; margin-top: 10px;">Make sure to run the performance tests first</p>
      <button onclick="loadData()" style="margin-top: 20px;">Retry</button>
    `;
  }
}

async function loadJSON(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Failed to load ${path}`);
    return await response.json();
  } catch (error) {
    console.warn(`Could not load ${path}:`, error.message);
    return null;
  }
}

async function loadK6Results() {
  // Load latest k6 results for each framework
  const frameworks = ['nextjs', 'angular', 'sveltekit'];
  const results = {};

  for (const framework of frameworks) {
    try {
      const files = await fetch(`../reports/k6/`)
        .then(r => r.text())
        .catch(() => null);

      if (files) {
        // In a real scenario, we'd parse the directory listing
        // For now, we'll try to load a specific pattern
        const result = await loadJSON(`../reports/k6/${framework}-load-latest.json`);
        if (result) results[framework] = result;
      }
    } catch (error) {
      console.warn(`Could not load k6 results for ${framework}`);
    }
  }

  return Object.keys(results).length > 0 ? results : null;
}

async function loadRuntimeResults() {
  const frameworks = ['nextjs-chromium', 'angular-chromium', 'sveltekit-chromium'];
  const results = {};

  for (const framework of frameworks) {
    try {
      const scroll = await loadJSON(`../reports/runtime/${framework}-scroll.json`);
      const input = await loadJSON(`../reports/runtime/${framework}-input.json`);
      const memory = await loadJSON(`../reports/runtime/${framework}-memory.json`);

      results[framework] = {
        scroll: scroll?.metrics,
        input: input?.metrics,
        memory: memory?.metrics
      };
    } catch (error) {
      console.warn(`Could not load runtime results for ${framework}`);
    }
  }

  return Object.keys(results).length > 0 ? results : null;
}

function updateDashboard() {
  updateWebVitalsChart();
  updateMetricComparisons();
  updateBundleSizeChart();
  updateAPIPerformanceChart();
  updateDXChart();
  updateSummaryTable();
}

function updateWebVitalsChart() {
  const ctx = document.getElementById('webVitalsChart');
  if (!ctx || !performanceData.lighthouse) return;

  const data = extractLighthouseMetrics();

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['FCP (ms)', 'LCP (ms)', 'TBT (ms)', 'CLS (×100)', 'Speed Index'],
      datasets: [
        {
          label: 'Next.js',
          data: [
            data.nextjs?.fcp || 0,
            data.nextjs?.lcp || 0,
            data.nextjs?.tbt || 0,
            (data.nextjs?.cls || 0) * 100,
            data.nextjs?.speedIndex || 0
          ],
          backgroundColor: 'rgba(0, 0, 0, 0.8)'
        },
        {
          label: 'Angular',
          data: [
            data.angular?.fcp || 0,
            data.angular?.lcp || 0,
            data.angular?.tbt || 0,
            (data.angular?.cls || 0) * 100,
            data.angular?.speedIndex || 0
          ],
          backgroundColor: 'rgba(221, 0, 49, 0.8)'
        },
        {
          label: 'SvelteKit',
          data: [
            data.sveltekit?.fcp || 0,
            data.sveltekit?.lcp || 0,
            data.sveltekit?.tbt || 0,
            (data.sveltekit?.cls || 0) * 100,
            data.sveltekit?.speedIndex || 0
          ],
          backgroundColor: 'rgba(255, 62, 0, 0.8)'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Value'
          }
        }
      }
    }
  });
}

function updateMetricComparisons() {
  const metrics = {
    fcp: { name: 'FCP', container: 'fcpComparison', unit: 'ms' },
    lcp: { name: 'LCP', container: 'lcpComparison', unit: 'ms' },
    tti: { name: 'TTI', container: 'ttiComparison', unit: 'ms' },
    tbt: { name: 'TBT', container: 'tbtComparison', unit: 'ms' }
  };

  const data = extractLighthouseMetrics();

  Object.entries(metrics).forEach(([key, config]) => {
    const container = document.getElementById(config.container);
    if (!container) return;

    const frameworks = [
      { name: 'Next.js', key: 'nextjs', color: 'nextjs' },
      { name: 'Angular', key: 'angular', color: 'angular' },
      { name: 'SvelteKit', key: 'sveltekit', color: 'sveltekit' }
    ];

    const values = frameworks.map(fw => ({
      ...fw,
      value: data[fw.key]?.[key] || 0
    }));

    const maxValue = Math.max(...values.map(v => v.value));
    const minValue = Math.min(...values.filter(v => v.value > 0).map(v => v.value));

    container.innerHTML = values.map(fw => `
      <div class="framework-bar">
        <div class="framework-name">${fw.name}</div>
        <div class="bar-container">
          <div class="bar-fill ${fw.color}" style="width: ${(fw.value / maxValue * 100)}%">
            ${fw.value}${config.unit}
          </div>
        </div>
        ${fw.value === minValue && fw.value > 0 ? '<span class="winner-badge">Winner</span>' : ''}
      </div>
    `).join('');
  });
}

function updateBundleSizeChart() {
  const ctx = document.getElementById('bundleSizeChart');
  if (!ctx || !performanceData.bundle) return;

  const frameworks = performanceData.bundle.frameworks || [];

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: frameworks.map(f => f.framework),
      datasets: [
        {
          label: 'JavaScript (MB)',
          data: frameworks.map(f => (f.jsSize / 1024 / 1024).toFixed(2)),
          backgroundColor: 'rgba(255, 206, 86, 0.8)'
        },
        {
          label: 'CSS (MB)',
          data: frameworks.map(f => (f.cssSize / 1024 / 1024).toFixed(2)),
          backgroundColor: 'rgba(54, 162, 235, 0.8)'
        },
        {
          label: 'Other (MB)',
          data: frameworks.map(f => (f.otherSize / 1024 / 1024).toFixed(2)),
          backgroundColor: 'rgba(201, 203, 207, 0.8)'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: { stacked: true },
        y: {
          stacked: true,
          beginAtZero: true,
          title: {
            display: true,
            text: 'Size (MB)'
          }
        }
      }
    }
  });
}

function updateAPIPerformanceChart() {
  const ctx = document.getElementById('apiPerformanceChart');
  if (!ctx || !performanceData.loadTests) return;

  const frameworks = Object.keys(performanceData.loadTests);
  const data = frameworks.map(fw => {
    const metrics = performanceData.loadTests[fw]?.metrics;
    return metrics?.http_req_duration?.values?.['p(95)'] || 0;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: frameworks.map(fw => fw.charAt(0).toUpperCase() + fw.slice(1)),
      datasets: [{
        label: 'P95 Response Time (ms)',
        data: data,
        backgroundColor: [
          'rgba(0, 0, 0, 0.8)',
          'rgba(221, 0, 49, 0.8)',
          'rgba(255, 62, 0, 0.8)'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Time (ms)'
          }
        }
      }
    }
  });
}

function updateDXChart() {
  const ctx = document.getElementById('dxChart');
  if (!ctx || !performanceData.dx) return;

  const results = performanceData.dx.results || [];

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Cold Build (s)', 'Incremental Build (s)', 'Dev Server Startup (s)', 'Bundle Size (MB)'],
      datasets: results.map((result, index) => ({
        label: result.framework,
        data: [
          (result.benchmarks?.coldBuild?.coldBuild || 0) / 1000,
          (result.benchmarks?.incrementalBuild?.incrementalBuild || 0) / 1000,
          (result.benchmarks?.devServer?.devServerStartup || 0) / 1000,
          result.benchmarks?.bundleSize?.bundleSize || 0
        ],
        backgroundColor: [
          'rgba(0, 0, 0, 0.8)',
          'rgba(221, 0, 49, 0.8)',
          'rgba(255, 62, 0, 0.8)'
        ][index]
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Time (s) / Size (MB)'
          }
        }
      }
    }
  });
}

function updateSummaryTable() {
  const tbody = document.getElementById('summaryTableBody');
  if (!tbody) return;

  const data = extractLighthouseMetrics();
  const bundle = performanceData.bundle?.frameworks || [];

  const rows = [
    {
      metric: 'Performance Score',
      nextjs: data.nextjs?.score || 'N/A',
      angular: data.angular?.score || 'N/A',
      sveltekit: data.sveltekit?.score || 'N/A',
      format: (v) => v === 'N/A' ? v : `${(v * 100).toFixed(0)}/100`
    },
    {
      metric: 'First Contentful Paint',
      nextjs: data.nextjs?.fcp || 0,
      angular: data.angular?.fcp || 0,
      sveltekit: data.sveltekit?.fcp || 0,
      format: (v) => `${v}ms`,
      lower: true
    },
    {
      metric: 'Largest Contentful Paint',
      nextjs: data.nextjs?.lcp || 0,
      angular: data.angular?.lcp || 0,
      sveltekit: data.sveltekit?.lcp || 0,
      format: (v) => `${v}ms`,
      lower: true
    },
    {
      metric: 'Total Bundle Size',
      nextjs: bundle.find(f => f.framework === 'nextjs')?.totalSize || 0,
      angular: bundle.find(f => f.framework === 'angular')?.totalSize || 0,
      sveltekit: bundle.find(f => f.framework === 'sveltekit')?.totalSize || 0,
      format: (v) => `${(v / 1024 / 1024).toFixed(2)} MB`,
      lower: true
    }
  ];

  tbody.innerHTML = rows.map(row => {
    const values = [row.nextjs, row.angular, row.sveltekit];
    const numericValues = values.filter(v => typeof v === 'number' && v > 0);
    const bestValue = row.lower
      ? Math.min(...numericValues)
      : Math.max(...numericValues);

    const winner = row.nextjs === bestValue ? 'Next.js' :
                   row.angular === bestValue ? 'Angular' :
                   row.sveltekit === bestValue ? 'SvelteKit' : 'N/A';

    return `
      <tr>
        <td><strong>${row.metric}</strong></td>
        <td>${row.format(row.nextjs)}</td>
        <td>${row.format(row.angular)}</td>
        <td>${row.format(row.sveltekit)}</td>
        <td><strong>${winner}</strong></td>
      </tr>
    `;
  }).join('');
}

function extractLighthouseMetrics() {
  if (!performanceData.lighthouse?.frameworks) return {};

  const frameworks = performanceData.lighthouse.frameworks;
  const result = {};

  Object.entries(frameworks).forEach(([key, data]) => {
    // Extract relevant metrics from Lighthouse data
    result[key] = {
      score: data.performanceScore || 0,
      fcp: data['first-contentful-paint'] || 0,
      lcp: data['largest-contentful-paint'] || 0,
      tbt: data['total-blocking-time'] || 0,
      cls: data['cumulative-layout-shift'] || 0,
      tti: data['interactive'] || 0,
      speedIndex: data['speed-index'] || 0
    };
  });

  return result;
}

function exportToCSV() {
  const data = extractLighthouseMetrics();
  const bundle = performanceData.bundle?.frameworks || [];

  let csv = 'Metric,Next.js,Angular,SvelteKit\n';
  csv += `Performance Score,${data.nextjs?.score || 0},${data.angular?.score || 0},${data.sveltekit?.score || 0}\n`;
  csv += `FCP (ms),${data.nextjs?.fcp || 0},${data.angular?.fcp || 0},${data.sveltekit?.fcp || 0}\n`;
  csv += `LCP (ms),${data.nextjs?.lcp || 0},${data.angular?.lcp || 0},${data.sveltekit?.lcp || 0}\n`;
  csv += `TBT (ms),${data.nextjs?.tbt || 0},${data.angular?.tbt || 0},${data.sveltekit?.tbt || 0}\n`;

  downloadFile('performance-comparison.csv', csv, 'text/csv');
}

function exportToJSON() {
  const json = JSON.stringify(performanceData, null, 2);
  downloadFile('performance-data.json', json, 'application/json');
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Load data on page load
window.addEventListener('DOMContentLoaded', loadData);