export const DIAMOND_SHADE_OPTIONS = [
  'None',
  'Yellow',
  'Brown',
  'Faint Brown',
  'Green',
  'Gray',
  'Pink',
  'Blue',
  'Mixed',
] as const;

export const DIAMOND_MILKY_OPTIONS = [
  'None',
  'Faint',
  'Light',
  'Medium',
  'Heavy',
] as const;

export function isNoneShadeOrMilky(val?: string | null): boolean {
  const v = (val ?? '').trim().toLowerCase();
  return (
    !v ||
    v === 'none' ||
    v === 'no' ||
    v === 'nil' ||
    v === '0' ||
    v === '-' ||
    v === 'n/a' ||
    v === 'na'
  );
}

export function normalizeShadeOrMilky(val?: string | null): string {
  const trimmed = (val ?? '').trim();
  if (isNoneShadeOrMilky(trimmed)) return 'None';
  return trimmed;
}

/**
 * Automatic BGM rule:
 * - Shade = None AND Milky = None => automatically No BGM (bgm = false)
 * - Any other Shade or Milky value => NOT No BGM (bgm = true)
 */
export function resolveDiamondShadeMilkyBgm(params: {
  shade?: string | null;
  milky?: string | null;
}): {
  shade: string;
  milky: string;
  bgm: boolean;
  isNoBgm: boolean;
} {
  const shade = normalizeShadeOrMilky(params.shade);
  const milky = normalizeShadeOrMilky(params.milky);
  const isNoBgm = shade === 'None' && milky === 'None';
  return {
    shade,
    milky,
    bgm: !isNoBgm,
    isNoBgm,
  };
}
