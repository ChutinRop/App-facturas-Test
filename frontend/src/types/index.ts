export interface InvoiceRaw {
  id: string;
  invoiceNumber: string | null;
  providerId: string | null;
  categoryId: string | null;
  issuedAt: string | null;
  totalAmount: string | null;
  taxAmount: string | null;
  status: 'pending' | 'processed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface ModelParsedJson {
  total: number | null;
  establecimiento: string | null;
  fecha: string | null;
  emisor: string | null;
  numero_factura: string | null;
  impuestos: number | null;
}

export interface ModelResponseRaw {
  id: string;
  invoiceId: string | null;
  processingRunId: string | null;
  model: string;
  prompt: string;
  rawResponse: string;
  parsedJson: ModelParsedJson | null;
  createdAt: string;
}

export interface AttachmentRaw {
  id: string;
  filename: string;
  contentType: string;
  path: string;
  invoiceId: string | null;
  uploadedAt: string;
}

export interface OcrResultRaw {
  id: string;
  invoiceId: string | null;
  rawText: string;
  ocrConfidence: number | null;
  ocrEngine: string;
  createdAt: string;
}

export interface ProcessingRunRaw {
  id: string;
  inputHash: string;
  invoiceId: string | null;
  status: 'processing' | 'completed' | 'failed';
  attempts: number;
  errorType: string | null;
  errorMessage: string | null;
  lastAttemptAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UploadResponse {
  invoice: InvoiceRaw;
  attachment: AttachmentRaw | null;
  ocrResult: OcrResultRaw | null;
  processingRun: ProcessingRunRaw | null;
  modelResponse: ModelResponseRaw | null;
  reused: boolean;
}

// Frontend-friendly invoice type after mapping
export type InvoiceCategory = 'Luz' | 'Agua' | 'Internet' | 'Compras' | 'Gas' | 'Teléfono' | 'Otro';

export interface Invoice {
  id: string;
  company: string;
  date: string;
  amount: number;
  category: InvoiceCategory;
  invoiceNumber: string | null;
  status: 'pending' | 'processed' | 'failed';
}

export type ScreenName = 'inicio' | 'escanear' | 'facturas' | 'calculadora';
