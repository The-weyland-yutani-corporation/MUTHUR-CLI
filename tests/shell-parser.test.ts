import { describe, it, expect } from 'vitest';
import { tokenize, getOpt, hasFlag } from '../src/shell.js';

describe('tokenize', () => {
  it('splits simple space-separated tokens', () => {
    expect(tokenize('report status')).toEqual(['report', 'status']);
  });

  it('handles single token', () => {
    expect(tokenize('help')).toEqual(['help']);
  });

  it('returns empty array for empty input', () => {
    expect(tokenize('')).toEqual([]);
  });

  it('handles extra whitespace', () => {
    expect(tokenize('  report   status  ')).toEqual(['report', 'status']);
  });

  it('preserves double-quoted strings', () => {
    expect(tokenize('commit -m "hull breach detected"')).toEqual([
      'commit', '-m', 'hull breach detected',
    ]);
  });

  it('preserves single-quoted strings', () => {
    expect(tokenize("commit -m 'payload encoded'")).toEqual([
      'commit', '-m', 'payload encoded',
    ]);
  });

  it('handles mixed quoted and unquoted tokens', () => {
    expect(tokenize('catalog "file one.txt" --all')).toEqual([
      'catalog', 'file one.txt', '--all',
    ]);
  });

  it('handles flags with values', () => {
    expect(tokenize('navigate --branch main')).toEqual([
      'navigate', '--branch', 'main',
    ]);
  });
});

describe('getOpt', () => {
  it('returns value for long flag', () => {
    const tokens = ['navigate', '--branch', 'main'];
    expect(getOpt(tokens, 'branch')).toBe('main');
  });

  it('returns value for short flag', () => {
    const tokens = ['navigate', '-b', 'main'];
    expect(getOpt(tokens, 'branch', 'b')).toBe('main');
  });

  it('returns undefined when flag is absent', () => {
    const tokens = ['navigate', '--course', 'main'];
    expect(getOpt(tokens, 'branch', 'b')).toBeUndefined();
  });

  it('returns undefined when flag has no following value', () => {
    const tokens = ['navigate', '--branch'];
    expect(getOpt(tokens, 'branch')).toBeUndefined();
  });

  it('returns first match when flag appears multiple times', () => {
    const tokens = ['cmd', '--msg', 'first', '--msg', 'second'];
    expect(getOpt(tokens, 'msg')).toBe('first');
  });
});

describe('hasFlag', () => {
  it('returns true for long flag present', () => {
    const tokens = ['catalog', '--all'];
    expect(hasFlag(tokens, 'all', 'a')).toBe(true);
  });

  it('returns true for short flag present', () => {
    const tokens = ['catalog', '-a'];
    expect(hasFlag(tokens, 'all', 'a')).toBe(true);
  });

  it('returns false when flag is absent', () => {
    const tokens = ['catalog', 'file.txt'];
    expect(hasFlag(tokens, 'all', 'a')).toBe(false);
  });

  it('returns false when only long flag defined and short used', () => {
    const tokens = ['catalog', '-a'];
    expect(hasFlag(tokens, 'all')).toBe(false);
  });
});
