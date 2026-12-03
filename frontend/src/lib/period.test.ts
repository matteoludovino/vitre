import { describe, expect, it } from 'vitest';
import { change, previousPeriod, signedPercent } from './period';

describe('previousPeriod', () => {
  it('takes the same number of days right before', () => {
    expect(previousPeriod('2026-11-01', '2026-11-30')).toEqual({ from: '2026-10-02', to: '2026-10-31' });
    expect(previousPeriod('2026-12-03', '2026-12-03')).toEqual({ from: '2026-12-02', to: '2026-12-02' });
  });

  it('crosses months, years and leap days', () => {
    expect(previousPeriod('2027-01-01', '2027-01-07')).toEqual({ from: '2026-12-25', to: '2026-12-31' });
    expect(previousPeriod('2028-03-01', '2028-03-02')).toEqual({ from: '2028-02-28', to: '2028-02-29' });
  });

  it('ignores the Brazilian DST change of other years', () => {
    // Days are counted at noon UTC: a 23- or 25-hour day never shifts the window.
    expect(previousPeriod('2018-11-04', '2018-11-10')).toEqual({ from: '2018-10-28', to: '2018-11-03' });
  });
});

describe('change', () => {
  it('is relative to the previous value', () => {
    expect(change(112.8, 100)).toBeCloseTo(0.128);
    expect(change(50, 100)).toBe(-0.5);
  });

  it('has nothing to compare with after a period at zero', () => {
    expect(change(10, 0)).toBeNull();
  });
});

describe('signedPercent', () => {
  it('signs and rounds to one decimal, the Brazilian way', () => {
    expect(signedPercent(0.128)).toBe('+12,8%');
    expect(signedPercent(-0.0434)).toBe('−4,3%');
    expect(signedPercent(0.0004)).toBe('0,0%');
  });
});
