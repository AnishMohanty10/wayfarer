import { HapticsUtil } from '@/utils/haptics';

describe('HapticsUtil', () => {
  it('safely triggers light, medium, heavy, and feedback methods without throwing', () => {
    expect(() => HapticsUtil.light()).not.toThrow();
    expect(() => HapticsUtil.medium()).not.toThrow();
    expect(() => HapticsUtil.heavy()).not.toThrow();
    expect(() => HapticsUtil.success()).not.toThrow();
    expect(() => HapticsUtil.warning()).not.toThrow();
    expect(() => HapticsUtil.error()).not.toThrow();
    expect(() => HapticsUtil.selection()).not.toThrow();
  });
});
