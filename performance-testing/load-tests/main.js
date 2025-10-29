import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { FRAMEWORKS, SCENARIOS, TEST_DATA } from './config.js';

// Custom metrics
const errorRate = new Rate('errors');
const apiDuration = new Trend('api_duration', true);
const pageDuration = new Trend('page_duration', true);
const searchDuration = new Trend('search_duration', true);

// Get test configuration from environment variables
const FRAMEWORK = __ENV.FRAMEWORK || 'nextjs';
const SCENARIO = __ENV.SCENARIO || 'load';
const framework = FRAMEWORKS[FRAMEWORK];

// Export test options
export const options = {
  scenarios: {
    [SCENARIO]: SCENARIOS[SCENARIO]
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)']
};

// Utility function to select random item from array
function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Test scenarios
export default function () {
  // Test 1: Homepage load
  group('Homepage Performance', () => {
    const res = http.get(framework.baseUrl, {
      tags: { name: 'homepage' }
    });

    check(res, {
      'Homepage status is 200': (r) => r.status === 200,
      'Homepage load time < 1s': (r) => r.timings.duration < 1000,
      'Homepage has content': (r) => r.body && r.body.length > 0
    }) || errorRate.add(1);

    pageDuration.add(res.timings.duration);
    sleep(1);
  });

  // Test 2: API - Get Pokemon list
  group('API - Pokemon List', () => {
    const res = http.get(`${framework.apiBaseUrl}/pokemon?limit=20&offset=0`, {
      tags: { name: 'api-list' }
    });

    check(res, {
      'API list status is 200': (r) => r.status === 200,
      'API list response < 500ms': (r) => r.timings.duration < 500,
      'API list has data': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.results && body.results.length > 0;
        } catch (e) {
          return false;
        }
      }
    }) || errorRate.add(1);

    apiDuration.add(res.timings.duration);
    sleep(0.5);
  });

  // Test 3: API - Get specific Pokemon
  group('API - Pokemon Detail', () => {
    const pokemonId = randomItem(TEST_DATA.pokemonIds);
    const res = http.get(`${framework.apiBaseUrl}/pokemon/${pokemonId}`, {
      tags: { name: 'api-detail' }
    });

    check(res, {
      'Pokemon detail status is 200': (r) => r.status === 200,
      'Pokemon detail response < 500ms': (r) => r.timings.duration < 500,
      'Pokemon detail has data': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.id && body.name;
        } catch (e) {
          return false;
        }
      }
    }) || errorRate.add(1);

    apiDuration.add(res.timings.duration);
    sleep(0.5);
  });

  // Test 4: Pokemon detail page (SSR)
  group('Pokemon Detail Page', () => {
    const pokemonId = randomItem(TEST_DATA.pokemonIds);
    const res = http.get(`${framework.baseUrl}/pokemon/${pokemonId}`, {
      tags: { name: 'detail-page' }
    });

    check(res, {
      'Detail page status is 200': (r) => r.status === 200,
      'Detail page load time < 1.5s': (r) => r.timings.duration < 1500,
      'Detail page has content': (r) => r.body && r.body.includes('pokemon')
    }) || errorRate.add(1);

    pageDuration.add(res.timings.duration);
    sleep(1);
  });

  // Test 5: Search functionality
  group('Search Performance', () => {
    const query = randomItem(TEST_DATA.searchQueries);
    const res = http.get(`${framework.apiBaseUrl}/pokemon/search?q=${query}`, {
      tags: { name: 'search' }
    });

    check(res, {
      'Search status is 200': (r) => r.status === 200,
      'Search response < 300ms': (r) => r.timings.duration < 300,
      'Search returns results': (r) => {
        try {
          const body = JSON.parse(r.body);
          return Array.isArray(body) || (body.results && Array.isArray(body.results));
        } catch (e) {
          return false;
        }
      }
    }) || errorRate.add(1);

    searchDuration.add(res.timings.duration);
    sleep(0.5);
  });

  // Test 6: Concurrent requests
  group('Concurrent Requests', () => {
    const requests = {
      'list': {
        method: 'GET',
        url: `${framework.apiBaseUrl}/pokemon?limit=10`
      },
      'detail1': {
        method: 'GET',
        url: `${framework.apiBaseUrl}/pokemon/25`
      },
      'detail2': {
        method: 'GET',
        url: `${framework.apiBaseUrl}/pokemon/1`
      },
      'search': {
        method: 'GET',
        url: `${framework.apiBaseUrl}/pokemon/search?q=pika`
      }
    };

    const responses = http.batch(requests);

    Object.keys(responses).forEach(key => {
      check(responses[key], {
        [`${key} concurrent status is 200`]: (r) => r.status === 200
      }) || errorRate.add(1);
    });

    sleep(1);
  });

  // Test 7: Error handling
  group('Error Handling', () => {
    const invalidId = randomItem(TEST_DATA.invalidIds);
    const res = http.get(`${framework.apiBaseUrl}/pokemon/${invalidId}`, {
      tags: { name: 'error-handling' }
    });

    check(res, {
      'Invalid request returns 404': (r) => r.status === 404,
      'Error response is fast < 200ms': (r) => r.timings.duration < 200
    });

    sleep(0.5);
  });

  // Test 8: Static assets (if applicable)
  if (framework.hasSSR) {
    group('Static Assets', () => {
      const res = http.get(`${framework.baseUrl}/_next/static/css/app.css`, {
        tags: { name: 'static-assets' }
      });

      // Don't fail if static assets path is different
      if (res.status === 200) {
        check(res, {
          'Static asset loads < 100ms': (r) => r.timings.duration < 100,
          'Static asset is cacheable': (r) => r.headers['Cache-Control'] !== undefined
        });
      }

      sleep(0.5);
    });
  }
}

// Custom summary handler
export function handleSummary(data) {
  const frameworkName = FRAMEWORKS[FRAMEWORK].name;
  const timestamp = new Date().toISOString();

  // Console output
  console.log(`\n========================================`);
  console.log(`Performance Test Results: ${frameworkName}`);
  console.log(`Scenario: ${SCENARIO.toUpperCase()}`);
  console.log(`========================================\n`);

  // Save results to file
  const results = {
    framework: frameworkName,
    scenario: SCENARIO,
    timestamp: timestamp,
    metrics: data.metrics,
    thresholds: data.thresholds || {}
  };

  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    [`reports/k6/${FRAMEWORK}-${SCENARIO}-${Date.now()}.json`]: JSON.stringify(results, null, 2)
  };
}

// Helper function for text summary
function textSummary(data, options) {
  let summary = '';

  // Add key metrics
  if (data.metrics) {
    summary += 'Key Metrics:\n';
    summary += `  - HTTP requests: ${data.metrics.http_reqs?.values?.count || 0}\n`;
    summary += `  - Failed requests: ${data.metrics.http_req_failed?.values?.rate?.toFixed(2) || 0}%\n`;
    summary += `  - Avg response time: ${data.metrics.http_req_duration?.values?.avg?.toFixed(0) || 0}ms\n`;
    summary += `  - P95 response time: ${data.metrics.http_req_duration?.values['p(95)']?.toFixed(0) || 0}ms\n`;
    summary += `  - P99 response time: ${data.metrics.http_req_duration?.values['p(99)']?.toFixed(0) || 0}ms\n`;
  }

  return summary;
}