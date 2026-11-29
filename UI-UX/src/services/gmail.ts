import type { GmailInvoiceResult } from '../types';

export interface GmailConnectionStatus {
  connected: boolean;
  email: string | null;
  error?: string;
}


export interface GmailAutomationStatus {
  running: boolean;
  mode: 'monitor' | 'backfill' | null;
  message: string;
  started_at?: string | null;
  last_checked?: string | null;
  last_error?: string | null;
  processed_this_run: number;
  results_revision: number;
  last_result_id?: string | null;
  poll_interval_seconds: number;
  counts: Record<string, number>;
}

async function readAutomationResponse(response: Response): Promise<GmailAutomationStatus> {
  const data = (await response.json()) as GmailAutomationStatus & { error?: string };
  if (!response.ok) throw new Error(data.error || 'Gmail automation request failed.');
  return data;
}

export async function getGmailAutomationStatus(): Promise<GmailAutomationStatus> {
  return readAutomationResponse(await fetch('/api/gmail/automation/status', { credentials: 'same-origin' }));
}

export async function startGmailAutomation(options: {
  mode: 'monitor' | 'backfill';
  query: string;
  dateFrom?: string;
  dateTo?: string;
  maxMessages?: number;
}): Promise<GmailAutomationStatus> {
  return readAutomationResponse(await fetch('/api/gmail/automation/start', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  }));
}

export async function stopGmailAutomation(): Promise<GmailAutomationStatus> {
  return readAutomationResponse(await fetch('/api/gmail/automation/stop', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  }));
}

export async function getVendorRegister(): Promise<VendorRegisterResponse> {
  const response = await fetch('/api/vendors', { credentials: 'same-origin' });
  const data = await response.json() as VendorRegisterResponse & { error?: string };
  if (!response.ok) throw new Error(data.error || 'Could not load the vendor register.');
  return data;
}

export interface VendorRegisterResponse {
  vendors: Array<{
    id: string;
    name: string;
    sender_email: string;
    sender_domain: string;
    status: 'identity_verified';
    first_seen: string;
    last_seen: string;
    sightings: number;
  }>;
}

export interface StoredInvoiceDraft {
  id: string;
  email_subject: string;
  sender: string;
  sender_email: string;
  received_at: string;
  invoice_number: string;
  total: string;
  draft: { subject: string; body: string; status: string; created_at: string };
}

export async function getStoredInvoiceDrafts(): Promise<StoredInvoiceDraft[]> {
  const response = await fetch('/api/gmail/drafts', { credentials: 'same-origin' });
  const data = await response.json() as { drafts?: StoredInvoiceDraft[]; error?: string };
  if (!response.ok) throw new Error(data.error || 'Could not load saved invoice drafts.');
  return data.drafts || [];
}

export async function submitVendorDecision(
  invoiceId: string,
  decision: 'allow' | 'deny',
): Promise<{ decision: 'allowed' | 'denied'; stored: boolean; vendor?: { id: string; name: string } }> {
  const response = await fetch('/api/vendors/decision', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ invoice_id: invoiceId, decision }),
  });
  const responseText = await response.text();
  let data: {
    decision?: 'allowed' | 'denied';
    stored?: boolean;
    vendor?: { id: string; name: string };
    error?: string;
  };
  try {
    data = JSON.parse(responseText) as typeof data;
  } catch {
    const detail = responseText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    throw new Error(detail || `Vendor decision failed (HTTP ${response.status}). Check that Flask is running and the UI origin matches INVOICEGUARD_UI_ORIGIN.`);
  }
  if (!response.ok || !data.decision) throw new Error(data.error || `Could not save the vendor decision (HTTP ${response.status}).`);
  return data as { decision: 'allowed' | 'denied'; stored: boolean; vendor?: { id: string; name: string } };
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
  total?: number;
  has_more?: boolean;
  checked?: number;
  skipped?: number;
  notice?: string;
  error?: string;
  approvalRequired?: boolean;
  approvalId?: string;
  workflowId?: string;
  approval?: {
    question?: string;
    message?: string;
    options?: Array<{ value: string; label: string }>;
  };
}

async function readInvoiceResponse(response: Response): Promise<GmailInvoiceListResponse> {
  const data = (await response.json()) as GmailInvoiceListResponse;
  if (!response.ok) throw new Error(data.error || 'The backend could not fetch invoices.');
  return data;
}

export async function getRecentGmailInvoices(
  limit = 20,
  offset = 0,
): Promise<{ invoices: GmailInvoiceResult[]; total: number; hasMore: boolean }> {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  const response = await fetch(`/api/gmail/invoices?${params}`, { credentials: 'same-origin' });
  const data = await readInvoiceResponse(response);
  return { invoices: data.invoices || [], total: data.total || 0, hasMore: Boolean(data.has_more) };
}

export async function getGmailInvoiceDetails(id: string, includeContent = true): Promise<GmailInvoiceResult> {
  const params = includeContent ? '?include_content=true' : '';
  const response = await fetch(`/api/gmail/invoices/${encodeURIComponent(id)}${params}`, { credentials: 'same-origin' });
  const data = await response.json() as { invoice?: GmailInvoiceResult; error?: string };
  if (!response.ok || !data.invoice) throw new Error(data.error || 'Could not load full invoice text.');
  return data.invoice;
}

async function postWithMcpApproval<T>(
  url: string,
  body: Record<string, unknown>,
  fallbackError: string,
): Promise<T> {
  let workflowId: string | undefined;
  let nextApproval: { approvalId: string; choice: 'ALLOW_ONCE' | 'DENY_ONCE' } | undefined;

  for (let round = 0; round < 8; round += 1) {
    const requestBody: Record<string, unknown> = { ...body };
    if (workflowId) requestBody.mcpWorkflowId = workflowId;
    if (nextApproval) requestBody.mcpApproval = nextApproval;

    const response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    let data: GmailInvoiceListResponse & {
      invoice?: GmailInvoiceResult;
      approvalRequired?: boolean;
      approvalId?: string;
      workflowId?: string;
      approval?: { question?: string; message?: string };
    } = {};
    try {
      data = (await response.json()) as typeof data;
    } catch {
      throw new Error('Backend returned HTTP ' + response.status + ' without a JSON response.');
    }

    if (data.approvalRequired) {
      if (!data.approvalId || !data.workflowId || !data.approval) {
        throw new Error('Gmail requested confirmation but returned an incomplete approval prompt.');
      }
      workflowId = data.workflowId;
      // Fetch and Execute are explicit user actions. Approve this Google MCP
      // challenge once; the backend only exposes Gmail read tools.
      nextApproval = {
        approvalId: data.approvalId,
        choice: 'ALLOW_ONCE',
      };
      continue;
    }

    if (!response.ok) {
      throw new Error(data.error || fallbackError);
    }
    return data as T;
  }

  throw new Error('Gmail MCP requested too many approval rounds. The operation was stopped.');
}


export async function processGmailInvoice(id: string): Promise<GmailInvoiceResult> {
  const data = await postWithMcpApproval<{
    invoice?: GmailInvoiceResult;
    error?: string;
  }>(
    '/api/gmail/process',
    { id },
    'The backend could not process the selected invoice.',
  );
  if (!data.invoice) throw new Error(data.error || 'The backend returned no processed invoice result.');
  return data.invoice;
}
