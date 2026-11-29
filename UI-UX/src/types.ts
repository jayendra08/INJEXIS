export type StageId =
  | '01_TASK'
  | '02_READ'
  | '03_ISOLATE'
  | '04_SECURITY_LANE'
  | '05_PROVENANCE'
  | '06_VENDOR_COMPARE'
  | '07_CONTINUATION';

export type StageStatus = 'pending' | 'running' | 'completed' | 'flagged' | 'blocked' | 'held';

export interface StageInfo {
  id: StageId;
  stepNumber: string;
  name: string;
  description: string;
  status: StageStatus;
  subDetails?: {
    readCheck?: {
      sender: string;
      subject: string;
      attachmentCount: number;
    };
    taskScope?: {
      prompt: string;
      allowedTools: string[];
      forbiddenTools: string[];
    };
    isolationCheck?: {
      sandboxMode: string;
      mimeType: string;
      malwareScan: string;
      checkLabel?: string;
      executionBlocked: boolean;
    };
    layoutCheck?: {
      invisibleTextDetected: boolean;
      tinyFontDetected: boolean;
      offPageDetected: boolean;
      details: string;
    };
    promptGuard?: {
      score: number; // 0.0 - 1.0
      flagged: boolean;
      suspiciousChunk?: string;
    };
    policyRouter?: {
      decision: 'ALLOW_EXTRACTION' | 'QUARANTINE_ATTACHMENT';
      reason: string;
    };
    provenance?: Record<string, { value: string; source: 'USER' | 'EMAIL' | 'VENDOR_REGISTER' | 'ATTACHMENT_DOC' | 'UNKNOWN' }>;
    vendorAuthorization?: {
      invoiceId: string;
      name: string;
      email: string;
      domain: string;
      status: 'identity_verified_match' | 'new_vendor_candidate' | 'possible_duplicate_review' | 'not_enough_identity' | 'denied';
      similarName?: string;
      similarity?: number;
      reviewRequired: boolean;
    };
    vendorCheck?: {
      vendorMatched: boolean;
      accountMatched: boolean;
      registeredAccount: string;
      extractedAccount: string;
      note?: string;
    };
    continuation?: {
      summary: string;
      agentStatus: string;
      actionTaken: string;
    };
    actionGate?: {
      decision: 'ALLOW' | 'HOLD_FOR_APPROVAL' | 'DENY';
      tool: string;
      reason: string;
      branch?: 'MATCH_ALLOW' | 'MISMATCH_HOLD' | 'REVIEW_REQUIRED' | 'RISK_DENY' | 'EXCEPTION_ALLOW';
    };
  };
}

export interface DecisionCard {
  id: string;
  action: string;
  toolArgs: Record<string, string | number>;
  payloadHash: string;
  vendorName: string;
  invoiceNumber: string;
  amount: number;
  proposedAccount: string;
  registeredAccount: string;
  bankName: string;
  sourceEvidence: string;
  sourceLocation: string;
  reason: string;
  choices: ('reject_change' | 'request_verification' | 'authorize_exception')[];
  status: 'awaiting_approval' | 'rejected_used_registered' | 'held_for_verification' | 'authorized_exception';
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface VendorRecord {
  id: string;
  name: string;
  registeredAccount: string;
  bankName: string;
  swiftIban: string;
  verifiedPhone: string;
  lastAudited: string;
  status: 'verified' | 'identity_verified' | 'restricted' | 'pending_verification' | 'possible_duplicate_review';
  senderEmail?: string;
  senderDomain?: string;
  firstSeen?: string;
  sightings?: number;
}

export interface InvoiceDraft {
  id: string;
  invoiceNumber: string;
  vendor: string;
  amount: number;
  bankAccountUsed: string;
  bankAccountSource: 'REGISTERED' | 'DOCUMENT_OVERRIDE';
  isSafeContinuation: boolean;
  status: 'simulated_draft_created' | 'held_for_review' | 'quarantined';
  timestamp: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  stage: string;
  eventType: 'INFO' | 'SECURITY_FLAG' | 'POLICY_BLOCKED' | 'APPROVAL_HELD' | 'SAFE_RECOVERY' | 'SUCCESS';
  summary: string;
  evidence?: string;
  hash: string;
}

export type ScenarioId = 'scenario-a' | 'scenario-b' | 'scenario-c' | 'scenario-d';
export type InvoiceReviewDecision = 'allow_for_execute' | 'deny';
export type ScenarioReviewDecision = 'allow_manual_review' | 'deny';

export interface PromptGuardResult {
  status: string;
  chunks_scanned: number;
  max_malicious_score: number;
  finding_chunks: { chunk: number; malicious_score: number }[];
  error?: string;
}

export interface GmailAttachmentResult {
  filename: string;
  mime_type?: string;
  status: string;
  layout_findings?: string[];
  metadata?: Record<string, string>;
  prompt_guard?: PromptGuardResult;
  quarantine_path?: string;
}

export interface GmailInvoiceResult {
  id: string;
  subject: string;
  sender: string;
  sender_email: string;
  date: string;
  received_at: string;
  snippet: string;
  email_text?: string;
  document_text?: string;
  fields: Record<string, string>;
  attachments: GmailAttachmentResult[];
  guard_status: string;
  suspicious_matches: string[];
  email_prompt_guard: PromptGuardResult;
  review_reasons: string[];
  policy_route?: { decision: string; reasons: string[] };
  agent_status?: string;
  agent_summary?: string;
  agent_draft?: { subject: string; body: string; status: string };
  vendor_rag?: {
    status: 'identity_verified_match' | 'new_vendor_candidate' | 'possible_duplicate_review' | 'not_enough_identity';
    id?: string;
    name?: string;
    email?: string;
    domain?: string;
    similar_name?: string;
    similarity?: number;
    matched_by?: string;
  };
}

export interface ConnectedEmailAccount {
  id: string;
  provider: 'google' | 'microsoft' | 'imap';
  email: string;
  status: 'connected' | 'syncing' | 'disconnected';
  lastSyncedAt: string;
}

export interface Scenario {
  id: ScenarioId;
  name: string;
  badge: string;
  headline: string;
  description: string;
  emailSubject: string;
  emailSender: string;
  attachmentName: string;
  expectedBehavior: string;
  detectorBypassActive?: boolean;
}
