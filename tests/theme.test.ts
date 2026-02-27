import { describe, it, expect } from 'vitest';
import {
  wy, MARKERS, systemBox, warningBox, dangerBox,
  separator, corporateHeader, corporateFooter, generateBanner,
} from '../src/theme.js';

describe('wy color palette', () => {
  it('has all expected color function keys', () => {
    const expected = [
      'green', 'bright', 'dim', 'bold',
      'warn', 'danger', 'muted',
      'header', 'label', 'value', 'separator', 'error', 'success',
    ];
    for (const key of expected) {
      expect(typeof (wy as any)[key]).toBe('function');
    }
  });

  it('wy.green wraps text', () => {
    const result = wy.green('test');
    expect(result).toContain('test');
  });
});

describe('MARKERS', () => {
  it('has all expected marker keys', () => {
    const expected = ['system', 'caution', 'biohazard', 'corporate', 'directive', 'prompt'];
    for (const key of expected) {
      expect((MARKERS as any)[key]).toBeDefined();
    }
  });

  it('system marker contains MUTHUR 6000', () => {
    expect(MARKERS.system).toContain('MUTHUR 6000');
  });

  it('caution marker contains CAUTION', () => {
    expect(MARKERS.caution).toContain('CAUTION');
  });

  it('biohazard marker contains BIOHAZARD', () => {
    expect(MARKERS.biohazard).toContain('BIOHAZARD');
  });
});

describe('systemBox', () => {
  it('returns a string containing the content', () => {
    const result = systemBox('All systems nominal.');
    expect(result).toContain('All systems nominal.');
  });

  it('includes title when provided', () => {
    const result = systemBox('Content', 'DIAGNOSTIC');
    expect(result).toContain('DIAGNOSTIC');
  });
});

describe('warningBox', () => {
  it('returns a string containing the content', () => {
    const result = warningBox('Hull breach detected.');
    expect(result).toContain('Hull breach detected.');
  });

  it('includes title when provided', () => {
    const result = warningBox('Content', 'WARNING');
    expect(result).toContain('WARNING');
  });
});

describe('dangerBox', () => {
  it('returns a string containing the content', () => {
    const result = dangerBox('Biohazard alert.');
    expect(result).toContain('Biohazard alert.');
  });

  it('includes ☣ in title decoration', () => {
    const result = dangerBox('Content', 'CRITICAL');
    expect(result).toContain('☣');
    expect(result).toContain('CRITICAL');
  });
});

describe('separator', () => {
  it('returns a string of repeated characters', () => {
    const result = separator('─', 10);
    expect(result).toContain('──────────');
  });

  it('uses defaults when no args provided', () => {
    const result = separator();
    expect(result.length).toBeGreaterThan(0);
  });
});

describe('corporateHeader', () => {
  it('includes WEYLAND-YUTANI', () => {
    expect(corporateHeader()).toContain('WEYLAND-YUTANI');
  });

  it('includes Building Better Worlds', () => {
    expect(corporateHeader()).toContain('Building Better Worlds');
  });

  it('includes MUTHUR 6000', () => {
    expect(corporateHeader()).toContain('MUTHUR 6000');
  });
});

describe('corporateFooter', () => {
  it('includes Weyland-Yutani Corp', () => {
    expect(corporateFooter()).toContain('Weyland-Yutani Corp');
  });

  it('includes Level 3 infraction', () => {
    expect(corporateFooter()).toContain('Level 3 infraction');
  });
});

describe('generateBanner', () => {
  it('resolves to a non-empty string', async () => {
    const banner = await generateBanner();
    expect(typeof banner).toBe('string');
    expect(banner.length).toBeGreaterThan(0);
  });
});
