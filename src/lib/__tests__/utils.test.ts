import { describe, expect, it } from 'vitest';
import { faNum } from '@/lib/utils';

describe('faNum', () => {
  it('preserves trailing zeros on integer angles when decimals=0', () => {
    expect(faNum(0, 0)).toBe('۰');
    expect(faNum(-0, 0)).toBe('۰');
    expect(faNum(10, 0)).toBe('۱۰');
    expect(faNum(90, 0)).toBe('۹۰');
    expect(faNum(180, 0)).toBe('۱۸۰');
    expect(faNum(-90, 0)).toBe('-۹۰');
  });

  it('strips only fractional trailing zeros when a decimal point exists', () => {
    expect(faNum(4.5, 2)).toBe('۴٫۵');
    expect(faNum(2.0, 2)).toBe('۲');
    expect(faNum(1.25, 2)).toBe('۱٫۲۵');
    expect(faNum(10.0, 1)).toBe('۱۰');
    expect(faNum(0.0, 2)).toBe('۰');
  });
});
