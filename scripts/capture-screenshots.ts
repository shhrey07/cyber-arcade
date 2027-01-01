import { chromium } from '@playwright/test';

async function captureScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2 // Retina quality
  });
  const page = await context.newPage();

  try {
    console.log('📸 Starting screenshot capture...');

    // Wait for server
    await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle', timeout: 10000 });
    await page.waitForTimeout(2000);

    // 1. Homepage Hero
    console.log('📸 Capturing homepage...');
    await page.screenshot({ 
      path: 'docs/screenshots/homepage.png',
      fullPage: false
    });

    // 2. Games Grid
    await page.evaluate(() => {
      document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
    });
    await page.waitForTimeout(1000);
    await page.screenshot({ 
      path: 'docs/screenshots/games-grid.png',
      fullPage: false
    });

    // 3. Security Sweep - Intro
    console.log('📸 Capturing Security Sweep...');
    await page.goto('http://127.0.0.1:3000/play/security-sweep');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/security-sweep-intro.png',
      fullPage: false
    });

    // Start game
    await page.click('button:has-text("Start Patrol")');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/security-sweep-game.png',
      fullPage: false
    });

    // 4. Phish Hunter - Intro
    console.log('📸 Capturing Phish Hunter...');
    await page.goto('http://127.0.0.1:3000/play/phish-hunter');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/phish-hunter-intro.png',
      fullPage: false
    });

    // Start game
    await page.click('button:has-text("Check Inbox")');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/phish-hunter-game.png',
      fullPage: false
    });

    // 5. Password Fortress - Intro
    console.log('📸 Capturing Password Fortress...');
    await page.goto('http://127.0.0.1:3000/play/password-fortress');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/password-fortress-intro.png',
      fullPage: false
    });

    // Start building
    await page.click('button:has-text("Start Building")');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/password-fortress-building.png',
      fullPage: false
    });

    // 6. Leaderboard
    console.log('📸 Capturing Leaderboard...');
    await page.goto('http://127.0.0.1:3000/leaderboard');
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/leaderboard.png',
      fullPage: true
    });

    console.log('✅ All screenshots captured successfully!');
  } catch (error) {
    console.error('❌ Error capturing screenshots:', error);
  } finally {
    await browser.close();
  }
}

captureScreenshots();
