import { DiamondItem, DiamondSearchCriteria } from '../types';
import { isNoneShadeOrMilky, resolveDiamondShadeMilkyBgm } from './bgm';
import { extractFancyParts } from './fancyColor';

const LOCATION_TO_COUNTRIES: Record<string, string[]> = {
  mumbai: ['India', 'Mumbai'],
  surat: ['India', 'Surat'],
  india: ['India'],
  uae: ['UAE', 'United Arab Emirates', 'United Arab Emirates (UAE)', 'Dubai'],
  dubai: ['UAE', 'United Arab Emirates', 'United Arab Emirates (UAE)', 'Dubai'],
  'new york': ['USA', 'United States', 'United States (USA)', 'New York'],
  usa: ['USA', 'United States', 'United States (USA)', 'New York'],
  antwerp: ['Belgium', 'Antwerp'],
  belgium: ['Belgium', 'Antwerp'],
  'hong kong': ['Hong Kong'],
  'tel aviv': ['Israel', 'Tel Aviv'],
  israel: ['Israel', 'Tel Aviv'],
  london: ['United Kingdom', 'UK'],
  'united kingdom': ['United Kingdom', 'UK'],
  geneva: ['Switzerland'],
  switzerland: ['Switzerland'],
};

const SHAPE_ALIASES: Record<string, string[]> = {
  round: ['round', 'circular', 'cir. bril.'],
  circular: ['round', 'circular', 'cir. bril.'],
  'cir. bril.': ['round', 'circular', 'cir. bril.'],
  'cus. mod.': ['cus. mod.', 'cus. bril.', 'cushion', 'cushion modified'],
  'cus. bril.': ['cus. bril.', 'cus. mod.', 'cushion', 'cushion brilliant'],
  cushion: ['cushion', 'cus. mod.', 'cus. bril.'],
  emerald: ['emerald', 'sq. emer.'],
  'sq. emer.': ['sq. emer.', 'emerald', 'square emerald'],
  radiant: ['radiant', 'sq. rad.'],
  'sq. rad.': ['sq. rad.', 'radiant', 'square radiant'],
  baguette: ['baguette', 'tap. bag.'],
  'tap. bag.': ['tap. bag.', 'baguette', 'tapered baguette'],
};

function matchesShape(diamondShape: string, selectedShapes: string[]): boolean {
  const ds = diamondShape.trim().toLowerCase();
  return selectedShapes.some((sel) => {
    const s = sel.trim().toLowerCase();
    if (ds === s) return true;
    const aliases = SHAPE_ALIASES[s] || SHAPE_ALIASES[ds];
    return aliases ? aliases.includes(ds) && aliases.includes(s) : false;
  });
}

export function doesDiamondMatchLocation(location: string, selectedLocations: string[]): boolean {
  if (selectedLocations.length === 0) return true;
  const normalized = location.trim().toLowerCase();
  const parts = normalized.split(',').map((p) => p.trim()).filter(Boolean);
  const mapped = [
    ...(LOCATION_TO_COUNTRIES[normalized] || []),
    ...parts.flatMap((p) => LOCATION_TO_COUNTRIES[p] || [p]),
    location,
  ];
  return selectedLocations.some((sel) => {
    const s = sel.trim().toLowerCase();
    return (
      normalized === s ||
      mapped.some((m) => m.toLowerCase() === s) ||
      parts.some((p) => s.includes(p))
    );
  });
}

export function filterDiamonds(
  diamonds: DiamondItem[],
  criteria: DiamondSearchCriteria,
  overrideQuery?: string
): DiamondItem[] {
  const minCt = parseFloat(criteria.caratFrom);
  const maxCt = parseFloat(criteria.caratTo);
  const q = (overrideQuery !== undefined ? overrideQuery : criteria.query).trim().toLowerCase();

  return diamonds.filter((d) => {
    if (d.origin.toLowerCase() !== criteria.origin.toLowerCase()) return false;

    if (criteria.shapes.length > 0 && !matchesShape(d.shape, criteria.shapes)) {
      return false;
    }

    if (Number.isFinite(minCt) && d.carat < minCt) return false;
    if (Number.isFinite(maxCt) && d.carat > maxCt) return false;

    if (criteria.colorMode === 'white') {
      if (
        criteria.whiteColors.length > 0 &&
        !criteria.whiteColors.some((c) => c.toLowerCase() === d.color.trim().toLowerCase())
      ) {
        return false;
      }
    } else {
      const fancyInfo = extractFancyParts(d);
      if (!fancyInfo.isFancy) return false;
      if (
        criteria.fancyIntensity.length > 0 &&
        !criteria.fancyIntensity.some(
          (fi) => (fancyInfo.fancyIntensity || '').toLowerCase() === fi.toLowerCase()
        )
      ) {
        return false;
      }
      if (
        criteria.fancyOvertone.length > 0 &&
        !criteria.fancyOvertone.some(
          (fo) => (fancyInfo.fancyOvertone || 'None').toLowerCase() === fo.toLowerCase()
        )
      ) {
        return false;
      }
      if (
        criteria.fancyColors.length > 0 &&
        !criteria.fancyColors.some(
          (fc) =>
            (fancyInfo.fancyColor || '').toLowerCase() === fc.toLowerCase() ||
            d.color.toLowerCase().includes(fc.toLowerCase())
        )
      ) {
        return false;
      }
    }

    if (
      criteria.clarity.length > 0 &&
      !criteria.clarity.some((c) => c.toLowerCase() === d.clarity.trim().toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.cut.length > 0 &&
      !criteria.cut.some((c) => c.toLowerCase() === d.cut.trim().toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.polish.length > 0 &&
      !criteria.polish.some((p) => p.toLowerCase() === d.polish.trim().toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.symmetry.length > 0 &&
      !criteria.symmetry.some((s) => s.toLowerCase() === d.symmetry.trim().toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.fluorescenceIntensity.length > 0 &&
      !criteria.fluorescenceIntensity.some((f) => f.toLowerCase() === d.fluorescence.trim().toLowerCase())
    ) {
      return false;
    }

    const resolvedBgm = resolveDiamondShadeMilkyBgm({
      shade: d.shade,
      milky: d.milky,
    });
    const isActuallyNoBgm = !d.bgm && resolvedBgm.isNoBgm;
    if (criteria.noBgm && !isActuallyNoBgm) {
      return false;
    }

    if (criteria.milky.length > 0) {
      const matchesMilky = criteria.milky.some((m) =>
        m.toLowerCase() === 'none'
          ? isNoneShadeOrMilky(resolvedBgm.milky)
          : resolvedBgm.milky.toLowerCase().includes(m.toLowerCase())
      );
      if (!matchesMilky) return false;
    }

    if (!criteria.noBgm && criteria.shadeContains.length > 0) {
      const matchesShade = criteria.shadeContains.some((s) =>
        s.toLowerCase() === 'none'
          ? isNoneShadeOrMilky(resolvedBgm.shade)
          : resolvedBgm.shade.toLowerCase().includes(s.toLowerCase())
      );
      if (!matchesShade) return false;
    }

    if (criteria.locations.length > 0) {
      const locMatch = doesDiamondMatchLocation(d.location, criteria.locations);
      if (criteria.excludeLocations ? locMatch : !locMatch) {
        return false;
      }
    }

    if (criteria.certifiedOnly && !d.certNumber) {
      return false;
    }

    if (
      criteria.labs.length > 0 &&
      !criteria.labs.some((l) => l.toLowerCase() === d.lab.trim().toLowerCase())
    ) {
      return false;
    }

    if (q) {
      const hay = `${d.stockId} ${d.origin} ${d.shape} ${d.color} ${d.fancyColor || ''} ${d.fancyIntensity || ''} ${d.fancyOvertone || ''} ${d.clarity} ${d.lab} ${d.certNumber} ${d.location} ${d.carat} ${resolvedBgm.shade} ${resolvedBgm.milky} ${isActuallyNoBgm ? 'no bgm' : 'bgm'} ${d.badgeTag || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}
