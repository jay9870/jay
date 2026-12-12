export const FANCY_INTENSITY_OPTIONS = [
  'Faint',
  'Very Light',
  'Light',
  'Fancy Light',
  'Fancy',
  'Intense',
  'Vivid',
  'Deep',
  'Dark',
] as const;

export const FANCY_OVERTONE_OPTIONS = [
  'None',
  'Brownish',
  'Grayish',
  'Greenish',
  'Orangy',
  'Pinkish',
  'Purplish',
  'Yellowish',
  'Bluish',
] as const;

export const FANCY_MAIN_COLOR_OPTIONS = [
  'Yellow',
  'Pink',
  'Blue',
  'Green',
  'Brown',
  'Orange',
  'Champagne',
  'Cognac',
  'Chameleon',
  'Red',
  'Gray',
  'Black',
] as const;

const INTENSITY_ALIASES: Array<[RegExp, string]> = [
  [/\bfancy\s+very\s+light\b|\bf\.?\s*v\.?\s*light\b/i, 'Very Light'],
  [/\bvery\s+light\b|\bv\.?\s*light\b/i, 'Very Light'],
  [/\bfancy\s+light\b|\bf\.?\s*light\b/i, 'Fancy Light'],
  [/\bfancy\s+intense\b|\bf\.?\s*intense\b/i, 'Intense'],
  [/\bfancy\s+vivid\b|\bf\.?\s*vivid\b/i, 'Vivid'],
  [/\bfancy\s+deep\b|\bf\.?\s*deep\b/i, 'Deep'],
  [/\bfancy\s+dark\b|\bf\.?\s*dark\b/i, 'Dark'],
  [/\bfaint\b/i, 'Faint'],
  [/\blight\b/i, 'Light'],
  [/\bintense\b/i, 'Intense'],
  [/\bvivid\b/i, 'Vivid'],
  [/\bdeep\b/i, 'Deep'],
  [/\bdark\b/i, 'Dark'],
  [/\bfancy\b/i, 'Fancy'],
];

const OVERTONE_ALIASES: Array<[RegExp, string]> = [
  [/\bbrownish\b|\bbrowny\b/i, 'Brownish'],
  [/\bgrayish\b|\bgreyish\b/i, 'Grayish'],
  [/\bgreenish\b/i, 'Greenish'],
  [/\borangy\b|\borangeish\b|\borangish\b/i, 'Orangy'],
  [/\bpinkish\b/i, 'Pinkish'],
  [/\bpurplish\b|\bpurpleish\b/i, 'Purplish'],
  [/\byellowish\b/i, 'Yellowish'],
  [/\bbluish\b|\bblueish\b/i, 'Bluish'],
];

const MAIN_COLOR_ALIASES: Array<[RegExp, string]> = [
  [/\bchameleon\b/i, 'Chameleon'],
  [/\bchampagne\b/i, 'Champagne'],
  [/\bcognac\b/i, 'Cognac'],
  [/\byellow\b/i, 'Yellow'],
  [/\bpink\b/i, 'Pink'],
  [/\bblue\b/i, 'Blue'],
  [/\bgreen\b/i, 'Green'],
  [/\bbrown\b/i, 'Brown'],
  [/\borange\b/i, 'Orange'],
  [/\bred\b/i, 'Red'],
  [/\bgray\b|\bgrey\b/i, 'Gray'],
  [/\bblack\b/i, 'Black'],
  [/\bpurple\b/i, 'Purple'],
  [/\bviolet\b/i, 'Violet'],
];

const FANCY_SHORTHANDS: Record<
  string,
  { fancyIntensity: string; fancyOvertone: string; fancyColor: string }
> = {
  FY: { fancyIntensity: 'Fancy', fancyOvertone: 'None', fancyColor: 'Yellow' },
  FLY: { fancyIntensity: 'Fancy Light', fancyOvertone: 'None', fancyColor: 'Yellow' },
  FIY: { fancyIntensity: 'Intense', fancyOvertone: 'None', fancyColor: 'Yellow' },
  FVY: { fancyIntensity: 'Vivid', fancyOvertone: 'None', fancyColor: 'Yellow' },
  FDY: { fancyIntensity: 'Deep', fancyOvertone: 'None', fancyColor: 'Yellow' },
  FBY: { fancyIntensity: 'Fancy', fancyOvertone: 'Brownish', fancyColor: 'Yellow' },
  FIBY: { fancyIntensity: 'Intense', fancyOvertone: 'Brownish', fancyColor: 'Yellow' },
  FOY: { fancyIntensity: 'Fancy', fancyOvertone: 'Orangy', fancyColor: 'Yellow' },
  FIOY: { fancyIntensity: 'Intense', fancyOvertone: 'Orangy', fancyColor: 'Yellow' },
  FVOY: { fancyIntensity: 'Vivid', fancyOvertone: 'Orangy', fancyColor: 'Yellow' },
  FGY: { fancyIntensity: 'Fancy', fancyOvertone: 'Greenish', fancyColor: 'Yellow' },
  FP: { fancyIntensity: 'Fancy', fancyOvertone: 'None', fancyColor: 'Pink' },
  FIP: { fancyIntensity: 'Intense', fancyOvertone: 'None', fancyColor: 'Pink' },
  FVP: { fancyIntensity: 'Vivid', fancyOvertone: 'None', fancyColor: 'Pink' },
};

function toTitleCase(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function isNoneValue(val?: string): boolean {
  if (!val) return true;
  const v = val.trim().toLowerCase();
  return v === '' || v === 'none' || v === 'nil' || v === 'na' || v === 'n/a' || v === '-';
}

function matchIntensityAlias(raw?: string): string | undefined {
  if (!raw || isNoneValue(raw)) return undefined;
  const cleaned = raw.trim();
  if (isWhiteGradeString(cleaned)) return undefined;
  for (const [pattern, canonical] of INTENSITY_ALIASES) {
    if (pattern.test(cleaned)) return canonical;
  }
  return undefined;
}

export function normalizeFancyIntensity(raw?: string): string | undefined {
  if (!raw || isNoneValue(raw)) return undefined;
  const cleaned = raw.trim();
  if (isWhiteGradeString(cleaned)) return undefined;
  return matchIntensityAlias(cleaned) || toTitleCase(cleaned);
}

export function normalizeFancyOvertone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim();
  if (isNoneValue(cleaned)) return 'None';
  if (isWhiteGradeString(cleaned)) return undefined;
  for (const [pattern, canonical] of OVERTONE_ALIASES) {
    if (pattern.test(cleaned)) return canonical;
  }
  return toTitleCase(cleaned);
}

export function normalizeFancyMainColor(raw?: string): string | undefined {
  if (!raw || isNoneValue(raw)) return undefined;
  const cleaned = raw.trim();
  if (isWhiteGradeString(cleaned)) return undefined;
  for (const [pattern, canonical] of MAIN_COLOR_ALIASES) {
    if (pattern.test(cleaned)) return canonical;
  }
  if (/^[D-Z](?:\s*-\s*[D-Z])?$/i.test(cleaned)) return undefined;
  return toTitleCase(cleaned);
}

function isWhiteGradeString(raw: string): boolean {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!cleaned) return false;
  if (/^[D-Z]$/.test(cleaned)) return true;
  if (/^[D-Z][-–~][D-Z]$/.test(cleaned)) return true;
  if (/^(DE|EF|FG|GH|HI|IJ|JK|KL|LM|MN|NO|OP|PQ|QR|RS|ST|TU|UV|VW|WX|XY|YZ)$/.test(cleaned)) {
    return true;
  }
  return false;
}

export interface ResolvedFancyDiamondColor {
  isFancy: boolean;
  color: string;
  fancyIntensity?: string;
  fancyOvertone?: string;
  fancyColor?: string;
}

export function resolveFancyDiamondColor(input: {
  color?: string;
  fancyColor?: string;
  fancyIntensity?: string;
  fancyOvertone?: string;
}): ResolvedFancyDiamondColor {
  const rawColor = (input.color || '').trim();
  const shorthand = FANCY_SHORTHANDS[rawColor.toUpperCase()];

  const explicitIntensity = normalizeFancyIntensity(input.fancyIntensity);
  const explicitOvertone = normalizeFancyOvertone(input.fancyOvertone);
  const explicitMainColor = normalizeFancyMainColor(input.fancyColor);

  const hasExplicitFancy =
    Boolean(explicitIntensity) ||
    Boolean(explicitMainColor) ||
    (Boolean(explicitOvertone) && explicitOvertone !== 'None');

  if (!hasExplicitFancy && (!rawColor || isWhiteGradeString(rawColor))) {
    const white = rawColor ? rawColor.toUpperCase() : 'D';
    return { isFancy: false, color: white };
  }

  const parsedIntensity = shorthand?.fancyIntensity || matchIntensityAlias(rawColor);
  const parsedOvertone =
    shorthand?.fancyOvertone ||
    (rawColor
      ? (() => {
          for (const [pattern, canonical] of OVERTONE_ALIASES) {
            if (pattern.test(rawColor)) return canonical;
          }
          return undefined;
        })()
      : undefined);
  const parsedMainColor = shorthand?.fancyColor || normalizeFancyMainColor(rawColor);

  const hasFancyCue =
    hasExplicitFancy ||
    Boolean(shorthand) ||
    Boolean(parsedIntensity) ||
    Boolean(parsedMainColor) ||
    Boolean(parsedOvertone);

  if (!hasFancyCue) {
    const white = rawColor ? rawColor.toUpperCase() : 'D';
    return { isFancy: false, color: white };
  }

  // If rawColor is e.g. 'D' and user didn't pass fancy cues, handled above;
  // if rawColor was 'D' ONLY as a default fallback while user passed FancyYellow/Intensity:
  const finalIntensity =
    explicitIntensity ||
    parsedIntensity ||
    'Fancy';

  const finalOvertone =
    explicitOvertone !== undefined
      ? explicitOvertone
      : parsedOvertone || 'None';

  const finalMainColor =
    explicitMainColor ||
    parsedMainColor ||
    (rawColor && !isWhiteGradeString(rawColor) && !matchIntensityAlias(rawColor)
      ? toTitleCase(rawColor)
      : 'Yellow');

  // Build GIA-standard full fancy color grade string
  const prefix =
    finalIntensity === 'Faint' ||
    finalIntensity === 'Very Light' ||
    finalIntensity === 'Light' ||
    finalIntensity === 'Fancy Light' ||
    finalIntensity === 'Fancy'
      ? finalIntensity
      : `Fancy ${finalIntensity}`;

  const parts = [prefix];
  if (finalOvertone && finalOvertone !== 'None') {
    parts.push(finalOvertone);
  }
  parts.push(finalMainColor);

  return {
    isFancy: true,
    color: parts.join(' '),
    fancyIntensity: finalIntensity,
    fancyOvertone: finalOvertone,
    fancyColor: finalMainColor,
  };
}

export function extractFancyParts(stone: {
  color: string;
  fancyIntensity?: string;
  fancyOvertone?: string;
  fancyColor?: string;
}): ResolvedFancyDiamondColor {
  return resolveFancyDiamondColor({
    color: stone.color,
    fancyColor: stone.fancyColor,
    fancyIntensity: stone.fancyIntensity,
    fancyOvertone: stone.fancyOvertone,
  });
}
