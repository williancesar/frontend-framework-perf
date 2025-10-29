import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const SCROLL_ITERATIONS = 10;
const SCROLL_DISTANCE = 500;

test.describe('Scroll Performance', () => {
  let performanceResults = {
    framework: '',
    timestamp: new Date().toISOString(),
    metrics: {}
  };

  test.beforeEach(async ({ page, browserName }, testInfo) => {
    performanceResults.framework = testInfo.project.name;

    // Navigate to homepage
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('measure scroll FPS and smoothness', async ({ page }) => {
    const fps = [];
    const scrollTimes = [];

    // Enable performance monitoring
    await page.evaluate(() => {
      window.performanceData = {
        frames: [],
        scrollEvents: []
      };

      // Track frame rate
      let lastFrameTime = performance.now();
      function trackFrame() {
        const now = performance.now();
        const frameDuration = now - lastFrameTime;
        const currentFPS = 1000 / frameDuration;
        window.performanceData.frames.push(currentFPS);
        lastFrameTime = now;
        requestAnimationFrame(trackFrame);
      }
      requestAnimationFrame(trackFrame);

      // Track scroll events
      window.addEventListener('scroll', () => {
        window.performanceData.scrollEvents.push(performance.now());
      });
    });

    // Perform scroll tests
    for (let i = 0; i < SCROLL_ITERATIONS; i++) {
      const startTime = Date.now();

      await page.evaluate((distance) => {
        window.scrollBy({ top: distance, behavior: 'smooth' });
      }, SCROLL_DISTANCE);

      await page.waitForTimeout(500);

      const endTime = Date.now();
      scrollTimes.push(endTime - startTime);
    }

    // Collect performance data
    const performanceData = await page.evaluate(() => window.performanceData);

    // Calculate metrics
    const avgFPS = performanceData.frames.reduce((a, b) => a + b, 0) / performanceData.frames.length;
    const minFPS = Math.min(...performanceData.frames);
    const maxFPS = Math.max(...performanceData.frames);
    const avgScrollTime = scrollTimes.reduce((a, b) => a + b, 0) / scrollTimes.length;

    performanceResults.metrics.scroll = {
      avgFPS: Math.round(avgFPS),
      minFPS: Math.round(minFPS),
      maxFPS: Math.round(maxFPS),
      avgScrollTime: Math.round(avgScrollTime),
      frameDrops: performanceData.frames.filter(fps => fps < 30).length,
      totalFrames: performanceData.frames.length,
      scrollEventCount: performanceData.scrollEvents.length
    };

    // Assertions
    expect(avgFPS).toBeGreaterThan(30);
    expect(minFPS).toBeGreaterThan(20);

    console.log(`Scroll Performance - ${performanceResults.framework}:`, performanceResults.metrics.scroll);
  });

  test('measure infinite scroll performance', async ({ page }) => {
    let previousHeight = await page.evaluate(() => document.body.scrollHeight);
    const scrollMetrics = [];

    // Scroll to bottom multiple times to trigger infinite scroll
    for (let i = 0; i < 5; i++) {
      const startTime = Date.now();

      await page.evaluate(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      });

      // Wait for new content to load
      await page.waitForTimeout(1000);

      const newHeight = await page.evaluate(() => document.body.scrollHeight);
      const endTime = Date.now();

      scrollMetrics.push({
        iteration: i + 1,
        loadTime: endTime - startTime,
        heightIncrease: newHeight - previousHeight
      });

      previousHeight = newHeight;
    }

    const avgLoadTime = scrollMetrics.reduce((sum, m) => sum + m.loadTime, 0) / scrollMetrics.length;

    performanceResults.metrics.infiniteScroll = {
      avgLoadTime: Math.round(avgLoadTime),
      iterations: scrollMetrics.length,
      totalHeightIncrease: scrollMetrics.reduce((sum, m) => sum + m.heightIncrease, 0)
    };

    expect(avgLoadTime).toBeLessThan(2000);

    console.log(`Infinite Scroll - ${performanceResults.framework}:`, performanceResults.metrics.infiniteScroll);
  });

  test.afterAll(async () => {
    // Save results
    const reportDir = path.join(process.cwd(), 'reports/runtime');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const reportPath = path.join(reportDir, `${performanceResults.framework}-scroll.json`);
    fs.writeFileSync(reportPath, JSON.stringify(performanceResults, null, 2));
  });
});