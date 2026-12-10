import { PDFAccent, PDFOptions } from '../types';

export const PDF_OPTIONS_STORAGE_KEY = 'scdo_pdf_options';

export const DEFAULT_PDF_OPTIONS: PDFOptions = {
  cover_page: true,
  summary_dashboard: true,
  bloom_chart: true,
  co_po_mapping: true,
  references: true,
  page_numbers: true,
  accent: 'indigo'
};

export const PDF_ACCENTS: Record<PDFAccent, { label: string; hex: string }> = {
  indigo: { label: 'Indigo', hex: '#4338CA' },
  emerald: { label: 'Emerald', hex: '#059669' },
  amber: { label: 'Amber', hex: '#D97706' },
  rose: { label: 'Rose', hex: '#E11D48' },
  slate: { label: 'Slate', hex: '#334155' }
};

const VALID_ACCENTS = Object.keys(PDF_ACCENTS) as PDFAccent[];

/** Read the user's saved PDF preferences, falling back to safe defaults. */
export const loadPDFOptions = (): PDFOptions => {
  try {
    const raw = localStorage.getItem(PDF_OPTIONS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PDF_OPTIONS };
    const saved = JSON.parse(raw) as Partial<PDFOptions>;
    return {
      ...DEFAULT_PDF_OPTIONS,
      ...saved,
      accent: VALID_ACCENTS.includes(saved.accent as PDFAccent)
        ? (saved.accent as PDFAccent)
        : DEFAULT_PDF_OPTIONS.accent
    };
  } catch {
    return { ...DEFAULT_PDF_OPTIONS };
  }
};

export const savePDFOptions = (options: PDFOptions): void => {
  try {
    localStorage.setItem(PDF_OPTIONS_STORAGE_KEY, JSON.stringify(options));
  } catch {
    // Storage can be unavailable in private mode — options still apply for this session.
  }
};
