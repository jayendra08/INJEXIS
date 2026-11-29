# InvoiceGuard Gmail intake demo

A local Flask prototype that signs in to a Gmail account with read-only OAuth, searches for likely invoice messages, fetches their message content and supported attachments, extracts basic text and invoice fields, and scans email/document text with Prompt Guard 2. A deterministic LangChain policy router blocks uncertain or flagged items; only scan-cleared invoice fields and extracted text are sent to Gemini after local redaction of bank/account numbers and credential-like values. Gemini returns a summary and a local payment-approval draft asynchronously after the security result is persisted, so model latency does not block scan results.

## What the demo does

1. Connects to a Gmail account through Google OAuth with the `gmail.readonly` scope.
2. Searches messages using a Gmail query that you can edit in the UI.
3. Checks each returned email for invoice-related words and skips messages that do not look like invoices.
4. Displays email content and supported document attachments. PDF, DOCX, TXT, CSV and XLSX files are saved to `data/attachments/`, parsed in the restricted Docker worker, and their extracted text is saved under `data/extracted/`; other file types are not downloaded and require review.
5. Extracts invoice number, date and total when they match simple text patterns.
6. Scans email and extracted document text with Llama Prompt Guard 2 in overlapping 400-token chunks (64-token overlap), alongside heuristic rules; a detection, incomplete scan, or model error requires human review.

This is an intake and review demo. Docker extracts the untrusted file; the host app runs Prompt Guard 2 and a deterministic policy router. Only a clear result reaches Gemini, with no tools, after bank/account numbers and credential-like values are replaced by local placeholders. Gemini returns a summary and a payment-approval draft for the UI; the app restores placeholders only after the response returns. Agent calls can be disabled with `GEMINI_AGENT_ENABLED=false`. Models may miss attacks or flag benign content, and pattern-based redaction cannot guarantee discovery of every sensitive value. This demo does not execute attachments, validate a vendor or bank account, approve invoices, or make payments.

## Google OAuth setup

1. In Google Cloud Console, enable the **Gmail API** for the project that owns your OAuth client.
2. Open the OAuth client configured as **Web application** and add this exact **Authorized redirect URI**:

   `http://localhost:5000/oauth2callback`

   Leave **Authorized JavaScript origins** empty. The callback is handled by the local Flask backend, not browser JavaScript.
3. Configure the OAuth consent screen. If the app is in Testing mode, add the bot Gmail address under **Test users**.
4. Keep the downloaded OAuth client JSON in this project folder. The app finds a single `client_secret*.json` file automatically. Alternatively, rename it to `credentials.json` or set `GOOGLE_OAUTH_CLIENT_FILE` in `.env`.
5. Do not commit that JSON, `.env`, OAuth token files, or fetched mail. The included `.gitignore` excludes them.

Google's consent page can show a warning for an unverified testing app. Only authorize the bot account you control. The `gmail.readonly` scope grants mailbox-wide read access to this client; the query limits what this demo fetches during a run, but it does not narrow Google's OAuth grant.

### Gmail MCP retrieval

Manual invoice fetch and Execute use Google's read-only Gmail MCP tools: search_threads, get_thread, and get_message. The Flask backend calls MCP with its Google OAuth token. Attachment bytes are saved to local quarantine before Docker parsing. A user clicking Fetch and scan or Execute authorizes that read, and the UI answers the MCP challenge with Allow once. The MCP allowlist contains only Gmail search/read tools. Background monitoring and backfill use the same Gmail read-only OAuth token with Gmail API search/get calls, because a background worker cannot pause for interactive MCP form confirmation; no write scope or mail/payment action is added.

In Google Cloud, enable Gmail API and Gmail MCP API. In Google Auth Platform > Clients, enable "Use this client for an AI-powered agent" on the OAuth client used by this backend. If you change OAuth client or scopes, reconnect the Gmail account so the app gets a token authorized for the configuration. Keep the gmail.readonly scope. The callback remains the Flask callback shown above; the MCP server URL is not a redirect URI.

InvoiceGuard hard-codes an allowlist containing only Gmail search/read MCP tools. It never exposes Gmail send, delete, label, or modify tools to an agent. If you need to temporarily use the old direct Gmail search/read path, set GMAIL_RETRIEVAL_MODE=api in .env.

## Run on Windows (without a virtual environment)

Install and start Docker Desktop first, and wait until its engine is running. In PowerShell, from this project folder, install the Flask/Gmail dependencies globally, then build the isolated parser image once:

```powershell
py -m pip install -r requirements.txt
# GEMINI_API_KEY is already configured in .env; GEMINI_AGENT_ENABLED=true enables the summary and local review draft after security checks pass.
# If using an NVIDIA GPU, install the matching CUDA PyTorch build from https://pytorch.org/get-started/locally/
py -c "import torch; print(torch.cuda.is_available())"
docker build -t invoiceguard-parser:local .\parser
py app.py
```

Open `http://localhost:5000`, connect the bot Gmail account, and choose **Fetch invoices**. Keep Docker Desktop and the Flask app running during the demo. Stop Flask with `Ctrl+C`. If you change files in `parser/`, rebuild the image with the `docker build` command.

The original supported attachments stay under `data/attachments/<message-id>/` (the local quarantine folder). The app starts one short-lived parser container per supported attachment. It mounts only that file read-only, disables container networking, uses a read-only container filesystem, runs as a non-root user, and enforces CPU, memory, process, and time limits. Extracted text is written under `data/extracted/<message-id>/`. The parser image does not receive the Gmail OAuth token, `.env`, or AI keys. For PDFs it also records metadata and checks font size, text color, page bounds, repair status, and selected catalog action keys. White text over a dark filled background is treated as a visible design element, not a hidden-text flag. These are review indicators, not a malware verdict. DOCX/XLSX/TXT/CSV are extracted in Docker, but PDF layout checks do not apply to those formats yet.

If Docker or the parser image is unavailable, the original remains in `data/attachments/`, no host-side parser fallback runs, and the message is marked **Needs human review**. Prompt Guard runs after isolated extraction in the Flask host process; it is loaded lazily once from the Hugging Face cache, scans at most 12,000 tokens per text (400-token chunks with 64-token overlap), and routes flagged, incomplete, or failed scans to human review. AV/YARA scanning and OCR are not included.

## Demo suggestions

Use a test inbox with a normal invoice PDF, a non-invoice message, and a clearly labeled sample email/document containing a suspicious instruction phrase. Show that the invoice is fetched and parsed, the unrelated message is skipped, unsupported attachments are not downloaded, and a suspicious phrase produces a human-review label. Do not use a real vendor's sensitive financial documents for a public demo.

## Configuration

Settings can be placed in `.env`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `FLASK_SECRET_KEY` | Generated locally if unset | Signs the local browser session |
| `OAUTH_REDIRECT_URI` | `http://localhost:5000/oauth2callback` | Must exactly match the URI in Google Cloud Console |
| `GOOGLE_OAUTH_CLIENT_FILE` | Auto-detect in project folder | Path to downloaded OAuth client JSON |
| `GMAIL_QUERY` | `in:inbox newer_than:30d {invoice bill receipt}` | Initial query shown in the UI |
| `GMAIL_RETRIEVAL_MODE` | `mcp` | Gmail retrieval path: MCP by default, or `api` for the previous direct Gmail API path |
| `GMAIL_MCP_ENDPOINT` | `https://gmailmcp.googleapis.com/mcp/v1` | Google Gmail MCP server endpoint |
| `MAX_EMAILS_PER_FETCH` | `20` | Maximum messages to inspect per manual fetch (capped at 100) |
| `GMAIL_POLL_INTERVAL_SECONDS` | `60` | Background monitor interval (bounded to 30 to 900 seconds) |
| `GMAIL_AUTOMATION_BATCH_SIZE` | `20` | New mail processed per monitor check (capped at 50) |
| `MAX_ATTACHMENT_BYTES` | `10485760` | Per-attachment limit (capped at 25 MiB) |
| `PARSER_DOCKER_IMAGE` | `invoiceguard-parser:local` | Local isolated parser image |
| `PARSER_TIMEOUT_SECONDS` | `60` | Per-attachment parser timeout (capped at 180 seconds) |
| `PROMPT_GUARD_MODEL` | `meta-llama/Llama-Prompt-Guard-2-86M` | Hugging Face classifier; requires model access and a local Hub login |
| `PROMPT_GUARD_THRESHOLD` | `0.5` | Malicious-score threshold that sends a message to human review |
| `PROMPT_GUARD_CHUNK_TOKENS` | `400` | Token count per scan chunk (bounded below the model context limit) |
| `PROMPT_GUARD_OVERLAP_TOKENS` | `64` | Overlap between adjacent text chunks |
| `PROMPT_GUARD_MAX_TOKENS` | `12000` | Maximum tokens scanned per email body or attachment before review is required |
| `GEMINI_AGENT_ENABLED` | `false` in `.env.example` | Invoke Gemini only after all security checks and the policy router pass |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model used for the summary and local review draft |
| `GEMINI_API_KEY` | unset | Gemini API key; keep it only in local `.env` |

Sensitive-looking values are replaced with local placeholders before the Gemini request and restored only in the local response shown in the UI. The generated payment-approval draft is not sent as an email and does not initiate payment. This pattern-based redaction is a privacy guard, not a guarantee that every sensitive value in arbitrary text will be detected. Original attachments, extracted text, the OAuth token, automation status, and the latest 100 invoice scan results stay under `data/`, which is ignored by Git. Monitoring itself is opt-in and must be started again after restarting Flask. The antivirus/YARA and OCR layers shown in the proposed Excalidraw lane are not implemented yet.

## Standalone React UI

The `UI-UX/` directory contains a separate React dashboard prototype. It currently uses mock scenarios and frontend heuristic checks; it is not connected to the Flask/Gmail backend. Run it separately from the backend:

```powershell
cd UI-UX
npm install
npm run dev
```

Open `http://localhost:3000`. See [`UI-UX/README.md`](UI-UX/README.md) for frontend details and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the UI architecture notes.

## Temporary React UI Gmail connection

The React UI uses the Flask backend for Google OAuth account connection and read-only status. Start the backend in one PowerShell window from the project root:

```powershell
py app.py
```

Start the React UI in a second window:

```powershell
cd UI-UX
npm install
npm run dev
```

Open `http://localhost:3000`, choose **Mailbox Connected** or **Connect Email**, then open **Connection Settings** and select **Continue with Google**. The UI development server proxies `/connect` and `/api` to Flask on port 5000. The OAuth redirect URI remains `http://localhost:5000/oauth2callback`; after sign-in the backend returns to the UI. Configure `INVOICEGUARD_UI_ORIGIN` if the UI uses a different local origin.

The React Inbox uses Flask endpoints to fetch and scan invoices, with parser/layout findings, Prompt Guard results, policy routes, Gemini summaries, and local review drafts. It also provides **Start monitoring new mail** and **Backfill older mail**. Monitoring first records current matching message IDs without opening their contents, then polls Gmail every 60 seconds for new matching mail; backfill processes a custom inclusive start/end date range, up to 1,000 messages per run. Message IDs, processing states, and the latest 100 scan results are persisted in `data/invoiceguard_automation.sqlite3` for deduplication and resume visibility. Keep Flask running while monitoring; after a backend restart, start monitoring again. Background retrieval is read-only; flagged or incomplete invoices remain quarantined. Vendor verification, approval actions, and payment execution remain unavailable because no vendor registry or payment service is connected. Gemini summaries and drafts run in a small background worker pool after a clear security route; the scan result appears first and refreshes when the model finishes. The Gemini draft is for local review only.

After selecting a fetched invoice, **Execute** re-fetches and re-runs its parser, Prompt Guard, layout, and policy checks through the backend while the UI animates the pipeline. The timeline uses the fresh result; flagged records stop at Security Lane. Clear records continue to the summary view, while vendor authorization and payment remain held because those services are not connected. The existing scenario simulator remains available from the dashboard.
