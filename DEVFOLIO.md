# INJEXIS: Secure Invoice Processing for AI Agents

## Real-World Case: EchoLeak

In 2025, researchers disclosed **EchoLeak (CVE-2025-32711)**, a vulnerability in Microsoft 365 Copilot. A crafted email could potentially manipulate Copilot into retrieving sensitive connected data and sending it outside the organization. Microsoft patched the flaw before public disclosure; reports said it had not been exploited in the wild. This was a disclosed vulnerability, not a confirmed customer breach. [Read the report](https://www.scworld.com/news/microsoft-365-copilot-zero-click-vulnerability-enabled-data-exfiltration).

## Why INJEXIS?

**When an AI agent reads an invoice, the invoice must be treated as untrusted input and checked before the agent can act on its contents.**

## What INJEXIS Solves

- **Prompt injection in invoice emails and attachments:** INJEXIS scans email and extracted document text with Prompt Guard and security rules. Layout and metadata checks can flag suspicious document features. Flagged or uncertain invoices go to human review.

- **Unsafe file processing:** Attachments stay in local quarantine while a restricted Docker parser extracts text. The parser has no network access and does not execute the documents. If parsing fails, the file does not continue automatically.

- **Unreviewed content reaching the agent workflow:** A policy gate controls what can continue. Only invoices that pass security checks enter the bounded summary and draft workflow. Drafts remain for human review; the app does not send email or make payments.

- **New vendors being treated as trusted:** INJEXIS compares extracted vendor identity with a local register of identities a user has approved. For an unknown vendor, the user chooses **Allow** or **Deny**. Allow saves identity details for future matching; Deny saves no new vendor record. This does not verify bank details.

- **Sensitive details being sent with a summary request:** Before invoice information goes to Gemini for summarization, the app redacts sensitive values. The summary and draft are saved locally for review.

**INJEXIS puts security checks and human approval between an invoice arriving by email and an AI workflow using its contents.**
