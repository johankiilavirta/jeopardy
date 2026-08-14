import { describe, expect, it } from 'vitest';
import {
  clueHeightAvailableForReveal,
  clueLineHeight,
  DEFAULT_CLUE_FONT_SIZE,
  initialClueFontSearch,
  MIN_CLUE_FONT_SIZE,
  nextClueFontSearch,
  nextFittedClueFontSize,
} from '../../ui/screens/clueTextFit.js';

describe('clue text fitting', () => {
  it('keeps the existing font size when the clue fits', () => {
    expect(nextFittedClueFontSize(DEFAULT_CLUE_FONT_SIZE, 150, 150)).toBe(26);
    expect(nextFittedClueFontSize(DEFAULT_CLUE_FONT_SIZE, 100, 150)).toBe(26);
  });

  it('shrinks only an overflowing clue', () => {
    expect(nextFittedClueFontSize(DEFAULT_CLUE_FONT_SIZE, 240, 120)).toBe(25);
  });

  it('can shrink past the old 16px floor but stops at the emergency minimum', () => {
    expect(nextFittedClueFontSize(16, 500, 50)).toBe(15);
    expect(nextFittedClueFontSize(9, 500, 50)).toBe(MIN_CLUE_FONT_SIZE);
    expect(nextFittedClueFontSize(MIN_CLUE_FONT_SIZE, 500, 50)).toBe(MIN_CLUE_FONT_SIZE);
  });

  it('finds the largest fitting size in a few bounded layout passes', () => {
    let search = initialClueFontSearch();
    const measuredHeight = (fontSize: number) => fontSize >= 20 ? 180 : 120;
    let passes = 0;

    while (!search.settled && passes < 10) {
      search = nextClueFontSearch(search, measuredHeight(search.fontSize), 120);
      passes += 1;
    }

    expect(search.fontSize).toBe(19);
    expect(search.settled).toBe(true);
    expect(passes).toBeLessThanOrEqual(6);
  });

  it('settles at the emergency minimum when even it overflows', () => {
    let search = initialClueFontSearch();
    for (let pass = 0; pass < 10 && !search.settled; pass += 1) {
      search = nextClueFontSearch(search, 500, 20);
    }

    expect(search.fontSize).toBe(MIN_CLUE_FONT_SIZE);
    expect(search.settled).toBe(true);
  });

  it('reserves the answer below a centered clue on both sides of its center', () => {
    expect(clueHeightAvailableForReveal(300, 40)).toBe(164);
  });

  it('uses available bottom card padding without crossing the card edge', () => {
    expect(clueHeightAvailableForReveal(300, 40, 24)).toBe(212);
  });

  it('keeps line height proportional to the fitted font', () => {
    expect(clueLineHeight(26)).toBe(38);
    expect(clueLineHeight(20)).toBe(29);
  });
});
