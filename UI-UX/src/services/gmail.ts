import type { GmailInvoiceResult } from '../types';

export interface GmailConnectionStatus {
  connected: boolean;
  email: string | null;
  error?: string;
}

export async function getGmailConnectionStatus(): Promise<GmailConnectionStatus> {
  const response = await fetch('/api/gmail/status', { credentials: 'same-origin' });
  const data = (await response.json()) as GmailConnectionStatus;
  if (!response.ok) throw new Error(data.error || 'Could not check the Gmail connection.');
  return data;
}

export async function disconnectGmailAccount(): Promise<void> {
  const response = await fetch('/api/gmail/disconnect', {
    method: 'POST',
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error('Could not disconnect the Gmail account.');
}


interface GmailInvoiceListResponse {
  invoices: GmailInvoiceResult[];
  checked?: number;
  skipped?: number;
  notice?: string;
  error?: string;
}

async function readInvoiceResponse(response: Response): Promise<GmailInvoiceListResponse> {
  const data = (await response.json()) as GmailInvoiceListResponse;
  if (!response.ok) throw new Error(data.error || 'The backend could not fetch invoices.');
  return data;
}

export async function getRecentGmailInvoices(): Promise<GmailInvoiceResult[]> {
  const response = await fetch('/api/gmail/invoices', { credentials: 'same-origin' });
  const data = await readInvoiceResponse(response);
  return data.invoices || [];
}

export async function fetchGmailInvoices(query: string): Promise<GmailInvoiceListResponse> {
  const response = await fetch('/api/gmail/fetch', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  return readInvoiceResponse(response);
}
