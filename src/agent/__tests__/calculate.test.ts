import { describe, expect, it } from 'vitest';
import { evaluate, formatResult, runCalculate } from '../calculate';

describe('evaluate', () => {
  it('does the four operations with the usual precedence', () => {
    expect(evaluate('2 + 3 * 4')).toBe(14);
    expect(evaluate('(2 + 3) * 4')).toBe(20);
    expect(evaluate('10 / 4')).toBe(2.5);
    expect(evaluate('10 % 3')).toBe(1);
    expect(evaluate('100 - 58 - 2')).toBe(40);
  });

  it('handles signs and powers', () => {
    expect(evaluate('-2^2')).toBe(-4);
    expect(evaluate('(-2)^2')).toBe(4);
    expect(evaluate('2^3^2')).toBe(512);
    expect(evaluate('2^-2')).toBe(0.25);
    expect(evaluate('-(3 + 4)')).toBe(-7);
  });

  it('reads decimals and exponents', () => {
    expect(evaluate('1299 * 0.08')).toBeCloseTo(103.92);
    expect(evaluate('1.5e3 + .5')).toBe(1500.5);
  });

  it('knows the constants and functions', () => {
    expect(evaluate('pi')).toBeCloseTo(Math.PI);
    expect(evaluate('sqrt(144)')).toBe(12);
    expect(evaluate('max(3, 9, 4)')).toBe(9);
    expect(evaluate('min(3, 9, 4)')).toBe(3);
    expect(evaluate('floor(7.8) + ceil(7.1)')).toBe(15);
    expect(evaluate('abs(-6)')).toBe(6);
    expect(evaluate('log10(1000)')).toBe(3);
  });

  it('refuses what is not arithmetic', () => {
    expect(() => evaluate('')).toThrow();
    expect(() => evaluate('1 / 0')).toThrow();
    expect(() => evaluate('2 +')).toThrow();
    expect(() => evaluate('(2 + 3')).toThrow();
    expect(() => evaluate('2 3')).toThrow();
    expect(() => evaluate('alert(1)')).toThrow();
    expect(() => evaluate('x + 1')).toThrow();
    expect(() => evaluate('sqrt(-1)')).toThrow();
    expect(() => evaluate('1'.repeat(500))).toThrow();
  });
});

describe('formatResult', () => {
  it('drops float noise and trailing zeros', () => {
    expect(formatResult(0.1 + 0.2)).toBe('0.3');
    expect(formatResult(2.5)).toBe('2.5');
    expect(formatResult(-0)).toBe('0');
    expect(formatResult(1 / 3)).toBe('0.333333333333');
  });
});

describe('runCalculate', () => {
  it('reports the expression and its result', () => {
    expect(runCalculate({ expression: '(1299 * 0.08) + 49.99' })).toEqual({
      text: 'calculate · (1299 * 0.08) + 49.99 = 153.91',
      isError: false,
    });
  });

  it('reports a bad call as an error, not a number', () => {
    const missing = runCalculate({});
    expect(missing.isError).toBe(true);
    const bad = runCalculate({ expression: '1 / 0' });
    expect(bad.isError).toBe(true);
    expect(bad.text).toContain('division by zero');
  });
});
