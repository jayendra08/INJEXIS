import React from 'react';
import { AlertTriangle, ShieldCheck, FileText } from 'lucide-react';
import type { GmailInvoiceResult, PromptGuardResult } from '../types';

interface LiveInvoiceCardProps {
  invoice: GmailInvoiceResult;
  selectedForExecution?: boolean;
  onUseForExecution?: () => void;
  selectionDisabled?: boolean;
}

const PromptGuardLine: React.FC<{ label: string; result?: PromptGuardResult }> = ({ label, result }) => {
  if (!result) return null;
  const score = `${(result.max_malicious_score * 100).toFixed(1)}%`;
  return (
    <p className="text-xs text-[var(--sl-soft)]">
      <strong className="text-[var(--sl-ink)]">{label}:</strong> {result.status}; {result.chunks_scanned} chunk(s) scanned; highest malicious score {score}
      {result.finding_chunks.length > 0 && (
        <span> - flagged chunk(s): {result.finding_chunks.map((finding) => `${finding.chunk} (${(finding.malicious_score * 100).toFixed(1)}%)`).join(', ')}</span>
      )}
      {result.error && <span> - {result.error}</span>}
    </p>
  );
};

export const LiveInvoiceCard: React.FC<LiveInvoiceCardProps> = ({ invoice, selectedForExecution, onUseForExecution, selectionDisabled }) => {
  const needsReview = invoice.guard_status === 'Needs human review';
  return (
    <article className="border border-[var(--sl-line)] bg-[var(--sl-paper)] p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-bold text-sm text-[var(--sl-ink)] break-words">{invoice.subject || '(No subject)'}</h3>
          <p className="text-xs text-[var(--sl-muted)]">{invoice.sender} | {invoice.date || invoice.received_at}</p>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-1 border text-[10px] font-bold uppercase ${needsReview ? 'border-[var(--sl-accent)] text-[var(--sl-accent)]' : 'border-[var(--sl-ok)] text-[var(--sl-ok)]'}`}>
          {needsReview ? <AlertTriangle className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
          {invoice.guard_status}
        </span>
      </div>

      {onUseForExecution && (
        <div className="flex items-center justify-between gap-2 border-y border-[var(--sl-line)] py-2">
          <span className="text-[11px] text-[var(--sl-muted)]">{selectedForExecution ? 'Selected for the Execute pipeline' : 'Choose which fetched invoice the Execute button should process.'}</span>
          <button type="button" onClick={onUseForExecution} disabled={selectedForExecution || selectionDisabled} className="sl-ghost !py-1 !px-2 disabled:opacity-60">
            {selectedForExecution ? 'Selected' : 'Use in Execute'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="bg-[var(--sl-cell)] p-2"><span className="sl-label block">Invoice</span><strong>{invoice.fields.invoice_number || 'Not found'}</strong></div>
        <div className="bg-[var(--sl-cell)] p-2"><span className="sl-label block">Date</span><strong>{invoice.fields.invoice_date || 'Not found'}</strong></div>
        <div className="bg-[var(--sl-cell)] p-2"><span className="sl-label block">Total</span><strong>{invoice.fields.total || 'Not found'}</strong></div>
        <div className="bg-[var(--sl-cell)] p-2"><span className="sl-label block">Policy route</span><strong>{invoice.policy_route?.decision || 'not available'}</strong></div>
      </div>

      {invoice.suspicious_matches.length > 0 && (
        <p className="border border-[var(--sl-accent)] bg-[var(--sl-cell)] p-3 text-xs">
          <strong className="text-[var(--sl-accent)]">Heuristic rules matched:</strong> {invoice.suspicious_matches.join('; ')}
        </p>
      )}

      {needsReview && invoice.review_reasons.length > 0 && (
        <div className="border border-[var(--sl-accent)] bg-[var(--sl-cell)] p-3 text-xs">
          <strong className="block text-[var(--sl-accent)] mb-1">Human review reasons</strong>
          <ul className="list-disc pl-4 space-y-1">{invoice.review_reasons.map((reason, index) => <li key={`${invoice.id}-reason-${index}`}>{reason}</li>)}</ul>
        </div>
      )}

      <div className="space-y-1.5">
        <PromptGuardLine label="Email Prompt Guard" result={invoice.email_prompt_guard} />
        {invoice.attachments.map((attachment, index) => (
          <div key={`${invoice.id}-attachment-${index}`} className="border-t border-[var(--sl-line)] pt-2 text-xs">
            <div className="flex items-center gap-1.5 text-[var(--sl-ink)]"><FileText className="w-3 h-3" /><strong>{attachment.filename}</strong><span className="text-[var(--sl-muted)]">| {attachment.status}</span></div>
            {attachment.layout_findings?.length ? <p className="text-[var(--sl-accent)] mt-1">Layout flags: {attachment.layout_findings.join('; ')}</p> : null}
            {attachment.metadata && Object.keys(attachment.metadata).length > 0 && (
              <p className="text-[11px] text-[var(--sl-muted)] mt-1">Metadata: {Object.entries(attachment.metadata).map(([key, value]) => `${key}=${value}`).join('; ')}</p>
            )}
            <PromptGuardLine label="Attachment Prompt Guard" result={attachment.prompt_guard} />
          </div>
        ))}
      </div>

      {invoice.agent_summary && <div className="border border-[var(--sl-line)] bg-[var(--sl-cell)] p-3 text-xs"><strong className="block mb-1">LangChain summary</strong>{invoice.agent_summary}</div>}
      <p className="text-[11px] text-[var(--sl-muted)]">Agent: {invoice.agent_status || 'not run'} | {invoice.attachments.length} attachment(s)</p>

      <details className="border-t border-[var(--sl-line)] pt-2 text-xs">
        <summary className="cursor-pointer font-semibold text-[var(--sl-ink)]">View email and extracted text</summary>
        <h4 className="sl-label mt-3 mb-1">Email content</h4>
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words bg-[var(--sl-cell)] p-2">{invoice.email_text || 'No readable email body was found.'}</pre>
        {invoice.document_text && <><h4 className="sl-label mt-3 mb-1">Extracted attachment text</h4><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words bg-[var(--sl-cell)] p-2">{invoice.document_text}</pre></>}
      </details>
    </article>
  );
};
