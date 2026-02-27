import { describe, it, expect } from 'vitest';
import {
  BOOT_MESSAGES, STATUS_LABELS, ERROR_MESSAGES,
  CONFIRM_MESSAGES, transmissionHeader, formatBranch,
} from '../src/utils/messages.js';

describe('BOOT_MESSAGES', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(BOOT_MESSAGES)).toBe(true);
    expect(BOOT_MESSAGES.length).toBeGreaterThan(0);
  });

  it('all entries are strings', () => {
    for (const msg of BOOT_MESSAGES) {
      expect(typeof msg).toBe('string');
    }
  });
});

describe('STATUS_LABELS', () => {
  it('has staged/modified/untracked/clean keys', () => {
    expect(STATUS_LABELS.staged).toBeDefined();
    expect(STATUS_LABELS.modified).toBeDefined();
    expect(STATUS_LABELS.untracked).toBeDefined();
    expect(STATUS_LABELS.clean).toBeDefined();
  });

  it('staged label contains CARGO MANIFEST', () => {
    expect(STATUS_LABELS.staged).toContain('CARGO MANIFEST');
  });

  it('modified label contains HULL BREACH', () => {
    expect(STATUS_LABELS.modified).toContain('HULL BREACH');
  });

  it('untracked label contains UNKNOWN LIFEFORM', () => {
    expect(STATUS_LABELS.untracked).toContain('UNKNOWN LIFEFORM');
  });

  it('clean label contains ALL SYSTEMS NOMINAL', () => {
    expect(STATUS_LABELS.clean).toContain('ALL SYSTEMS NOMINAL');
  });
});

describe('ERROR_MESSAGES', () => {
  it('has all expected keys', () => {
    const expected = [
      'notGitRepo', 'pushFailed', 'pullFailed', 'mergeFailed',
      'branchNotFound', 'branchDeleteFailed', 'stashEmpty',
      'nothingToCommit', 'generic',
    ];
    for (const key of expected) {
      expect(ERROR_MESSAGES[key]).toBeDefined();
    }
  });

  it('notGitRepo mentions ship systems', () => {
    expect(ERROR_MESSAGES.notGitRepo).toContain('ship systems');
  });

  it('pushFailed mentions uplink', () => {
    expect(ERROR_MESSAGES.pushFailed).toContain('Uplink');
  });
});

describe('CONFIRM_MESSAGES', () => {
  it('has expendable and directive937 keys', () => {
    expect(CONFIRM_MESSAGES.expendable).toBeDefined();
    expect(CONFIRM_MESSAGES.directive937).toBeDefined();
  });

  it('expendable contains CREW EXPENDABLE', () => {
    expect(CONFIRM_MESSAGES.expendable).toContain('CREW EXPENDABLE');
  });

  it('directive937 contains ORDER 937', () => {
    expect(CONFIRM_MESSAGES.directive937).toContain('ORDER 937');
  });
});

describe('transmissionHeader', () => {
  it('includes the transmission type', () => {
    const header = transmissionHeader('UPLINK');
    expect(header).toContain('UPLINK');
  });

  it('includes USCSS NOSTROMO', () => {
    const header = transmissionHeader('TEST');
    expect(header).toContain('USCSS NOSTROMO');
  });

  it('includes WEYLAND-YUTANI HQ', () => {
    const header = transmissionHeader('TEST');
    expect(header).toContain('WEYLAND-YUTANI HQ');
  });

  it('includes a timestamp', () => {
    const header = transmissionHeader('TEST');
    expect(header).toContain('TIMESTAMP');
  });
});

describe('formatBranch', () => {
  it('wraps branch name in brackets', () => {
    const result = formatBranch('main');
    expect(result).toContain('[main]');
  });

  it('wraps feature branch name', () => {
    const result = formatBranch('feature/navigation');
    expect(result).toContain('[feature/navigation]');
  });
});
