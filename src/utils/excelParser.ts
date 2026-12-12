import * as XLSX from 'xlsx';
import { JewelleryCustomFilterOptions } from '../types';

export async function readSpreadsheetAsCsvText(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) return '';
    const sheet = workbook.Sheets[firstSheetName];
    return XLSX.utils.sheet_to_csv(sheet);
  }
  return file.text();
}

function splitMultiValues(raw: unknown): string[] {
  if (raw === null || raw === undefined) return [];
  const str = String(raw).trim();
  if (!str) return [];
  return str
    .split(/[,;|]/)
    .map((v) => v.trim())
    .filter((v) => v.length > 0 && !/^(none|n\/a|-)$/i.test(v));
}

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function matchFilterGroupFromHeaderOrLabel(
  rawLabel: string
): keyof JewelleryCustomFilterOptions | null {
  const norm = normalizeHeader(rawLabel);
  if (!norm) return null;
  if (
    norm.includes('category') ||
    norm.includes('categories') ||
    norm === 'jewellerytype' ||
    norm === 'jewelrytype' ||
    norm === 'itemtype' ||
    norm === 'producttype'
  ) {
    return 'categories';
  }
  if (
    norm.includes('metal') ||
    norm.includes('purity') ||
    norm === 'gold' ||
    norm === 'alloy'
  ) {
    return 'metals';
  }
  if (
    norm.includes('setting') ||
    norm.includes('style') ||
    norm === 'design'
  ) {
    return 'styles';
  }
  if (
    norm.includes('lab') ||
    norm.includes('cert') ||
    norm.includes('hallmark') ||
    norm.includes('report')
  ) {
    return 'labs';
  }
  if (
    norm.includes('location') ||
    norm.includes('vault') ||
    norm.includes('city') ||
    norm.includes('hub')
  ) {
    return 'locations';
  }
  return null;
}

export async function parseJewelleryFilterOptionsFromFile(
  file: File
): Promise<JewelleryCustomFilterOptions> {
  const result: JewelleryCustomFilterOptions = {
    categories: [],
    metals: [],
    styles: [],
    labs: [],
    locations: [],
  };

  const addUnique = (group: keyof JewelleryCustomFilterOptions, val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (!result[group].some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
      result[group].push(clean);
    }
  };

  let rows: unknown[][] = [];
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const sheetRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
      if (sheetRows.length > 0) {
        rows = sheetRows;
        break;
      }
    }
  } else {
    const text = await file.text();
    const workbook = XLSX.read(text, { type: 'string' });
    const firstSheetName = workbook.SheetNames[0];
    if (firstSheetName) {
      rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[firstSheetName], { header: 1 });
    }
  }

  const nonEmptyRows = rows.filter(
    (r) => Array.isArray(r) && r.some((cell) => String(cell ?? '').trim() !== '')
  );
  if (nonEmptyRows.length === 0) return result;

  const headerRow = nonEmptyRows[0].map((cell) => String(cell ?? '').trim());
  const normHeaders = headerRow.map(normalizeHeader);

  // Support 2-column (Filter/Group + Value/Option) sheets cleanly
  const filterTypeColIdx = normHeaders.findIndex((h) =>
    ['filter', 'filtercategory', 'group', 'field', ...(normHeaders.length === 2 ? ['category', 'type'] : [])].includes(h)
  );
  const valueColIdx = normHeaders.findIndex((h) =>
    ['value', 'option', 'label', ...(normHeaders.length === 2 ? ['name', 'item'] : [])].includes(h)
  );

  if (filterTypeColIdx >= 0 && valueColIdx >= 0) {
    for (let i = 1; i < nonEmptyRows.length; i++) {
      const row = nonEmptyRows[i];
      const groupLabel = String(row[filterTypeColIdx] ?? '').trim();
      const group = matchFilterGroupFromHeaderOrLabel(groupLabel);
      if (!group) continue;
      for (const val of splitMultiValues(row[valueColIdx])) {
        addUnique(group, val);
      }
    }
  }

  // Also map every matching column header directly (works for template sheets & stock sheets)
  const colToGroup = headerRow.map((h) => matchFilterGroupFromHeaderOrLabel(h));
  const hasAnyMappedHeader = colToGroup.some((g) => g !== null);

  if (hasAnyMappedHeader) {
    for (let i = 1; i < nonEmptyRows.length; i++) {
      const row = nonEmptyRows[i];
      colToGroup.forEach((group, idx) => {
        if (!group) return;
        for (const val of splitMultiValues(row[idx])) {
          addUnique(group, val);
        }
      });
    }
  }

  return result;
}

export function downloadJewelleryFilterExcelTemplate() {
  const data = [
    ['Category', 'Metal & Purity', 'Setting Style', 'Certification & Lab', 'Vault Location'],
    ['Choker', '22K Yellow Gold', 'Cluster', 'GSI', 'Surat'],
    ['Cufflinks', '925 Sterling Silver', 'Cathedral', 'SGL', 'Bangkok'],
    ['Mangalsutra', 'Platinum 900', 'Channel', '916 BIS Hallmark', 'London'],
  ];
  const sheet = XLSX.utils.aoa_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Jewellery Filters');
  XLSX.writeFile(workbook, 'ddeal_jewellery_filters_template.xlsx');
}
