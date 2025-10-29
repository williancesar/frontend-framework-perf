import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Input Latency', () => {
  let performanceResults = {
    framework: '',
    timestamp: new Date().toISOString(),
    metrics: {}
  };

  test.beforeEach(async ({ page }, testInfo) => {
    performanceResults.framework = testInfo.project.name;
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('measure search input responsiveness', async ({ page }) => {
    // Find search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search"], input[name*="search"]').first();

    if (await searchInput.count() === 0) {
      console.log('No search input found, skipping test');
      test.skip();
      return;
    }

    await searchInput.click();

    // Measure input latency
    const testStrings = ['pikachu', 'charizard', 'bulbasaur', 'squirtle'];
    const inputLatencies = [];

    for (const testString of testStrings) {
      await searchInput.clear();
      await page.waitForTimeout(100);

      const startTime = Date.now();

      // Type character by character
      for (const char of testString) {
        const charStartTime = Date.now();
        await searchInput.type(char, { delay: 0 });

        // Wait for input to be reflected
        await page.waitForFunction(
          (expectedChar) => {
            const input = document.querySelector('input[type="search"], input[placeholder*="Search"], input[name*="search"]');
            return input && input.value.includes(expectedChar);
          },
          char,
          { timeout: 1000 }
        );

        const charEndTime = Date.now();
        inputLatencies.push(charEndTime - charStartTime);
      }

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Wait for search results
      await page.waitForTimeout(500);
    }

    // Calculate metrics
    const avgLatency = inputLatencies.reduce((a, b) => a + b, 0) / inputLatencies.length;
    const maxLatency = Math.max(...inputLatencies);
    const minLatency = Math.min(...inputLatencies);
    const p95Latency = inputLatencies.sort((a, b) => a - b)[Math.floor(inputLatencies.length * 0.95)];

    performanceResults.metrics.inputLatency = {
      avgLatency: Math.round(avgLatency),
      minLatency: Math.round(minLatency),
      maxLatency: Math.round(maxLatency),
      p95Latency: Math.round(p95Latency),
      totalKeystrokes: inputLatencies.length,
      slowInputs: inputLatencies.filter(l => l > 50).length
    };

    // Good input latency is < 50ms
    expect(avgLatency).toBeLessThan(100);
    expect(p95Latency).toBeLessThan(150);

    console.log(`Input Latency - ${performanceResults.framework}:`, performanceResults.metrics.inputLatency);
  });

  test('measure search debouncing and API calls', async ({ page }) => {
    // Monitor network requests
    const apiCalls = [];
    page.on('request', request => {
      if (request.url().includes('search') || request.url().includes('pokemon')) {
        apiCalls.push({
          url: request.url(),
          timestamp: Date.now()
        });
      }
    });

    const searchInput = page.locator('input[type="search"], input[placeholder*="Search"], input[name*="search"]').first();

    if (await searchInput.count() === 0) {
      console.log('No search input found, skipping test');
      test.skip();
      return;
    }

    await searchInput.click();

    // Type rapidly to test debouncing
    const startTime = Date.now();
    await searchInput.type('pikachu', { delay: 50 });
    await page.waitForTimeout(1000); // Wait for debounce

    const endTime = Date.now();

    // Count API calls made during typing
    const callsDuringTyping = apiCalls.filter(
      call => call.timestamp >= startTime && call.timestamp <= endTime
    );

    performanceResults.metrics.searchDebounce = {
      totalAPICalls: callsDuringTyping.length,
      typingDuration: endTime - startTime,
      avgCallsPerSecond: (callsDuringTyping.length / (endTime - startTime)) * 1000
    };

    // Debouncing should reduce API calls
    expect(callsDuringTyping.length).toBeLessThan(8); // Should be < number of characters typed

    console.log(`Search Debounce - ${performanceResults.framework}:`, performanceResults.metrics.searchDebounce);
  });

  test('measure click responsiveness', async ({ page }) => {
    // Find clickable pokemon cards or links
    const pokemonLinks = page.locator('a[href*="/pokemon/"], button').first();

    if (await pokemonLinks.count() === 0) {
      console.log('No clickable elements found, skipping test');
      test.skip();
      return;
    }

    const clickLatencies = [];

    for (let i = 0; i < 5; i++) {
      const elements = await pokemonLinks.all();
      if (elements.length === 0) break;

      const element = elements[Math.min(i, elements.length - 1)];

      const startTime = Date.now();
      await element.click({ force: true });

      // Wait for navigation or state change
      try {
        await page.waitForLoadState('networkidle', { timeout: 3000 });
      } catch (e) {
        // Continue if timeout
      }

      const endTime = Date.now();
      clickLatencies.push(endTime - startTime);

      // Navigate back
      await page.goBack();
      await page.waitForLoadState('networkidle');
    }

    const avgClickLatency = clickLatencies.reduce((a, b) => a + b, 0) / clickLatencies.length;

    performanceResults.metrics.clickLatency = {
      avgLatency: Math.round(avgClickLatency),
      minLatency: Math.round(Math.min(...clickLatencies)),
      maxLatency: Math.round(Math.max(...clickLatencies)),
      samples: clickLatencies.length
    };

    expect(avgClickLatency).toBeLessThan(2000);

    console.log(`Click Latency - ${performanceResults.framework}:`, performanceResults.metrics.clickLatency);
  });

  test.afterAll(async () => {
    const reportDir = path.join(process.cwd(), 'reports/runtime');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const reportPath = path.join(reportDir, `${performanceResults.framework}-input.json`);
    fs.writeFileSync(reportPath, JSON.stringify(performanceResults, null, 2));
  });
});