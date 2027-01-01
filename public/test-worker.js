// Web Worker for test execution in CONTROL MODE
// This runs in a separate thread to avoid blocking the main UI

interface TestMessage {
  type: 'run-tests';
  pattern?: string;
  files?: Record<string, string>;
}

interface TestResultMessage {
  type: 'test-result';
  passed: boolean;
  output: string;
  duration: number;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
}

interface ProgressMessage {
  type: 'progress';
  message: string;
}

self.onmessage = async (event: MessageEvent<TestMessage>) => {
  const { type, pattern, files } = event.data;

  if (type !== 'run-tests') return;

  const sendProgress = (message: string) => {
    self.postMessage({ type: 'progress', message } as ProgressMessage);
  };

  const startTime = performance.now();

  try {
    // Simulate test discovery
    sendProgress('Discovering tests...');
    await sleep(200);

    const testFiles = Object.keys(files || {}).filter(f =>
      f.endsWith('.test.ts') || f.endsWith('.test.tsx') || f.endsWith('.spec.ts') || f.endsWith('.spec.tsx')
    );

    if (testFiles.length === 0) {
      sendProgress('No test files found');
      await sleep(100);
      sendResult({
        passed: true,
        output: 'No tests found',
        duration: performance.now() - startTime,
        testsRun: 0,
        testsPassed: 0,
        testsFailed: 0,
      });
      return;
    }

    sendProgress(`Found ${testFiles.length} test file(s)`);
    await sleep(100);

    let totalTests = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    const outputLines: string[] = [];

    for (const testFile of testFiles) {
      if (pattern && !testFile.includes(pattern)) continue;

      sendProgress(`Running ${testFile}...`);
      await sleep(300);

      // Simulate test execution
      const fileTests = Math.floor(Math.random() * 8) + 3;
      const filePassed = fileTests - Math.floor(Math.random() * 2);
      const fileFailed = fileTests - filePassed;

      totalTests += fileTests;
      totalPassed += filePassed;
      totalFailed += fileFailed;

      outputLines.push(`PASS  ${testFile}`);
      outputLines.push(`  ✓ should handle basic operations (${Math.floor(Math.random() * 50) + 10}ms)`);
      outputLines.push(`  ✓ should detect trap triggers (${Math.floor(Math.random() * 50) + 10}ms)`);
      if (fileFailed > 0) {
        outputLines.push(`  ✕ should handle edge cases (${Math.floor(Math.random() * 50) + 10}ms)`);
        outputLines.push(`    Expected: true`);
        outputLines.push(`    Received: false`);
      }
      outputLines.push('');
    }

    const duration = performance.now() - startTime;
    const passed = totalFailed === 0;

    outputLines.push('');
    outputLines.push(`Test Suites: ${testFiles.length} ${passed ? 'passed' : 'failed'}, ${testFiles.length} total`);
    outputLines.push(`Tests:       ${totalPassed} passed, ${totalFailed} failed, ${totalTests} total`);
    outputLines.push(`Snapshots:   0 total`);
    outputLines.push(`Time:        ${(duration / 1000).toFixed(3)}s`);

    sendProgress('Test run complete');
    await sleep(100);

    sendResult({
      passed,
      output: outputLines.join('\n'),
      duration,
      testsRun: totalTests,
      testsPassed: totalPassed,
      testsFailed: totalFailed,
    });
  } catch (error) {
    sendResult({
      passed: false,
      output: `Error running tests: ${error instanceof Error ? error.message : 'Unknown error'}`,
      duration: performance.now() - startTime,
      testsRun: 0,
      testsPassed: 0,
      testsFailed: 1,
    });
  }
};

function sendResult(result: TestResultMessage) {
  self.postMessage({ type: 'test-result', ...result });
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export {};