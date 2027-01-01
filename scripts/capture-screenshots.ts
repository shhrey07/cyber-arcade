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
    await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(3000);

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
    await page.waitForTimeout(1500);
    await page.screenshot({ 
      path: 'docs/screenshots/games-grid.png',
      fullPage: false
    });

    // 3. Security Sweep - Intro
    console.log('📸 Capturing Security Sweep...');
    await page.goto('http://127.0.0.1:3000/play/security-sweep', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/security-sweep-intro.png',
      fullPage: false
    });

    // Start game
    try {
      await page.click('button:has-text("Start Patrol")', { timeout: 5000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ 
        path: 'docs/screenshots/security-sweep-game.png',
        fullPage: false
      });
    } catch (e) {
      console.log('⚠️  Could not start Security Sweep game');
    }

    // 4. Phish Hunter - Intro
    console.log('📸 Capturing Phish Hunter...');
    await page.goto('http://127.0.0.1:3000/play/phish-hunter', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/phish-hunter-intro.png',
      fullPage: false
    });

    // Start game
    try {
      await page.click('button:has-text("Check Inbox")', { timeout: 5000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ 
        path: 'docs/screenshots/phish-hunter-game.png',
        fullPage: false
      });
    } catch (e) {
      console.log('⚠️  Could not start Phish Hunter game');
    }

    // 5. Password Fortress - Intro
    console.log('📸 Capturing Password Fortress...');
    await page.goto('http://127.0.0.1:3000/play/password-fortress', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/password-fortress-intro.png',
      fullPage: false
    });

    // Start building
    try {
      await page.click('button:has-text("Start Building")', { timeout: 5000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ 
        path: 'docs/screenshots/password-fortress-game.png',
        fullPage: false
      });
    } catch (e) {
      console.log('⚠️  Could not start Password Fortress game');
    }

    // 6. Code Detective - NEW!
    console.log('📸 Capturing Code Detective...');
    await page.goto('http://127.0.0.1:3000/play/code-detective', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'docs/screenshots/code-detective-intro.png',
      fullPage: false
    });

    // Start investigation
    try {
      await page.click('button:has-text("START INVESTIGATION")', { timeout: 5000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ 
        path: 'docs/screenshots/code-detective-game.png',
        fullPage: false
      });
    } catch (e) {
      console.log('⚠️  Could not start Code Detective game');
    }

    // 7. Leaderboard
    console.log('📸 Capturing Leaderboard...');
    await page.goto('http://127.0.0.1:3000/leaderboard', { waitUntil: 'networkidle' });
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
