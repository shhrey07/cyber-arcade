import { chromium } from '@playwright/test';

async function takeScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    // Dashboard
    await page.goto('http://127.0.0.1:3000');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'docs/screenshots/dashboard.png', fullPage: false });
    console.log('✓ Dashboard screenshot saved');

    // Start a demo run to capture the office map
    await page.click('text=SEND THE AGENT IN');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'docs/screenshots/office-map.png', fullPage: false });
    console.log('✓ Office map screenshot saved');

    // Wait for some events
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'docs/screenshots/event-log.png', fullPage: false });
    console.log('✓ Event log screenshot saved');

    // Go to profile/certificate page
    await page.goto('http://127.0.0.1:3000/profile');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'docs/screenshots/certificate.png', fullPage: true });
    console.log('✓ Certificate screenshot saved');

    // Model face-off
    await page.goto('http://127.0.0.1:3000/race');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'docs/screenshots/faceoff.png', fullPage: false });
    console.log('✓ Face-off screenshot saved');

  } catch (error) {
    console.error('Error taking screenshots:', error);
  } finally {
    await browser.close();
  }
}

takeScreenshots();
