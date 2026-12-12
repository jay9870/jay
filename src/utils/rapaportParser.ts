import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { buildDec2026RapaportEntries } from '../data/rapaportDefaults';
import {
  DiamondItem,
  RapaportGridEntry,
  RapaportSheetMeta,
  RapaportSheetType,
} from '../types';
import { extractFancyParts } from './fancyColor';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const RAP_CLARITY_ORDER = [
  'IF',
  'VVS1',
  'VVS2',
  'VS1',
  'VS2',
  'SI1',
  'SI2',
  'SI3',
  'I1',
  'I2',
  'I3',
] as const;

export const RAP_COLOR_ORDER = ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'] as const;

export const ALL_DIAMOND_COLORS = [
  'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

export interface RapBracketAnchor {
  min: number;
  max: number;
  label: string;
  basePdf: number; // In hundreds of USD/ct for D-VVS1 anchor (+00 = USD/ct)
  sampleDisc: number;
  testCarat: number;
}

// Official Rapaport Dec 4, 2026 (Vol. 49 No. 47) D-VVS1 (and D-F IF-VVS <0.30) PDF values (in hundreds of USD/ct; add 00 for USD/ct)
export const ROUND_BRACKET_ANCHORS: RapBracketAnchor[] = [
  { min: 0.01, max: 0.03, label: '0.01–0.03', basePdf: 7.6, sampleDisc: -20, testCarat: 0.02 },
  { min: 0.04, max: 0.07, label: '0.04–0.07', basePdf: 8.6, sampleDisc: -22, testCarat: 0.05 },
  { min: 0.08, max: 0.14, label: '0.08–0.14', basePdf: 10.1, sampleDisc: -24, testCarat: 0.1 },
  { min: 0.15, max: 0.17, label: '0.15–0.17', basePdf: 11.3, sampleDisc: -25, testCarat: 0.16 },
  { min: 0.18, max: 0.22, label: '0.18–0.22', basePdf: 12.3, sampleDisc: -26, testCarat: 0.2 },
  { min: 0.23, max: 0.29, label: '0.23–0.29', basePdf: 15.0, sampleDisc: -28, testCarat: 0.25 },
  { min: 0.3, max: 0.39, label: '0.30–0.39', basePdf: 23, sampleDisc: -32, testCarat: 0.35 },
  { min: 0.4, max: 0.49, label: '0.40–0.49', basePdf: 25, sampleDisc: -31, testCarat: 0.44 },
  { min: 0.5, max: 0.69, label: '0.50–0.69', basePdf: 37, sampleDisc: -30, testCarat: 0.54 },
  { min: 0.7, max: 0.89, label: '0.70–0.89', basePdf: 51, sampleDisc: -30, testCarat: 0.78 },
  { min: 0.9, max: 0.99, label: '0.90–0.99', basePdf: 82, sampleDisc: -29, testCarat: 0.92 },
  { min: 1.0, max: 1.49, label: '1.00–1.49', basePdf: 118, sampleDisc: -34, testCarat: 1.35 },
  { min: 1.5, max: 1.99, label: '1.50–1.99', basePdf: 178, sampleDisc: -28, testCarat: 1.52 },
  { min: 2.0, max: 2.99, label: '2.00–2.99', basePdf: 275, sampleDisc: -30, testCarat: 2.05 },
  { min: 3.0, max: 3.99, label: '3.00–3.99', basePdf: 460, sampleDisc: -28, testCarat: 3.15 },
  { min: 4.0, max: 4.99, label: '4.00–4.99', basePdf: 645, sampleDisc: -26, testCarat: 4.1 },
  { min: 5.0, max: 5.99, label: '5.00–5.99', basePdf: 855, sampleDisc: -24, testCarat: 5.2 },
  { min: 10.0, max: 10.99, label: '10.00–10.99', basePdf: 1300, sampleDisc: -22, testCarat: 10.25 },
];

export const PEAR_BRACKET_ANCHORS: RapBracketAnchor[] = [
  { min: 0.18, max: 0.22, label: '0.18–0.22', basePdf: 12.7, sampleDisc: -28, testCarat: 0.2 },
  { min: 0.23, max: 0.29, label: '0.23–0.29', basePdf: 15.0, sampleDisc: -30, testCarat: 0.25 },
  { min: 0.3, max: 0.39, label: '0.30–0.39', basePdf: 21, sampleDisc: -34, testCarat: 0.34 },
  { min: 0.4, max: 0.49, label: '0.40–0.49', basePdf: 24, sampleDisc: -33, testCarat: 0.42 },
  { min: 0.5, max: 0.69, label: '0.50–0.69', basePdf: 28, sampleDisc: -32, testCarat: 0.58 },
  { min: 0.7, max: 0.89, label: '0.70–0.89', basePdf: 40, sampleDisc: -31, testCarat: 0.76 },
  { min: 0.9, max: 0.99, label: '0.90–0.99', basePdf: 58, sampleDisc: -30, testCarat: 0.94 },
  { min: 1.0, max: 1.49, label: '1.00–1.49', basePdf: 82, sampleDisc: -34, testCarat: 1.35 },
  { min: 1.5, max: 1.99, label: '1.50–1.99', basePdf: 132, sampleDisc: -25, testCarat: 1.8 },
  { min: 2.0, max: 2.99, label: '2.00–2.99', basePdf: 200, sampleDisc: -31, testCarat: 2.04 },
  { min: 3.0, max: 3.99, label: '3.00–3.99', basePdf: 355, sampleDisc: -29, testCarat: 3.12 },
  { min: 4.0, max: 4.99, label: '4.00–4.99', basePdf: 460, sampleDisc: -27, testCarat: 4.18 },
  { min: 5.0, max: 5.99, label: '5.00–5.99', basePdf: 635, sampleDisc: -25, testCarat: 5.15 },
  { min: 10.0, max: 10.99, label: '10.00–10.99', basePdf: 1075, sampleDisc: -23, testCarat: 10.18 },
];

const CLARITY_ORDER = RAP_CLARITY_ORDER;
const COLOR_ORDER = RAP_COLOR_ORDER;

const COLOR_FACTOR: Record<string, number> = {
  D: 1.0,
  E: 0.92,
  F: 0.85,
  G: 0.77,
  H: 0.69,
  I: 0.61,
  J: 0.53,
  K: 0.45,
  L: 0.38,
  M: 0.32,
};

const CLARITY_FACTOR: Record<string, number> = {
  IF: 1.18,
  VVS1: 1.0,
  VVS2: 0.91,
  VS1: 0.857,
  VS2: 0.78,
  SI1: 0.67,
  SI2: 0.56,
  SI3: 0.46,
  I1: 0.36,
  I2: 0.27,
  I3: 0.20,
};

export function isRoundShape(shape: string): boolean {
  const s = shape.trim().toLowerCase();
  return (
    s === 'round' ||
    s === 'circular' ||
    s === 'cir. bril.' ||
    s === 'rb' ||
    s === 'rd' ||
    s === 'brilliant' ||
    s === 'round brilliant' ||
    s === 'round cut'
  );
}

export function normalizeClarity(clarity: string): string {
  const c = clarity.trim().toUpperCase().replace(/\s+/g, '');
  if (c === 'FL' || c === 'FL/IF' || c === 'IF/FL' || c === 'FL-IF') return 'IF';
  if ((CLARITY_ORDER as readonly string[]).includes(c)) return c;
  return 'VS1';
}

export function normalizeRapColor(color: string): string {
  const c = color.trim().toUpperCase().charAt(0);
  if ((COLOR_ORDER as readonly string[]).includes(c)) return c;
  if (c >= 'N' && c <= 'Z') return 'M';
  return 'D';
}

export function findRapBracket(carat: number, sheetType: RapaportSheetType): RapBracketAnchor {
  const table = sheetType === 'round' ? ROUND_BRACKET_ANCHORS : PEAR_BRACKET_ANCHORS;
  const exact = table.find((b) => carat >= b.min - 1e-6 && carat <= b.max + 1e-6);
  if (exact) return exact;
  if (carat < table[0].min) return table[0];
  const lower = [...table].filter((b) => carat >= b.min - 1e-6).sort((a, b) => b.min - a.min);
  return lower[0] || table[table.length - 1];
}

let cachedRoundBaseline: RapaportGridEntry[] | null = null;
let cachedPearBaseline: RapaportGridEntry[] | null = null;

export function buildBaselineRapaportEntries(sheetType: RapaportSheetType): RapaportGridEntry[] {
  if (sheetType === 'round') {
    if (!cachedRoundBaseline) {
      cachedRoundBaseline = buildDec2026RapaportEntries('round', 'baseline');
    }
    return cachedRoundBaseline;
  }
  if (!cachedPearBaseline) {
    cachedPearBaseline = buildDec2026RapaportEntries('pear', 'baseline');
  }
  return cachedPearBaseline;
}

function lookupFromEntriesOnly(
  carat: number,
  normColor: string,
  normClarity: string,
  entries: RapaportGridEntry[]
): number | null {
  if (!entries || entries.length === 0) return null;

  const exactMatches = entries.filter(
    (e) =>
      carat >= e.minCarat - 1e-6 &&
      carat <= e.maxCarat + 1e-6 &&
      e.color.toUpperCase() === normColor &&
      e.clarity.toUpperCase() === normClarity &&
      e.priceUsdPerCarat > 0
  );

  if (exactMatches.length > 0) {
    exactMatches.sort((a, b) => {
      const aPdf = a.source === 'pdf' ? 0 : 1;
      const bPdf = b.source === 'pdf' ? 0 : 1;
      if (aPdf !== bPdf) return aPdf - bPdf;
      return a.maxCarat - a.minCarat - (b.maxCarat - b.minCarat);
    });
    return exactMatches[0].priceUsdPerCarat;
  }

  // If a 10-clarity PDF omitted SI3, interpolate between SI2 and I1 inside that exact PDF bracket
  if (normClarity === 'SI3') {
    const pdfInBracket = entries.filter(
      (e) =>
        e.source === 'pdf' &&
        carat >= e.minCarat - 1e-6 &&
        carat <= e.maxCarat + 1e-6 &&
        e.color.toUpperCase() === normColor &&
        e.priceUsdPerCarat > 0
    );
    const si2 = pdfInBracket.find((e) => e.clarity.toUpperCase() === 'SI2');
    const i1 = pdfInBracket.find((e) => e.clarity.toUpperCase() === 'I1');
    if (si2 && i1) {
      return Math.round((si2.priceUsdPerCarat + i1.priceUsdPerCarat) / 2);
    }
  }

  // Handle carats in gaps (e.g. 6.00-9.99 ct using 5.00-5.99 ct), >= 11.00 ct using 10.00-10.99 ct,
  // or < 0.18 ct on Pear using 0.18-0.22 ct
  const matchingGradeEntries = entries.filter(
    (e) =>
      e.color.toUpperCase() === normColor &&
      e.clarity.toUpperCase() === normClarity &&
      e.priceUsdPerCarat > 0
  );
  if (matchingGradeEntries.length > 0) {
    const sortedBySourceAndMin = [...matchingGradeEntries].sort((a, b) => {
      const aPdf = a.source === 'pdf' ? 0 : 1;
      const bPdf = b.source === 'pdf' ? 0 : 1;
      if (aPdf !== bPdf) return aPdf - bPdf;
      return b.maxCarat - a.maxCarat;
    });
    const belowOrEqual = sortedBySourceAndMin.filter((e) => carat >= e.minCarat - 1e-6);
    if (belowOrEqual.length > 0) {
      return belowOrEqual[0].priceUsdPerCarat;
    }
    const lowestBracket = [...matchingGradeEntries].sort((a, b) => a.minCarat - b.minCarat)[0];
    if (lowestBracket) {
      return lowestBracket.priceUsdPerCarat;
    }
  }

  return null;
}

export function getBaselineRapaportPdfCode(
  carat: number,
  color: string,
  clarity: string,
  sheetType: RapaportSheetType
): number {
  const normColor = normalizeRapColor(color);
  const normClarity = normalizeClarity(clarity);
  const baselineEntries = buildBaselineRapaportEntries(sheetType);
  const exactUsd = lookupFromEntriesOnly(carat, normColor, normClarity, baselineEntries);
  if (exactUsd !== null) {
    return Number((exactUsd / 100).toFixed(2));
  }
  const bracket = findRapBracket(carat, sheetType);
  const cFactor = COLOR_FACTOR[normColor] ?? 0.69;
  const clFactor = CLARITY_FACTOR[normClarity] ?? 0.857;
  return Math.max(4, Math.round(bracket.basePdf * cFactor * clFactor));
}

export function getBaselineRapaportUsd(
  carat: number,
  color: string,
  clarity: string,
  sheetType: RapaportSheetType
): number {
  const normColor = normalizeRapColor(color);
  const normClarity = normalizeClarity(clarity);
  const baselineEntries = buildBaselineRapaportEntries(sheetType);
  const exactUsd = lookupFromEntriesOnly(carat, normColor, normClarity, baselineEntries);
  if (exactUsd !== null) {
    return exactUsd;
  }
  return Math.round(getBaselineRapaportPdfCode(carat, color, clarity, sheetType) * 100);
}

export function lookupRapaportUsdPerCarat(
  carat: number,
  color: string,
  clarity: string,
  sheetType: RapaportSheetType,
  entries?: RapaportGridEntry[]
): number {
  if (extractFancyParts({ color }).isFancy) {
    return 0;
  }
  const normColor = normalizeRapColor(color);
  const normClarity = normalizeClarity(clarity);

  if (entries && entries.length > 0) {
    const found = lookupFromEntriesOnly(carat, normColor, normClarity, entries);
    if (found !== null) return found;
  }

  return getBaselineRapaportUsd(carat, color, clarity, sheetType);
}

// ---------- Token & Table Parsing Internals ----------

interface PositionedToken {
  text: string;
  x: number;
  y: number;
  width: number;
  centerX: number;
}

interface RawCellCandidate {
  minCarat: number;
  maxCarat: number;
  color: string;
  clarity: string;
  rawValue: number;
  hadDollar: boolean;
}

function normalizeColorRangeInput(token: string): string[] {
  const clean = token.trim().toUpperCase().replace(/\s+/g, '');
  if (/^[D-M]$/.test(clean)) return [clean];
  if (/^[N-Z]$/.test(clean)) return ['M'];

  const rangeMatch = clean.match(/^([D-Z])[-–~]([D-Z])$/);
  if (rangeMatch) {
    const start = rangeMatch[1].charCodeAt(0);
    const end = rangeMatch[2].charCodeAt(0);
    const out = new Set<string>();
    for (let c = Math.min(start, end); c <= Math.max(start, end); c += 1) {
      const ch = String.fromCharCode(c);
      out.add(ch > 'M' ? 'M' : ch);
    }
    return Array.from(out);
  }
  return [];
}

function expandClarityHeaderToken(raw: string): string[] {
  const clean = raw
    .trim()
    .toUpperCase()
    .replace(/[()[\],.;:]/g, '');
  if (!clean) return [];
  if (clean === 'FL' || clean === 'FL/IF' || clean === 'IF/FL' || clean === 'FL-IF') {
    return ['IF'];
  }
  if (clean === 'IF-VVS' || clean === 'IF/VVS') {
    return ['IF', 'VVS1', 'VVS2'];
  }
  if (clean === 'VVS' || clean === 'VVS1-2' || clean === 'VVS1-VVS2') {
    return ['VVS1', 'VVS2'];
  }
  if (clean === 'VS' || clean === 'VS1-2' || clean === 'VS1-VS2') {
    return ['VS1', 'VS2'];
  }
  if ((CLARITY_ORDER as readonly string[]).includes(clean)) {
    return [clean];
  }
  return [];
}

function isClaritySequenceToken(raw: string): boolean {
  return expandClarityHeaderToken(raw).length > 0;
}

function clarityRank(clarity: string): number {
  const idx = CLARITY_ORDER.indexOf(clarity as (typeof CLARITY_ORDER)[number]);
  return idx >= 0 ? idx : 999;
}

function parseCaratBracketFromText(text: string): { min: number; max: number } | null {
  if (!text) return null;
  // Normalize ".30" / ". 30" -> "0.30" and fix spaces around decimal dots inside header labels
  const normalized = text
    .replace(/\u2013|\u2014|~/g, '-')
    .replace(/(^|[^\d.])\.\s*(\d{1,2})\b/g, '$10.$2')
    .replace(/(\d+)\s*\.\s*(\d{2})/g, '$1.$2');

  // Prefer explicit range matches like (0.30 - 0.39 CT.) or 1.00 - 1.49 or 5.00 - 5.99
  const rangeRegex = /(\d+\.\d{1,2})\s*(?:-|to)+\s*(\d+\.\d{1,2})/gi;
  let match: RegExpExecArray | null;
  const candidates: Array<{ min: number; max: number; score: number }> = [];

  while ((match = rangeRegex.exec(normalized)) !== null) {
    const a = parseFloat(match[1]);
    const b = parseFloat(match[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && a >= 0.01 && b >= a && b <= 30) {
      const ctxSlice = normalized.slice(
        Math.max(0, match.index - 4),
        Math.min(normalized.length, match.index + match[0].length + 8)
      );
      const hasCtHint = /ct|carat|\(/i.test(ctxSlice) ? 2 : 0;
      const reasonableSpan = b - a <= 5.5 ? 1 : 0;
      candidates.push({ min: a, max: b, score: hasCtHint + reasonableSpan });
    }
  }

  if (candidates.length > 0) {
    // Take highest score, or last match closest to header row
    candidates.sort((a, b) => b.score - a.score);
    return { min: candidates[0].min, max: candidates[0].max };
  }

  // Open-ended 10.00+ or 10.00 CT.+ or 5.00+
  const plusMatch = normalized.match(/(\d+(?:\.\d{1,2})?)\s*(?:\+|&\s*up|plus|ct\.?\s*\+)/i);
  if (plusMatch) {
    const a = parseFloat(plusMatch[1]);
    if (Number.isFinite(a) && a >= 1.0 && a <= 25.0) {
      return { min: a, max: 99.99 };
    }
  }

  return null;
}

function parsePriceCellToken(raw: string): { value: number; hadDollar: boolean } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/%$/.test(trimmed)) return null; // Percentage change / discount, not a Rap price
  if (/^[-–—]+$/.test(trimmed) || /^(n\/?a|na)$/i.test(trimmed)) return null;

  const hadDollar = /\$/.test(trimmed);
  // Strip optional change indicators like trailing '*', '+', '•' or surrounding commas/$
  const cleaned = trimmed.replace(/[$,*+•\s]/g, '');
  if (!/^\d+(?:\.\d+)?$/.test(cleaned)) return null;

  const num = parseFloat(cleaned);
  if (!Number.isFinite(num) || num <= 0 || num >= 500000) return null;
  return { value: num, hadDollar };
}

function groupTokensIntoRows(
  tokens: PositionedToken[],
  yTolerance = 3.5
): Array<{ y: number; tokens: PositionedToken[] }> {
  const sorted = [...tokens].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: Array<{ y: number; tokens: PositionedToken[] }> = [];

  for (const tok of sorted) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - tok.y) <= yTolerance) {
      last.tokens.push(tok);
      // Keep running average y so tight rows stay aligned
      last.y = last.tokens.reduce((sum, t) => sum + t.y, 0) / last.tokens.length;
    } else {
      rows.push({ y: tok.y, tokens: [tok] });
    }
  }

  for (const r of rows) {
    r.tokens.sort((a, b) => a.x - b.x);
  }
  return rows;
}

function splitMultiValueTokens(tokens: PositionedToken[]): PositionedToken[] {
  const claritySeqRegex =
    /(?:FL\/IF|FL-IF|IF-VVS|IF\/VVS|VVS1-2|VVS1-VVS2|VS1-2|VS1-VS2|VVS1|VVS2|VVS|VS1|VS2|VS|SI1|SI2|SI3|IF|FL|I1|I2|I3)/gi;

  const out: PositionedToken[] = [];
  for (const tok of tokens) {
    // Do not split carat range headers like "(.30 - .39 CT.)"
    if (parseCaratBracketFromText(tok.text)) {
      out.push(tok);
      continue;
    }

    const parts = tok.text.split(/\s+/).filter(Boolean);
    const totalChars = Math.max(1, tok.text.length);

    if (parts.length > 1) {
      let cursor = 0;
      for (const part of parts) {
        const idx = tok.text.indexOf(part, cursor);
        const fracStart = Math.max(0, idx) / totalChars;
        const fracWidth = part.length / totalChars;
        const subWidth = Math.max(4, tok.width * fracWidth);
        const subX = tok.x + tok.width * fracStart;

        // Further split if multiple clarity tags were glued with zero whitespace (e.g. "VVS1VVS2VS1")
        const gluedMatches = Array.from(part.matchAll(claritySeqRegex));
        const gluedJoinedLen = gluedMatches.reduce((s, m) => s + m[0].length, 0);
        if (gluedMatches.length >= 2 && gluedJoinedLen === part.length) {
          for (const gm of gluedMatches) {
            const gIdx = gm.index ?? 0;
            const gFracStart = gIdx / Math.max(1, part.length);
            const gFracW = gm[0].length / Math.max(1, part.length);
            const gw = Math.max(4, subWidth * gFracW);
            const gx = subX + subWidth * gFracStart;
            out.push({
              text: gm[0],
              x: gx,
              y: tok.y,
              width: gw,
              centerX: gx + gw / 2,
            });
          }
        } else {
          out.push({
            text: part,
            x: subX,
            y: tok.y,
            width: subWidth,
            centerX: subX + subWidth / 2,
          });
        }
        cursor = Math.max(cursor, idx + part.length);
      }
      continue;
    }

    // Single non-whitespace token that glued multiple clarities together (e.g. "VVS1VVS2VS1")
    const gluedMatches = Array.from(tok.text.matchAll(claritySeqRegex));
    const gluedJoinedLen = gluedMatches.reduce((s, m) => s + m[0].length, 0);
    if (gluedMatches.length >= 2 && gluedJoinedLen === tok.text.length) {
      for (const gm of gluedMatches) {
        const gIdx = gm.index ?? 0;
        const fracStart = gIdx / totalChars;
        const fracW = gm[0].length / totalChars;
        const subWidth = Math.max(4, tok.width * fracW);
        const subX = tok.x + tok.width * fracStart;
        out.push({
          text: gm[0],
          x: subX,
          y: tok.y,
          width: subWidth,
          centerX: subX + subWidth / 2,
        });
      }
      continue;
    }

    out.push(tok);
  }
  return out;
}

function detectPageShape(tokens: PositionedToken[], pageHeight: number): 'round' | 'pear' | 'unknown' {
  const headerBand = tokens
    .filter((t) => t.y <= pageHeight * 0.28)
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((t) => t.text)
    .join(' ')
    .toUpperCase();

  const hasPearInBanner = /\bPEAR\b|\bFANCY\s+SHAPES?\b/.test(headerBand);
  const hasRoundInBanner = /\bROUND\b|\bBRILLIANT\b/.test(headerBand);

  if (hasPearInBanner && !hasRoundInBanner) return 'pear';
  if (hasRoundInBanner && !hasPearInBanner) return 'round';

  const fullText = tokens.map((t) => t.text).join(' ').toUpperCase();
  const pearMatches = (fullText.match(/\bPEAR\b/g) || []).length;
  const roundMatches = (fullText.match(/\bROUND\b|\bBRILLIANT\b/g) || []).length;
  if (pearMatches > roundMatches && pearMatches >= 1) return 'pear';
  if (roundMatches > pearMatches && roundMatches >= 1) return 'round';
  return 'unknown';
}

interface ClarityColDef {
  clarities: string[];
  centerX: number;
  minX: number;
  maxX: number;
}

interface ClarityHeaderCluster {
  y: number;
  columns: ClarityColDef[];
  minX: number;
  maxX: number;
}

function detectClarityClustersInRow(rowTokens: PositionedToken[]): ClarityHeaderCluster[] {
  const expanded = splitMultiValueTokens(rowTokens);
  const clarityTokens = expanded.filter((t) => isClaritySequenceToken(t.text));
  if (clarityTokens.length < 4) return [];

  const clusters: ClarityHeaderCluster[] = [];
  let current: ClarityColDef[] = [];
  let prevRank = -1;
  let prevRight = -Infinity;

  for (const tok of clarityTokens) {
    const clarities = expandClarityHeaderToken(tok.text);
    const rank = clarityRank(clarities[0]);
    const gap = tok.x - prevRight;

    const startsNewCluster =
      current.length > 0 && (rank <= prevRank || (current.length >= 5 && gap > 38));

    if (startsNewCluster) {
      if (current.length >= 4) {
        clusters.push({
          y: tok.y,
          columns: current,
          minX: current[0].minX,
          maxX: current[current.length - 1].maxX,
        });
      }
      current = [];
      prevRank = -1;
    }

    current.push({
      clarities,
      centerX: tok.centerX,
      minX: tok.x,
      maxX: tok.x + tok.width,
    });
    prevRank = clarityRank(clarities[clarities.length - 1]);
    prevRight = tok.x + tok.width;
  }

  if (current.length >= 4) {
    clusters.push({
      y: clarityTokens[0].y,
      columns: current,
      minX: current[0].minX,
      maxX: current[current.length - 1].maxX,
    });
  }

  return clusters;
}

function parseColorPrefixFromRow(
  rowTokens: PositionedToken[],
  firstColMinX: number
): { colors: string[]; remainingTokens: PositionedToken[] } | null {
  if (rowTokens.length === 0) return null;
  const expanded = splitMultiValueTokens(rowTokens);
  if (expanded.length === 0) return null;

  // Color label must sit on the left side of the table (or before numbers if single-column)
  const first = expanded[0];
  if (first.centerX > firstColMinX + 8) {
    return null;
  }

  // Case 1: Split hyphenated color range like ['D', '-', 'F'] or ['M', '-', 'N']
  if (
    expanded.length >= 4 &&
    /^[A-Z]$/i.test(expanded[0].text) &&
    /^[-–~]$/.test(expanded[1].text) &&
    /^[A-Z]$/i.test(expanded[2].text)
  ) {
    const colors = normalizeColorRangeInput(`${expanded[0].text}-${expanded[2].text}`);
    if (colors.length > 0) {
      return { colors, remainingTokens: expanded.slice(3) };
    }
  }

  // Case 2: Standard single color ("D") or joined range ("M-Z", "D-F")
  const colors = normalizeColorRangeInput(first.text);
  if (colors.length === 0) return null;
  return { colors, remainingTokens: expanded.slice(1) };
}

function parseTableBlock(
  pageTokens: PositionedToken[],
  headerCluster: ClarityHeaderCluster,
  regionMinX: number,
  regionMaxX: number,
  blockTopY: number,
  blockBottomY: number,
  fallbackBracket: { min: number; max: number } | null
): RawCellCandidate[] {
  // Look right above headerCluster.y for the size bracket header inside this column region
  const bracketTokens = pageTokens
    .filter(
      (t) =>
        t.y >= blockTopY &&
        t.y <= headerCluster.y + 3 &&
        t.centerX >= regionMinX - 18 &&
        t.centerX <= regionMaxX + 18
    )
    .sort((a, b) => b.y - a.y || a.x - b.x); // closest above header first

  let activeBracket: { min: number; max: number } | null = null;
  // Scan row-by-row upward from headerCluster.y (max 45pt) for bracket header
  const aboveRows = groupTokensIntoRows(bracketTokens, 4).sort((a, b) => b.y - a.y);
  for (const r of aboveRows) {
    if (headerCluster.y - r.y > 48) continue;
    const rowText = r.tokens.map((t) => t.text).join(' ');
    const found = parseCaratBracketFromText(rowText);
    if (found) {
      activeBracket = found;
      break;
    }
  }

  if (!activeBracket) {
    activeBracket = fallbackBracket;
  }

  // Filter rows strictly below the clarity header down to blockBottomY
  const bodyTokens = pageTokens.filter(
    (t) =>
      t.y > headerCluster.y + 3 &&
      t.y < blockBottomY - 2 &&
      t.centerX >= regionMinX &&
      t.centerX <= regionMaxX
  );
  const bodyRows = groupTokensIntoRows(bodyTokens, 3.5);

  interface ParsedColorRow {
    minCarat: number;
    maxCarat: number;
    colors: string[];
    valueTokens: PositionedToken[];
  }

  const colorRows: ParsedColorRow[] = [];
  const columnsCount = headerCluster.columns.length;
  const firstColMinX = headerCluster.columns[0].minX;

  for (const row of bodyRows) {
    const fullRowText = row.tokens.map((t) => t.text).join(' ');
    const inlineBracket = parseCaratBracketFromText(fullRowText);
    // If another size bracket header sits mid-column under the same clarity header, update bracket
    if (inlineBracket && !/^[D-Z](?:\s*[-–]\s*[D-Z])?\s+/i.test(fullRowText.trim())) {
      activeBracket = inlineBracket;
      continue;
    }

    const parsedColor = parseColorPrefixFromRow(row.tokens, firstColMinX);
    if (!parsedColor) continue;

    // Require at least 2 numeric tokens so prose starting with "I ..." never falsely triggers
    const numericTokens = parsedColor.remainingTokens.filter(
      (t) => parsePriceCellToken(t.text) !== null
    );
    if (numericTokens.length < 2) continue;

    if (!activeBracket) continue;

    colorRows.push({
      minCarat: activeBracket.min,
      maxCarat: activeBracket.max,
      colors: parsedColor.colors,
      valueTokens: parsedColor.remainingTokens,
    });
  }

  if (colorRows.length === 0) return [];

  // Learn empirical data column X centers from full rows (where numeric count === columnsCount)
  const colXSamples: number[][] = Array.from({ length: columnsCount }, () => []);
  for (const cr of colorRows) {
    const nums = cr.valueTokens.filter((t) => parsePriceCellToken(t.text) !== null);
    if (nums.length === columnsCount) {
      nums.forEach((tok, idx) => {
        colXSamples[idx].push(tok.centerX);
      });
    }
  }

  const empiricalColCenterX = headerCluster.columns.map((col, idx) => {
    const samples = colXSamples[idx];
    if (samples.length === 0) return col.centerX;
    const sorted = [...samples].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  });

  // Compute average spacing between columns for nearest-column tolerance
  let spacingSum = 0;
  let spacingCount = 0;
  for (let i = 1; i < empiricalColCenterX.length; i += 1) {
    const diff = empiricalColCenterX[i] - empiricalColCenterX[i - 1];
    if (diff > 3) {
      spacingSum += diff;
      spacingCount += 1;
    }
  }
  const avgSpacing = spacingCount > 0 ? spacingSum / spacingCount : 16;
  const maxMatchDist = Math.max(18, avgSpacing * 0.72);

  const cells: RawCellCandidate[] = [];

  for (const cr of colorRows) {
    const nums = cr.valueTokens
      .map((tok) => ({ tok, parsed: parsePriceCellToken(tok.text) }))
      .filter(
        (item): item is { tok: PositionedToken; parsed: { value: number; hadDollar: boolean } } =>
          item.parsed !== null
      );

    if (nums.length === columnsCount) {
      // Exact 1-to-1 correspondence across all clarity columns
      nums.forEach(({ parsed }, colIdx) => {
        const colDef = headerCluster.columns[colIdx];
        for (const color of cr.colors) {
          for (const clarity of colDef.clarities) {
            cells.push({
              minCarat: cr.minCarat,
              maxCarat: cr.maxCarat,
              color,
              clarity,
              rawValue: parsed.value,
              hadDollar: parsed.hadDollar,
            });
          }
        }
      });
    } else {
      // Partial / gapped row: map each numeric token to nearest clarity column X monotonically
      let minAllowedColIdx = 0;
      for (const { tok, parsed } of nums) {
        let bestIdx = -1;
        let bestDist = Infinity;
        for (let cIdx = minAllowedColIdx; cIdx < columnsCount; cIdx += 1) {
          const dist = Math.abs(tok.centerX - empiricalColCenterX[cIdx]);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = cIdx;
          }
        }
        if (bestIdx >= 0 && bestDist <= maxMatchDist) {
          minAllowedColIdx = bestIdx + 1;
          const colDef = headerCluster.columns[bestIdx];
          for (const color of cr.colors) {
            for (const clarity of colDef.clarities) {
              cells.push({
                minCarat: cr.minCarat,
                maxCarat: cr.maxCarat,
                color,
                clarity,
                rawValue: parsed.value,
                hadDollar: parsed.hadDollar,
              });
            }
          }
        }
      }
    }
  }

  return cells;
}

function parseSpatialPdfPage(
  pageTokens: PositionedToken[],
  pageWidth: number,
  pageHeight: number,
  targetSheetType: RapaportSheetType
): RawCellCandidate[] {
  const rows = groupTokensIntoRows(pageTokens, 3.5);

  // Detect all clarity-header Y-bands and their horizontal table clusters
  interface HeaderBand {
    y: number;
    sectionShape: 'round' | 'pear' | 'unknown';
    clusters: ClarityHeaderCluster[];
  }

  const headerBands: HeaderBand[] = [];
  let runningShape: 'round' | 'pear' | 'unknown' = 'unknown';

  for (const row of rows) {
    const rowStr = row.tokens.map((t) => t.text).join(' ').toUpperCase();
    if (/^\(?\s*(ROUND|BRILLIANT)(\s+DIAMOND|\s+SHAPE|\s*\))?$/i.test(rowStr.trim())) {
      runningShape = 'round';
    } else if (/^\(?\s*(PEAR|FANCY\s+SHAPES?)(\s+DIAMOND|\s+SHAPE|\s*\))?$/i.test(rowStr.trim())) {
      runningShape = 'pear';
    }

    const clusters = detectClarityClustersInRow(row.tokens);
    if (clusters.length > 0) {
      headerBands.push({
        y: row.y,
        sectionShape: runningShape,
        clusters,
      });
    }
  }

  if (headerBands.length === 0) return [];

  // If a single page explicitly splits into both ROUND and PEAR sections, filter to targetSheetType
  const hasRoundSection = headerBands.some((b) => b.sectionShape === 'round');
  const hasPearSection = headerBands.some((b) => b.sectionShape === 'pear');
  const activeBands =
    hasRoundSection && hasPearSection
      ? headerBands.filter((b) => b.sectionShape === targetSheetType)
      : headerBands;

  const pageCandidates: RawCellCandidate[] = [];
  let lastKnownBracket: { min: number; max: number } | null = null;

  for (let bIdx = 0; bIdx < activeBands.length; bIdx += 1) {
    const band = activeBands[bIdx];
    const nextBandY = bIdx + 1 < activeBands.length ? activeBands[bIdx + 1].y - 18 : pageHeight;
    const prevBandY = bIdx > 0 ? activeBands[bIdx - 1].y : 0;
    const bandTopY = Math.max(prevBandY + 2, band.y - 48);

    // Pre-collect color tokens below this band to compute exact inter-column X split boundaries
    const colorMarkers = splitMultiValueTokens(
      pageTokens.filter((t) => t.y > band.y + 4 && t.y < Math.min(nextBandY, band.y + 135))
    ).filter((t) => normalizeColorRangeInput(t.text).length > 0);

    for (let cIdx = 0; cIdx < band.clusters.length; cIdx += 1) {
      const cluster = band.clusters[cIdx];
      let regionMinX = 0;
      if (cIdx > 0) {
        const prevCluster = band.clusters[cIdx - 1];
        // Find leftmost color letter belonging to current cluster (between prevCluster.maxX and cluster.minX)
        const betweenColors = colorMarkers.filter(
          (m) => m.centerX > prevCluster.maxX + 2 && m.centerX < cluster.minX + 6
        );
        if (betweenColors.length > 0) {
          const ownLeftColorX = Math.max(...betweenColors.map((m) => m.x));
          regionMinX = Math.max(prevCluster.maxX + 2, ownLeftColorX - 5);
        } else {
          regionMinX = Math.max(prevCluster.maxX + 2, cluster.minX - 28);
        }
      }

      let regionMaxX = pageWidth + 24;
      if (cIdx + 1 < band.clusters.length) {
        const nextCluster = band.clusters[cIdx + 1];
        const betweenColors = colorMarkers.filter(
          (m) => m.centerX > cluster.maxX + 2 && m.centerX < nextCluster.minX + 6
        );
        if (betweenColors.length > 0) {
          const nextLeftColorX = Math.max(...betweenColors.map((m) => m.x));
          regionMaxX = Math.max(cluster.maxX + 2, nextLeftColorX - 5);
        } else {
          regionMaxX = Math.max(cluster.maxX + 2, nextCluster.minX - 28);
        }
      }

      const cells = parseTableBlock(
        pageTokens,
        cluster,
        regionMinX,
        regionMaxX,
        bandTopY,
        nextBandY,
        lastKnownBracket
      );
      if (cells.length > 0) {
        lastKnownBracket = {
          min: cells[cells.length - 1].minCarat,
          max: cells[cells.length - 1].maxCarat,
        };
        pageCandidates.push(...cells);
      }
    }
  }

  return pageCandidates;
}

function parsePlainTextLinesToCandidates(lines: string[]): RawCellCandidate[] {
  const candidates: RawCellCandidate[] = [];
  let currentMin = 1.0;
  let currentMax = 1.49;
  let activeClarities: string[][] = CLARITY_ORDER.map((c) => [c]);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const bracket = parseCaratBracketFromText(line);
    if (bracket && !/^[D-M](?:-[D-Z])?\s+\d/i.test(line)) {
      currentMin = bracket.min;
      currentMax = bracket.max;
    }

    const headerTokens = line
      .split(/[\s,|;/]+/)
      .map((tok) => expandClarityHeaderToken(tok))
      .filter((arr) => arr.length > 0);

    if (headerTokens.length >= 4) {
      activeClarities = headerTokens;
      continue;
    }

    const tokens = line.split(/[\s,|;]+/).filter(Boolean);
    if (tokens.length < 3) continue;

    const colors = normalizeColorRangeInput(tokens[0]);
    if (colors.length === 0) continue;

    const values = tokens
      .slice(1)
      .map((tok) => parsePriceCellToken(tok))
      .filter((v): v is { value: number; hadDollar: boolean } => v !== null);

    if (values.length < 2) continue;

    colors.forEach((color) => {
      values.forEach((val, idx) => {
        if (idx >= activeClarities.length) return;
        for (const clarity of activeClarities[idx]) {
          candidates.push({
            minCarat: currentMin,
            maxCarat: currentMax,
            color,
            clarity,
            rawValue: val.value,
            hadDollar: val.hadDollar,
          });
        }
      });
    });
  }

  return candidates;
}

function finalizeCandidatesToEntries(candidates: RawCellCandidate[]): {
  parsedEntries: RapaportGridEntry[];
  parsedBrackets: string[];
} {
  if (candidates.length === 0) {
    return { parsedEntries: [], parsedBrackets: [] };
  }

  // Determine whether the file reports in full USD (e.g. $11,400) or Rapaport x100 codes (e.g. 178 -> 17800, 1400 -> 140000)
  const anyHadDollar = candidates.some((c) => c.hadDollar);
  const sortedVals = candidates.map((c) => c.rawValue).sort((a, b) => a - b);
  const medianRaw = sortedVals[Math.floor(sortedVals.length / 2)];
  const isFullUsdSheet = anyHadDollar || medianRaw >= 2000;

  const entriesMap = new Map<string, RapaportGridEntry>();
  const bracketLabels = new Map<string, { min: number; max: number }>();

  for (const c of candidates) {
    const priceUsdPerCarat = isFullUsdSheet
      ? Math.round(c.rawValue)
      : Math.round(c.rawValue * 100);
    if (priceUsdPerCarat <= 0) continue;

    const bKey = `${c.minCarat.toFixed(2)}–${c.maxCarat >= 99 ? '10.99+' : c.maxCarat.toFixed(2)}`;
    bracketLabels.set(bKey, { min: c.minCarat, max: c.maxCarat });

    const key = `${c.minCarat.toFixed(2)}-${c.maxCarat.toFixed(2)}-${c.color}-${c.clarity}`;
    entriesMap.set(key, {
      minCarat: c.minCarat,
      maxCarat: c.maxCarat,
      color: c.color,
      clarity: c.clarity,
      priceUsdPerCarat,
      source: 'pdf',
    });
  }

  const sortedBrackets = Array.from(bracketLabels.entries())
    .sort((a, b) => a[1].min - b[1].min || a[1].max - b[1].max)
    .map(([label]) => label);

  return {
    parsedEntries: Array.from(entriesMap.values()),
    parsedBrackets: sortedBrackets,
  };
}

export async function parseRapaportFile(
  file: File,
  sheetType: RapaportSheetType
): Promise<{
  entries: RapaportGridEntry[];
  parsedCells: number;
  parsedBrackets: string[];
  detectedShape: 'round' | 'pear' | 'mixed';
}> {
  const lower = file.name.toLowerCase();
  let rawCandidates: RawCellCandidate[] = [];
  let detectedShape: 'round' | 'pear' | 'mixed' = sheetType;

  if (lower.endsWith('.pdf')) {
    const buffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: buffer });
    const pdf = await loadingTask.promise;

    const pageExtracts: Array<{
      shape: 'round' | 'pear' | 'unknown';
      width: number;
      height: number;
      tokens: PositionedToken[];
    }> = [];

    for (let p = 1; p <= pdf.numPages; p += 1) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 1.0 });
      const content = await page.getTextContent();
      const tokens: PositionedToken[] = [];

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const text = item.str.trim();
        if (!text) continue;
        const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
        const x = tx[4];
        const y = tx[5];
        const width = Math.max(2, item.width || text.length * 4);
        tokens.push({
          text,
          x,
          y,
          width,
          centerX: x + width / 2,
        });
      }

      const shape = detectPageShape(tokens, viewport.height);
      pageExtracts.push({
        shape,
        width: viewport.width,
        height: viewport.height,
        tokens,
      });
    }

    const hasRoundPage = pageExtracts.some((p) => p.shape === 'round');
    const hasPearPage = pageExtracts.some((p) => p.shape === 'pear');
    if (hasRoundPage && hasPearPage) {
      detectedShape = 'mixed';
    } else if (hasRoundPage) {
      detectedShape = 'round';
    } else if (hasPearPage) {
      detectedShape = 'pear';
    }

    // If multi-page PDF contains both Round and Pear pages, ONLY parse the pages matching requested sheetType
    const pagesToParse =
      hasRoundPage && hasPearPage
        ? pageExtracts.filter((p) => p.shape === sheetType)
        : pageExtracts;

    for (const pageData of pagesToParse) {
      const spatialCells = parseSpatialPdfPage(
        pageData.tokens,
        pageData.width,
        pageData.height,
        sheetType
      );
      if (spatialCells.length > 0) {
        rawCandidates.push(...spatialCells);
      } else {
        // Fallback line-based pass on single-column PDFs if spatial cluster detection had no clarity cluster
        const fallbackRows = groupTokensIntoRows(pageData.tokens, 4).map((r) =>
          r.tokens.map((t) => t.text).join(' ')
        );
        rawCandidates.push(...parsePlainTextLinesToCandidates(fallbackRows));
      }
    }
  } else {
    const text = await file.text();
    const lines = text.split(/\r?\n/);
    rawCandidates = parsePlainTextLinesToCandidates(lines);
  }

  const { parsedEntries, parsedBrackets } = finalizeCandidatesToEntries(rawCandidates);

  if (parsedEntries.length === 0) {
    throw new Error(
      `Could not extract Rapaport price tables from "${file.name}". Please ensure it is a text-based Rapaport PDF or CSV (not a scanned image).`
    );
  }

  // Only keep baseline fallback entries for carat brackets NOT covered by the uploaded PDF
  const pdfBracketRanges = Array.from(
    new Map(
      parsedEntries.map((e) => [`${e.minCarat}-${e.maxCarat}`, { min: e.minCarat, max: e.maxCarat }])
    ).values()
  );

  const nonOverlappingBaseline = buildBaselineRapaportEntries(sheetType).filter((base) => {
    return !pdfBracketRanges.some(
      (pdfR) => base.minCarat <= pdfR.max + 1e-6 && base.maxCarat >= pdfR.min - 1e-6
    );
  });

  return {
    entries: [...parsedEntries, ...nonOverlappingBaseline],
    parsedCells: parsedEntries.length,
    parsedBrackets,
    detectedShape,
  };
}

export function applyRapaportPriceToDiamond(
  diamond: DiamondItem,
  roundSheet: RapaportSheetMeta | null,
  pearSheet: RapaportSheetMeta | null
): DiamondItem {
  if (extractFancyParts(diamond).isFancy) {
    return {
      ...diamond,
      rapListPrice: undefined,
      rapPct: undefined,
    };
  }
  const isRound = isRoundShape(diamond.shape);
  const activeSheet = isRound ? roundSheet : pearSheet;
  if (!activeSheet) return diamond;

  const sheetType: RapaportSheetType = isRound ? 'round' : 'pear';
  const rapListPrice = lookupRapaportUsdPerCarat(
    diamond.carat,
    diamond.color,
    diamond.clarity,
    sheetType,
    activeSheet.entries
  );

  const multiplier = Math.max(0.005, 1 + (diamond.rapPct || 0) / 100);
  const pricePerCarat = Math.max(1, Math.round(rapListPrice * multiplier));
  const totalPrice = Math.max(1, Math.round(pricePerCarat * diamond.carat));

  return {
    ...diamond,
    rapListPrice,
    pricePerCarat,
    totalPrice,
  };
}
