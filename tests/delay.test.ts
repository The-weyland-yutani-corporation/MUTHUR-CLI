import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { sleep, typewriter, slowPrint } from '../src/utils/delay.js';

describe('sleep', () => {
  it('resolves after the specified delay', async () => {
    const start = Date.now();
    await sleep(50);
    const elapsed = Date.now() - start;
    expect(elapsed).toBeGreaterThanOrEqual(40);
  });

  it('resolves with 0 delay', async () => {
    await expect(sleep(0)).resolves.toBeUndefined();
  });
});

describe('typewriter', () => {
  let writeSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    writeSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('writes each character individually plus newline', async () => {
    await typewriter('ABC', 0);
    expect(writeSpy).toHaveBeenCalledTimes(4);
    expect(writeSpy).toHaveBeenNthCalledWith(1, 'A');
    expect(writeSpy).toHaveBeenNthCalledWith(2, 'B');
    expect(writeSpy).toHaveBeenNthCalledWith(3, 'C');
    expect(writeSpy).toHaveBeenNthCalledWith(4, '\n');
  });

  it('handles empty string (just newline)', async () => {
    await typewriter('', 0);
    expect(writeSpy).toHaveBeenCalledTimes(1);
    expect(writeSpy).toHaveBeenCalledWith('\n');
  });
});

describe('slowPrint', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prints each line', async () => {
    const lines = ['Line 1', 'Line 2', 'Line 3'];
    await slowPrint(lines, 0);
    expect(logSpy).toHaveBeenCalledTimes(3);
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Line 1');
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Line 2');
    expect(logSpy).toHaveBeenNthCalledWith(3, 'Line 3');
  });

  it('handles empty array', async () => {
    await slowPrint([], 0);
    expect(logSpy).not.toHaveBeenCalled();
  });
});
