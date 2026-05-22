import { InvoiceCategory, Invoice, UploadResponse } from '../types';

const CATEGORY_KEYWORDS: Record<InvoiceCategory, string[]> = {
  'Luz': ['energuate', 'eegsa', 'cnfl', 'ensa', 'luz', 'electric', 'energía', 'energia', 'cfe', 'electricidad'],
  'Agua': ['empagua', 'agua', 'acueducto', 'aya', 'essap', 'hidro', 'amsa'],
  'Internet': ['internet', 'tigo', 'claro', 'movistar', 'fibra', 'wifi', 'telecomunic'],
  'Gas': ['gas', 'zeta', 'tropig', 'combustible'],
  'Teléfono': ['teléfono', 'telefono', 'celular', 'personal', 'entel'],
  'Compras': ['super', 'mercado', 'tienda', 'walmart', 'precio', 'despensa', 'abarrot'],
  'Otro': [],
};

export function inferCategory(company: string): InvoiceCategory {
  const lowerCompany = company.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === 'Otro') continue;
    for (const keyword of keywords) {
      const normalizedKeyword = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (lowerCompany.includes(normalizedKeyword)) {
        return category as InvoiceCategory;
      }
    }
  }
  return 'Otro';
}

export function mapUploadResponseToInvoice(res: UploadResponse): Invoice {
  const parsed = res.modelResponse?.parsedJson;
  const company = parsed?.establecimiento || parsed?.emisor || 'Sin nombre';
  const dateStr = parsed?.fecha || res.invoice.issuedAt || res.invoice.createdAt;
  const amount = parsed?.total ?? (res.invoice.totalAmount ? Number(res.invoice.totalAmount) : 0);

  return {
    id: res.invoice.id,
    company,
    date: formatDate(dateStr),
    amount,
    category: inferCategory(company),
    invoiceNumber: parsed?.numero_factura || res.invoice.invoiceNumber || null,
    status: res.invoice.status,
  };
}

export function mapRawInvoiceToInvoice(raw: any): Invoice {
  // When fetching from GET /invoices, we only get the raw Invoice entity (no modelResponse).
  // We map it with sensible defaults.
  const company = raw.invoiceNumber || 'Sin nombre';
  const amount = raw.totalAmount ? Number(raw.totalAmount) : 0;
  return {
    id: raw.id,
    company,
    date: formatDate(raw.issuedAt || raw.createdAt),
    amount,
    category: inferCategory(company),
    invoiceNumber: raw.invoiceNumber || null,
    status: raw.status,
  };
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Sin fecha';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('es-GT', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatCurrency(amount: number): string {
  return `Q${amount.toFixed(2)}`;
}
