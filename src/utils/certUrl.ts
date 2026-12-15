export function getDirectCertUrl(
  lab: string,
  certNumber: string,
  certUrl?: string
): string {
  const custom = certUrl?.trim();
  if (custom) {
    if (/^(https?:|blob:|data:)/i.test(custom)) {
      return custom;
    }
    return `https://${custom}`;
  }
  const normalizedLab = lab.trim().toUpperCase();
  const cleanCert = encodeURIComponent(certNumber.trim());

  if (normalizedLab.includes('IGI')) {
    return `https://www.igi.org/Verify-Your-Report/?r=${cleanCert}`;
  }
  if (normalizedLab.includes('HRD')) {
    return `https://my.hrdantwerp.com/?id=${cleanCert}`;
  }
  if (normalizedLab.includes('SSEF')) {
    return `https://www.ssef.ch/report-check/?report=${cleanCert}`;
  }
  if (normalizedLab.includes('GRS')) {
    return `https://www.gemresearch.ch/report-verification?report=${cleanCert}`;
  }
  if (normalizedLab.includes('GÜBELIN') || normalizedLab.includes('GUBELIN')) {
    return 'https://www.gubelingemlab.com/en/gemlab/verify-a-report';
  }
  if (normalizedLab.includes('AGL')) {
    return 'https://aglgemlab.com/';
  }
  if (normalizedLab.includes('SGL')) {
    return 'https://sgl-labs.com/verify-your-report/';
  }
  if (normalizedLab.includes('EGL')) {
    return 'https://www.eglusa.com/verify-a-report/';
  }
  return `https://www.gia.edu/report-check?reportno=${cleanCert}`;
}

export function isDirectVideoUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(trimmed) ||
    /^data:video\//i.test(trimmed) ||
    /^blob:/i.test(trimmed)
  );
}

export function isDirectImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(trimmed) ||
    /^data:image\//i.test(trimmed)
  );
}

export function isDirectPdfUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /\.pdf([?#].*)?$/i.test(trimmed) ||
    /^data:application\/pdf/i.test(trimmed) ||
    /^blob:/i.test(trimmed)
  );
}

export interface CertPdfMeta {
  lab: string;
  certNumber: string;
  stockId: string;
  title: string;
  subtitle?: string;
  specs: Array<[string, string]>;
  certUrl?: string;
}

const certPdfBlobCache = new Map<string, string>();

function toPdfAscii(input: string): string {
  return input
    .replace(/[×✕]/g, 'x')
    .replace(/[·•]/g, '|')
    .replace(/[—–]/g, '-')
    .replace(/°/g, ' deg')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildCertPdfBytes(meta: CertPdfMeta, verifyUrl: string): Uint8Array {
  const labUpper = toPdfAscii((meta.lab || 'GIA').toUpperCase());
  const certNo = toPdfAscii(meta.certNumber || '-');
  const stockId = toPdfAscii(meta.stockId || '-');
  const title = toPdfAscii(meta.title || 'Certified Gem Dossier');
  const subtitle = toPdfAscii(meta.subtitle || 'Wholesale Trade Specification & Grading Dossier');
  const safeVerifyUrl = toPdfAscii(verifyUrl);

  const ops: string[] = [];

  // Header background banner (Dark Slate)
  ops.push('0.06 0.09 0.16 rg');
  ops.push('0 732 595 110 re f');

  // Teal accent bar
  ops.push('0.05 0.58 0.53 rg');
  ops.push('0 726 595 6 re f');

  // Header labels
  ops.push('BT /F2 11 Tf 0.45 0.85 0.80 rg 44 806 Td (LABORATORY GRADING DOSSIER) Tj ET');
  ops.push(`BT /F2 22 Tf 1 1 1 rg 44 776 Td (${labUpper} REPORT #${certNo}) Tj ET`);
  ops.push(`BT /F1 10 Tf 0.82 0.86 0.92 rg 44 752 Td (Stock ID: ${stockId}  |  ${subtitle}) Tj ET`);

  // Main title box
  ops.push('0.96 0.97 0.98 rg');
  ops.push('44 654 507 52 re f');
  ops.push('0.84 0.87 0.91 RG 1 w');
  ops.push('44 654 507 52 re S');
  ops.push(`BT /F2 14 Tf 0.08 0.11 0.18 rg 58 684 Td (${title}) Tj ET`);
  ops.push(`BT /F1 10 Tf 0.35 0.40 0.48 rg 58 665 Td (Verified Lab: ${labUpper}   Report Number: ${certNo}) Tj ET`);

  // Section header
  ops.push('BT /F2 11 Tf 0.05 0.45 0.42 rg 44 624 Td (GRADING SPECIFICATIONS & PARAMETERS) Tj ET');
  ops.push('0.84 0.87 0.91 RG 0.8 w 44 616 m 551 616 l S');

  // Two-column specs table
  const maxRows = Math.min(meta.specs.length, 16);
  let y = 594;
  for (let i = 0; i < maxRows; i++) {
    const [rawLabel, rawVal] = meta.specs[i];
    const colX = i % 2 === 0 ? 44 : 306;
    if (i % 2 === 0 && i > 0) {
      y -= 44;
    }
    ops.push('0.98 0.985 0.99 rg');
    ops.push(`${colX} ${y - 26} 245 36 re f`);
    ops.push('0.88 0.90 0.93 RG 0.6 w');
    ops.push(`${colX} ${y - 26} 245 36 re S`);

    const label = toPdfAscii(rawLabel);
    const val = toPdfAscii(rawVal);
    ops.push(`BT /F1 8 Tf 0.42 0.47 0.54 rg ${colX + 10} ${y - 2} Td (${label}) Tj ET`);
    ops.push(`BT /F2 10 Tf 0.08 0.11 0.18 rg ${colX + 10} ${y - 17} Td (${val}) Tj ET`);
  }

  // Verification footer card with clickable URI annotation
  ops.push('0.94 0.98 0.97 rg');
  ops.push('44 64 507 62 re f');
  ops.push('0.05 0.58 0.53 RG 1 w');
  ops.push('44 64 507 62 re S');
  ops.push(
    `BT /F2 10 Tf 0.05 0.45 0.42 rg 58 106 Td (OFFICIAL ${labUpper} ONLINE REPORT VERIFICATION (CLICK LINK)) Tj ET`
  );
  ops.push(`BT /F1 9 Tf 0.06 0.32 0.65 rg 58 84 Td (${safeVerifyUrl}) Tj ET`);
  ops.push(
    'BT /F1 8 Tf 0.40 0.45 0.52 rg 58 40 Td (Generated for instant customer certificate viewing. Verify stone inscription at the official lab portal above.) Tj ET'
  );

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamBytesLen = encoder.encode(streamContent).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots [7 0 R] >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytesLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    `7 0 obj\n<< /Type /Annot /Subtype /Link /Rect [44 64 551 126] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${safeVerifyUrl}) >> >>\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  let pdf = header;
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    const offStr = String(offsets[i]).padStart(10, '0');
    pdf += `${offStr} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return encoder.encode(pdf);
}

export function getDirectCertPdfUrl(meta: CertPdfMeta): string {
  const verifyUrl = getDirectCertUrl(meta.lab, meta.certNumber, meta.certUrl);
  if (isDirectPdfUrl(meta.certUrl)) {
    return verifyUrl;
  }

  const cacheKey = JSON.stringify([
    meta.lab,
    meta.certNumber,
    meta.stockId,
    meta.title,
    meta.subtitle || '',
    meta.specs,
    verifyUrl,
  ]);
  const existing = certPdfBlobCache.get(cacheKey);
  if (existing) return existing;

  const pdfBytes = buildCertPdfBytes(meta, verifyUrl);
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  certPdfBlobCache.set(cacheKey, blobUrl);
  return blobUrl;
}
