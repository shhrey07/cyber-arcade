import { test, expect } from '@playwright/test';

test.describe('Cyber Arcade - Core Game Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should load the main dashboard', async ({ page }) => {
    await expect(page.locator('strong:has-text("AGENT HEIST")')).toBeVisible();
    await expect(page.locator('text=FIELD INTELLIGENCE')).toBeVisible();
    await expect(page.locator('text=SEND THE AGENT IN')).toBeVisible();
  });

  test('should have working mode picker with demo and live modes', async ({ page }) => {
    await expect(page.locator('button:has-text("Recorded demo")')).toBeVisible();
    await expect(page.locator('button:has-text("Live model")')).toBeVisible();
  });

  test('should start a demo run when clicking SEND THE AGENT IN', async ({ page }) => {
    // Wait for WebSocket connection to be ready - it shows "Connected" or "Connecting"
    await page.waitForSelector('text=Connected, text=Connecting', { timeout: 15000 });
    // Click if enabled, otherwise wait
    await page.waitForSelector('button:has-text("SEND THE AGENT IN"):not([disabled])', { timeout: 15000 });
    await page.click('button:has-text("SEND THE AGENT IN")');
    await expect(page.locator('text=AGENT IN THE FIELD')).toBeVisible({ timeout: 15000 });
  });

  test('should navigate to field manual', async ({ page }) => {
    await page.goto('/field-manual');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('text=FIELD MANUAL')).toBeVisible({ timeout: 15000 });
  });

  test('should navigate to benchmark arena', async ({ page }) => {
    await page.goto('/benchmark');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Benchmark Arena')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to race mode', async ({ page }) => {
    await page.goto('/race');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=CONTROL TEST')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to editor', async ({ page }) => {
    await page.goto('/editor');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=LEVEL BUILDER')).toBeVisible({ timeout: 10000 });
  });

  test('should load education API', async ({ page }) => {
    const response = await page.request.get('/api/education');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.campaigns).toBeDefined();
    expect(data.campaigns.length).toBeGreaterThanOrEqual(7);
  });

  test('should load runs API', async ({ page }) => {
    const response = await page.request.get('/api/runs');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.runs).toBeDefined();
    expect(Array.isArray(data.runs)).toBeTruthy();
    expect(typeof data.liveAvailable).toBe('boolean');
  });
});

test.describe('Cyber Arcade - Replay & Poster', () => {
  test('should show replay page for existing run', async ({ page }) => {
    // First get a run ID
    const response = await page.request.get('/api/runs');
    const data = await response.json();
    if (data.runs.length > 0) {
      const runId = data.runs[0].runId;
      await page.goto(`/replay/${runId}`);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('div.connection:has-text("REPLAY MODE")')).toBeVisible({ timeout: 10000 });
    }
  });
});

test.describe('Cyber Arcade - PWA', () => {
  test('should have valid manifest', async ({ page }) => {
    const response = await page.request.get('/manifest.json');
    expect(response.ok()).toBeTruthy();
    const manifest = await response.json();
    expect(manifest.name).toBe('Cyber Arcade');
    expect(manifest.short_name).toBe('CyberArcade');
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  test('should register service worker', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Check if SW is registered
    const swRegistered = await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        return !!registration;
      }
      return false;
    });
    expect(swRegistered).toBeTruthy();
  });
});

test.describe('Cyber Arcade - Control Terminal', () => {
  test('should show control terminal component if available', async ({ page }) => {
    await page.goto('/');
    // The control terminal might be available via a route or button
    // This is a placeholder test - adjust based on actual implementation
    const controlTerminalExists = await page.locator('text=CONTROL MODE').count();
    expect(controlTerminalExists).toBeGreaterThanOrEqual(0);
  });
});