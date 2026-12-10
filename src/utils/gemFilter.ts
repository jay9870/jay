import { GemSearchCriteria, GemstoneItem } from '../types';

export function filterGemstones(
  gemstones: GemstoneItem[],
  criteria: GemSearchCriteria,
  overrideQuery?: string
): GemstoneItem[] {
  const minCt = parseFloat(criteria.caratFrom);
  const maxCt = parseFloat(criteria.caratTo);
  const q = (overrideQuery !== undefined ? overrideQuery : criteria.query).trim().toLowerCase();

  return gemstones.filter((g) => {
    if (
      criteria.varieties.length > 0 &&
      !criteria.varieties.some((v) => v.toLowerCase() === g.variety.toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.cuts.length > 0 &&
      !criteria.cuts.some((c) => g.cutShape.toLowerCase().includes(c.toLowerCase()))
    ) {
      return false;
    }

    if (Number.isFinite(minCt) && g.carat < minCt) return false;
    if (Number.isFinite(maxCt) && g.carat > maxCt) return false;

    if (
      criteria.colors.length > 0 &&
      !criteria.colors.some((c) => {
        const cl = c.toLowerCase();
        const gl = g.colorTone.toLowerCase();
        if (cl === 'red') return gl.includes('red') || gl.includes('pigeon blood') || gl.includes('crimson') || gl.includes('ruby');
        if (cl === 'pink') return gl.includes('pink') || gl.includes('padparadscha') || gl.includes('rose');
        if (cl === 'blue') return gl.includes('blue') || gl.includes('cornflower');
        if (cl === 'teal') return gl.includes('teal') || gl.includes('peacock') || gl.includes('lagoon');
        if (cl === 'golden') return gl.includes('gold');
        if (cl === 'grey') return gl.includes('grey') || gl.includes('gray');
        return gl.includes(cl);
      })
    ) {
      return false;
    }

    if (
      criteria.origins.length > 0 &&
      !criteria.origins.some((o) => g.origin.toLowerCase().includes(o.toLowerCase()))
    ) {
      return false;
    }

    if (
      criteria.treatments.length > 0 &&
      !criteria.treatments.some((t) => {
        const tl = t.toLowerCase();
        const gl = g.treatment.toLowerCase();
        if (tl.includes('unheated') || tl.includes('no oil')) {
          return gl.includes('no heat') || gl.includes('unheated') || gl.includes('no oil');
        }
        return gl.includes(tl);
      })
    ) {
      return false;
    }

    if (criteria.certifiedOnly && !g.certNumber) {
      return false;
    }

    if (
      criteria.labs.length > 0 &&
      !criteria.labs.some((l) => g.lab.toLowerCase() === l.toLowerCase())
    ) {
      return false;
    }

    if (
      criteria.statuses.length > 0 &&
      !criteria.statuses.includes(g.status)
    ) {
      return false;
    }

    if (q) {
      const hay = `${g.stockId} ${g.variety} ${g.colorTone} ${g.origin} ${g.treatment} ${g.cutShape} ${g.lab} ${g.certNumber} ${g.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}
