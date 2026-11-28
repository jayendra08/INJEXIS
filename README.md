# InvoiceGuard Gmail intake demo

A local Flask prototype that signs in to a Gmail account with read-only OAuth, searches for likely invoice messages, fetches their message content and supported attachments, extracts basic text and invoice fields, and scans email/document text with Prompt Guard 2. A deterministic LangChain policy router blocks uncertain or flagged items; only clear invoice fields and extracted text are passed to a tool-less LangChain summary agent.

## What the demo does

1. Connects to a Gmail account through Google OAuth with the `gmail.readonly` scope.
2. Searches messages using a Gmail query that you can edit in the UI.
3. Checks each returned email for invoice-related words and skips messages that do not look like invoices.
4. Displays email content and supported document attachments. PDF, DOCX, TXT, CSV and XLSX files are saved to `data/attachments/`, parsed in the restricted Docker worker, and their extracted text is saved under `data/extracted/`; other file types are not downloaded and require review.
5. Extracts invoice number, date and total when they match simple text patterns.
6. Scans email and extracted document text with Llama Prompt Guard 2 in overlapping 400-token chunks (64-token overlap), alongside heuristic rules; a detection, incomplete scan, or model error requires human review.

This is an intake and review demo. Docker extracts the untrusted file; the host app runs Prompt Guard 2 and a deterministic policy router. Only a clear result reaches a LangChain agent with no tools; it receives only parsed invoice fields and bounded extracted text, and can produce a summary only. Agent calls are disabled by default; when disabled or unavailable, a clean invoice remains **Ready for agent processing** and no model call is made. When explicitly enabled and configured, scan-cleared invoice data is sent to the configured OpenAI API. The models may miss attacks or flag benign content. This demo does not execute attachments, validate a vendor or bank account, approve invoices, or make payments.

## Google OAuth setup

1. In Google Cloud Console, enable the **Gmail API** for the project that owns your OAuth client.
2. Open the OAuth client configured as **Web application** and add this exact **Authorized redirect URI**:

   `http://localhost:5000/oauth2callback`

   Leave **Authorized JavaScript origins** empty. The callback is handled by the local Flask backend, not browser JavaScript.
3. Configure the OAuth consent screen. If the app is in Testing mode, add the bot Gmail address under **Test users**.
4. Keep the downloaded OAuth client JSON in this project folder. The app finds a single `client_secret*.json` file automatically. Alternatively, rename it to `credentials.json` or set `GOOGLE_OAUTH_CLIENT_FILE` in `.env`.
5. Do not commit that JSON, `.env`, OAuth token files, or fetched mail. The included `.gitignore` excludes them.

Google's consent page can show a warning for an unverified testing app. Only authorize the bot account you control. The `gmail.readonly` scope grants mailbox-wide read access to this client; the query limits what this demo fetches during a run, but it does not narrow Google's OAuth grant.

## Run on Windows (without a virtual environment)

Install and start Docker Desktop first, and wait until its engine is running. In PowerShell, from this project folder, install the Flask/Gmail dependencies globally, then build the isolated parser image once:

```powershell
py -m pip install -r requirements.txt
# Add OPENAI_API_KEY and LANGCHAIN_MODEL to .env; enable the agent only when ready to send scan-cleared invoice text to OpenAI.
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
| `MAX_EMAILS_PER_FETCH` | `20` | Maximum messages to inspect per fetch (capped at 100) |
| `MAX_ATTACHMENT_BYTES` | `10485760` | Per-attachment limit (capped at 25 MiB) |
| `PARSER_DOCKER_IMAGE` | `invoiceguard-parser:local` | Local isolated parser image |
| `PARSER_TIMEOUT_SECONDS` | `60` | Per-attachment parser timeout (capped at 180 seconds) |
| `PROMPT_GUARD_MODEL` | `meta-llama/Llama-Prompt-Guard-2-86M` | Hugging Face classifier; requires model access and a local Hub login |
| `PROMPT_GUARD_THRESHOLD` | `0.5` | Malicious-score threshold that sends a message to human review |
| `PROMPT_GUARD_CHUNK_TOKENS` | `400` | Token count per scan chunk (bounded below the model context limit) |
| `PROMPT_GUARD_OVERLAP_TOKENS` | `64` | Overlap between adjacent text chunks |
| `PROMPT_GUARD_MAX_TOKENS` | `12000` | Maximum tokens scanned per email body or attachment before review is required |
| `LANGCHAIN_AGENT_ENABLED` | `false` | Explicit opt-in to invoke the bounded LangChain invoice summary agent |
| `LANGCHAIN_MODEL` | `openai:gpt-4o-mini` | OpenAI chat model used for summaries |
| `OPENAI_API_KEY` | unset | Required to call the configured OpenAI model; keep it only in local `.env` |
| `VENDOR_RAG_ENABLED` | `false` | Separate opt-in to send a Vendors question and retrieved register excerpts to the configured OpenAI model |

Original attachments, extracted text, and the OAuth token stay under `data/`, which is ignored by Git. The current review list is held in memory and clears when the app restarts. The antivirus/YARA and OCR layers shown in the proposed Excalidraw lane are not implemented yet.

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

The React Inbox now uses Flask JSON endpoints to fetch Gmail search results, filter invoice candidates, run the existing Docker extraction and security checks, and display parser/layout findings, Prompt Guard scores, policy routes, and optional LangChain summaries. The Quarantine, Audit, and dashboard metrics views also show these live scan results. Gmail remains read-only; this is a manual fetch, not continuous polling. Vendor verification, approval actions, and payment drafts remain UI simulations because the backend has no vendor registry or payment service. The older Flask page can still be used for fetching and review.

After selecting a fetched invoice, **Execute** re-fetches and re-runs its parser, Prompt Guard, layout, and policy checks through the backend while the UI animates the pipeline. The timeline uses the fresh result; flagged records stop at Security Lane. Clear records continue to the summary view, while vendor authorization and payment remain held because those services are not connected. The existing scenario simulator remains available from the dashboard.
