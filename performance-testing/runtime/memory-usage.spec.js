import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Memory Usage', () => {
  let performanceResults = {
    framework: '',
    timestamp: new Date().toISOString(),
    metrics: {}
  };

  test.beforeEach(async ({ page }, testInfo) => {
    performanceResults.framework = testInfo.project.name;
  });

  test('measure initial page load memory', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Get memory metrics
    const metrics = await page.evaluate(() => {
      if (performance.memory) {
        return {
          usedJSHeapSize: performance.memory.usedJSHeapSize,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
        };
      }
      return null;
    });

    if (metrics) {
      performanceResults.metrics.initialMemory = {
        usedHeapMB: (metrics.usedJSHeapSize / 1024 / 1024).toFixed(2),
        totalHeapMB: (metrics.totalJSHeapSize / 1024 / 1024).toFixed(2),
        heapLimitMB: (metrics.jsHeapSizeLimit / 1024 / 1024).toFixed(2),
        utilization: ((metrics.usedJSHeapSize / metrics.totalJSHeapSize) * 100).toFixed(2) + '%'
      };

      console.log(`Initial Memory - ${performanceResults.framework}:`, performanceResults.metrics.initialMemory);

      // Memory usage should be reasonable
      expect(metrics.usedJSHeapSize / 1024 / 1024).toBeLessThan(50); // Less than 50MB
    } else {
      console.log('Performance.memory API not available');
    }
  });

  test('detect memory leaks during navigation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const memorySnapshots = [];

    // Take initial snapshot
    let initialMemory = await page.evaluate(() => {
      if (performance.memory) {
        return performance.memory.usedJSHeapSize;
      }
      return 0;
    });

    memorySnapshots.push({ iteration: 0, memory: initialMemory });

    // Navigate through pages multiple times
    for (let i = 0; i < 10; i++) {
      // Navigate to pokemon detail
      await page.goto(`/pokemon/${i + 1}`);
      await page.waitForLoadState('networkidle');

      // Force garbage collection if possible
      await page.evaluate(() => {
        if (window.gc) {
          window.gc();
        }
      });

      await page.waitForTimeout(500);

      // Take memory snapshot
      const memory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });

      memorySnapshots.push({ iteration: i + 1, memory });

      // Navigate back to home
      await page.goto('/');
      await page.waitForLoadState('networkidle');
    }

    // Analyze memory trend
    const memoryGrowth = memorySnapshots[memorySnapshots.length - 1].memory - memorySnapshots[0].memory;
    const avgMemoryPerIteration = memoryGrowth / memorySnapshots.length;

    performanceResults.metrics.memoryLeak = {
      initialMemoryMB: (initialMemory / 1024 / 1024).toFixed(2),
      finalMemoryMB: (memorySnapshots[memorySnapshots.length - 1].memory / 1024 / 1024).toFixed(2),
      growthMB: (memoryGrowth / 1024 / 1024).toFixed(2),
      avgGrowthPerIterationMB: (avgMemoryPerIteration / 1024 / 1024).toFixed(2),
      iterations: memorySnapshots.length,
      possibleLeak: memoryGrowth > 10 * 1024 * 1024 // More than 10MB growth
    };

    console.log(`Memory Leak Detection - ${performanceResults.framework}:`, performanceResults.metrics.memoryLeak);

    // Memory shouldn't grow excessively
    expect(memoryGrowth / 1024 / 1024).toBeLessThan(20); // Less than 20MB growth
  });

  test('measure memory usage during scrolling', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const memoryBefore = await page.evaluate(() => {
      if (performance.memory) {
        return performance.memory.usedJSHeapSize;
      }
      return 0;
    });

    // Scroll multiple times
    for (let i = 0; i < 20; i++) {
      await page.evaluate(() => {
        window.scrollBy({ top: 500, behavior: 'smooth' });
      });
      await page.waitForTimeout(200);
    }

    // Scroll back to top
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    await page.waitForTimeout(1000);

    // Force GC
    await page.evaluate(() => {
      if (window.gc) {
        window.gc();
      }
    });
    await page.waitForTimeout(500);

    const memoryAfter = await page.evaluate(() => {
      if (performance.memory) {
        return performance.memory.usedJSHeapSize;
      }
      return 0;
    });

    const memoryDelta = memoryAfter - memoryBefore;

    performanceResults.metrics.scrollMemory = {
      beforeMB: (memoryBefore / 1024 / 1024).toFixed(2),
      afterMB: (memoryAfter / 1024 / 1024).toFixed(2),
      deltaMB: (memoryDelta / 1024 / 1024).toFixed(2),
      retained: memoryDelta > 0
    };

    console.log(`Scroll Memory - ${performanceResults.framework}:`, performanceResults.metrics.scrollMemory);

    // Memory retention after scrolling should be minimal
    expect(Math.abs(memoryDelta) / 1024 / 1024).toBeLessThan(10);
  });

  test('measure DOM size and complexity', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const domMetrics = await page.evaluate(() => {
      const allElements = document.querySelectorAll('*');
      const maxDepth = Math.max(...Array.from(allElements).map(el => {
        let depth = 0;
        let parent = el.parentElement;
        while (parent) {
          depth++;
          parent = parent.parentElement;
        }
        return depth;
      }));

      return {
        totalElements: allElements.length,
        maxDepth: maxDepth,
        bodyChildren: document.body.children.length,
        eventListeners: window.getEventListeners ?
          Object.values(window.getEventListeners(document)).flat().length : 'N/A'
      };
    });

    performanceResults.metrics.domComplexity = domMetrics;

    console.log(`DOM Complexity - ${performanceResults.framework}:`, performanceResults.metrics.domComplexity);

    // DOM size should be reasonable
    expect(domMetrics.totalElements).toBeLessThan(5000);
    expect(domMetrics.maxDepth).toBeLessThan(30);
  });

  test.afterAll(async () => {
    const reportDir = path.join(process.cwd(), 'reports/runtime');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const reportPath = path.join(reportDir, `${performanceResults.framework}-memory.json`);
    fs.writeFileSync(reportPath, JSON.stringify(performanceResults, null, 2));
  });
});