# 🛡️ INJEXIS.InvoiceGuard
### Secure AI-Assisted Invoice Processing with Prompt Injection Defense, RAG & Human Oversight

> **INJEXIS.InvoiceGuard** is a security-focused AI invoice processing system designed to protect AI-assisted invoice workflows from prompt injection, malicious attachments, untrusted vendor information, and unsafe agent actions.

Traditional AI invoice automation focuses on extracting information and automating workflows. INJEXIS.InvoiceGuard introduces a security layer between untrusted invoice data and AI-powered processing, ensuring invoices are inspected, screened, and validated before they enter the agent workflow.

The system combines **Prompt Injection Detection, Isolated Document Processing, Vendor Identity Validation, RAG, Sensitive Data Redaction, Policy-Based Routing, and Human-in-the-Loop Review** to create a safer invoice-processing pipeline.

---

## 🚨 Problem Statement

AI-powered invoice automation introduces new security risks when AI agents process emails and attachments from external sources.

Invoices and emails may contain:

- **Prompt Injection Attacks:** Malicious instructions embedded in email bodies, PDFs, or other documents.
- **Malicious Attachments:** Files containing unsafe content or crafted documents designed to exploit processing systems.
- **Untrusted Vendor Information:** Fraudulent or manipulated supplier identities and account information.
- **Unauthorized Agent Actions:** Instructions attempting to influence an AI agent into performing actions beyond its intended scope.
- **Sensitive Data Exposure:** Confidential financial or personal information being transmitted to external AI services.
- **Unsafe Automation:** AI-generated actions proceeding without appropriate validation or human oversight.

INJEXIS.InvoiceGuard addresses these risks by introducing security checks and policy enforcement before AI-generated outputs can continue through the workflow.

---

## ✨ Key Features

### 🔍 Prompt Injection Detection
- Screens email content and extracted document text.
- Uses **Llama Prompt Guard 2** to detect potential prompt injection.
- Supports chunk-based screening for longer documents.
- Applies layout and metadata heuristics to identify suspicious text.
- Routes flagged or uncertain content to human review.

### 🔒 Isolated Document Processing
- Keeps attachments in local quarantine.
- Uses a restricted Docker environment for document parsing.
- Extracts supported text without executing attachments.
- Restricts parser network access.
- Uses failure-safe processing: parsing failures do not automatically continue.

### 🧠 RAG (Retrieval-Augmented Generation)
- Integrates retrieval-based context into the AI workflow.
- Retrieves relevant information from an approved knowledge base.
- Grounds AI-generated summaries and drafts in retrieved context.
- Separates retrieved reference information from untrusted invoice content.
- Keeps the agent workflow bounded by security and policy checks.

### 🏢 Vendor Identity Validation
- Maintains a local register of user-approved vendor identities.
- Compares extracted vendor information with approved records.
- Allows users to review unknown vendors.
- Supports **Allow** and **Deny** decisions.
- Saves approved vendor identity details for future matching.

> Vendor identity matching is not bank-account ownership verification.

### 🚦 Policy-Based Workflow Control
- Enforces security checks before invoice data enters the bounded agent workflow.
- Routes suspicious, uncertain, or failed checks to human review.
- Prevents invoice content from independently authorizing actions.
- Keeps email sending and payment execution outside the application's scope.

### 🔐 Sensitive Data Redaction
- Redacts sensitive invoice values before sending invoice information to Gemini for summarization.
- Reduces exposure of sensitive information to external AI services.
- Keeps resulting summaries and drafts locally available for review.

### 👤 Human-in-the-Loop Review
- Flagged invoices require human review.
- Unknown vendors require a user decision.
- AI-generated summaries and drafts remain reviewable.
- No automated email sending or payment execution.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Task] --> B[Email Retrieval]
    B --> C[Email Body + Attachments]

    C --> D[Local Quarantine]
    D --> E[Restricted Docker Parser]

    E --> F[Text Extraction]
    F --> G[Security Analysis]

    G --> H[Layout & Metadata Checks]
    G --> I[Prompt Guard 2]
    G --> J[Security Rules]

    H --> K{Security Routing}
    I --> K
    J --> K

    K -->|Flagged / Uncertain / Error| L[Human Review]
    K -->|Cleared| M[Invoice Field Extraction]

    M --> N[Vendor Identity Validation]
    N --> O{Approved Vendor?}

    O -->|Unknown| P[Allow / Deny Review]
    O -->|Match| Q[Policy Gate]

    P -->|Allow| Q
    P -->|Deny| L

    Q --> R[RAG Retrieval]
    R --> S[Sensitive Data Redaction]
    S --> T[Gemini Summarization]

    T --> U[Summary & Draft Generation]
    U --> V[Local Review]

    V --> W[Audit & Decision Records]
```

---

## 🔄 Workflow

### 1. User Assigns the Task

The user instructs the system to review supplier invoices and prepare internal invoice drafts.

The task defines the permitted purpose of the agent.

An invoice or email cannot expand the scope of the task.

---

### 2. Email Retrieval

The system retrieves email content and associated attachments through controlled tools.

It records the relevant source information and treats the email body, sender-provided information, and attachments as untrusted input.

---

### 3. Attachment Quarantine & Isolation

Attachments remain in local quarantine while they undergo processing.

A restricted Docker-based parser:

- Processes files in an isolated environment.
- Uses read-only access where applicable.
- Operates without network access.
- Extracts supported text.
- Does not execute attachments.

If parsing fails, the attachment does not continue automatically.

---

### 4. Security Inspection

Extracted email and document text enter the security screening pipeline.

#### A. Layout & Metadata Analysis

Document analysis tools such as PyMuPDF and pdfplumber can inspect document characteristics, including:

- Font sizes.
- Text color.
- Text positioning.
- Off-page text.
- Suspicious text placement.
- Potentially hidden or visually deceptive text.

These checks identify suspicious document features for further investigation.

#### B. Prompt Injection Detection

Extracted email and document text are screened using Prompt Guard 2.

Long documents can be divided into overlapping text chunks to improve screening coverage.

Security classifiers may produce false negatives, so a clean classification is not proof that a document is safe.

#### C. Security Routing

The security pipeline determines whether the invoice can continue or should be routed for review.

- **Flagged:** Routed to human review.
- **Uncertain:** Routed to human review.
- **Processing error:** Does not continue automatically.
- **Cleared:** Continues through the restricted workflow.

The original attachment and flagged instructions are not passed to the agent.

---

### 5. Invoice Field Extraction & Provenance

The system extracts invoice-related fields such as:

- Vendor name.
- Invoice number.
- Invoice date.
- Amount.
- Currency.
- Account information, where present.

Each extracted field can be associated with its source.

For example:

| Field | Value | Source |
|---|---|---|
| Vendor Name | Example Technologies | Invoice Document |
| Invoice Number | INV-2026-001 | Invoice Document |
| Amount | ₹25,000 | Invoice Document |
| Vendor Identity | Approved Vendor Record | Local Register |

Invoice documents provide information, not authorization.

---

### 6. Vendor Identity Validation

Extracted vendor identity information is compared against a locally maintained register of approved vendor identities.

#### Known Vendor

If the vendor identity matches an approved record, the workflow can continue to the next security and policy checks.

#### Unknown Vendor

The user is presented with a decision:

- **Allow:** Saves approved vendor identity details for future matching.
- **Deny:** Rejects the approval and does not save a new vendor record.

Vendor identity matching does not establish ownership or authenticity of bank details.

---

### 7. Policy Gate

Before continuing through the agent workflow, the system applies its security and policy constraints.

The policy gate considers the permitted workflow, security outcomes, vendor identity status, and available information.

Invoice content cannot independently authorize actions.

The workflow is bounded to invoice analysis, summarization, and internal draft preparation.

---

### 8. RAG Pipeline

The Retrieval-Augmented Generation pipeline retrieves relevant information from an approved knowledge base.

```mermaid
flowchart TD
    A[Approved Knowledge Base] --> B[Document Processing]
    B --> C[Chunking]
    C --> D[Embedding Generation]
    D --> E[Vector Store]

    F[Invoice Workflow Query] --> G[Query Processing]
    G --> H[Retriever]

    E --> H
    H --> I[Relevant Context]

    I --> J[Context Assembly]
    J --> K[Bounded AI Workflow]
```

#### RAG Pipeline Components

| Component | Purpose |
|---|---|
| Knowledge Base | Contains approved reference information |
| Document Processing | Processes knowledge-base documents |
| Chunking | Divides documents into retrieval-friendly segments |
| Embeddings | Converts segments into vector representations |
| Vector Store | Stores vector representations for retrieval |
| Query Processing | Prepares queries for retrieval |
| Retriever | Retrieves relevant information |
| Context Assembly | Combines retrieved context with permitted workflow inputs |

Retrieved content is reference material, not authorization.

RAG does not bypass security checks, vendor validation, or workflow restrictions.

---

### 9. Sensitive Data Redaction

Before invoice information is sent to Gemini for summarization, sensitive values are redacted.

The redaction layer is intended to reduce exposure of sensitive invoice information.

```mermaid
flowchart LR
    A[Invoice Information] --> B[Redaction Layer]
    B --> C[Redacted Invoice Context]
    C --> D[Gemini]
    D --> E[Summary]
    E --> F[Local Storage]
```

The system minimizes the sensitive information sent to the external summarization service.

---

### 10. Summary & Draft Generation

The AI workflow generates:

- Invoice summaries.
- Relevant contextual information.
- Internal draft content.

The generated output is saved locally.

The system does not automatically send emails or execute payments.

---

### 11. Human Review & Audit

The final summary and draft remain available for human review.

Security-related decisions and workflow outcomes can be recorded for auditing.

The workflow prioritizes safe continuation, controlled processing, and human oversight.

---

## 🛡️ Threat Model

| Threat | Mitigation |
|---|---|
| Prompt injection in invoice emails | Prompt Guard 2 and security rules |
| Prompt injection in PDF attachments | Extracted-text screening and security routing |
| Hidden or suspicious document text | Layout and metadata analysis |
| Malicious attachment processing | Local quarantine and restricted Docker parsing |
| Parser failure | Fail-safe routing |
| Unknown vendor | User-controlled Allow/Deny approval |
| Vendor identity manipulation | Comparison with locally approved identities |
| Sensitive data exposure | Redaction before Gemini summarization |
| Untrusted content influencing agent actions | Security and policy gates |
| Unsafe AI-generated actions | Bounded workflow and human review |
| Retrieval of unapproved information | Controlled knowledge-base scope |
| Automated payment or email execution | Not supported by the workflow |

---

## 🔐 Security Design Principles

- **Zero Trust for Documents:** Emails and attachments are treated as untrusted input.
- **Defense in Depth:** Multiple security layers are applied before agent processing.
- **Isolation:** Attachments are processed in restricted environments.
- **Least Privilege:** Agent workflows are bounded to their permitted scope.
- **Human Oversight:** Flagged, uncertain, and approval-related decisions require human intervention.
- **Data Minimization:** Sensitive invoice values are redacted before external summarization.
- **Fail-Safe Processing:** Processing failures do not automatically advance invoices.
- **Source Awareness:** Extracted invoice information is distinguishable from approved register information.
- **Controlled Retrieval:** RAG provides context, not authority.
- **No Autonomous Financial Execution:** The system does not initiate payments.

---

## 🧰 Tech Stack

> Update this section to reflect the exact libraries and components used in your implementation.

| Category | Technology |
|---|---|
| Backend | Python |
| API Framework | FastAPI |
| Prompt Injection Detection | Llama Prompt Guard 2 |
| Document Processing | PyMuPDF / pdfplumber |
| Container Isolation | Docker |
| AI Summarization | Gemini |
| Retrieval-Augmented Generation | RAG |
| Vector Store | Your implemented vector database |
| Embeddings | Your implemented embedding model |
| Security Routing | Custom security and policy rules |
| Vendor Validation | Local vendor register |
| Storage | Local application storage |

---

## 📂 Project Structure

```text
INJEXIS.InvoiceGuard/
│
├── app/
│   ├── api/
│   ├── agents/
│   ├── security/
│   │   ├── prompt_guard/
│   │   ├── layout_analysis/
│   │   ├── policy_gate/
│   │   └── redaction/
│   │
│   ├── document_processing/
│   │   ├── quarantine/
│   │   ├── parser/
│   │   └── extraction/
│   │
│   ├── rag/
│   │   ├── ingestion/
│   │   ├── embeddings/
│   │   ├── retrieval/
│   │   └── vector_store/
│   │
│   ├── vendor_validation/
│   ├── workflow/
│   ├── storage/
│   └── main.py
│
├── data/
│   ├── knowledge_base/
│   └── vendor_register/
│
├── tests/
│   ├── security/
│   ├── document_processing/
│   └── workflow/
│
├── docker/
│   └── parser/
│
├── docs/
│   └── architecture/
│
├── requirements.txt
├── .env.example
├── README.md
└── LICENSE
```

*The directory structure above is a suggested organization and may differ from the actual repository.*

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/INJEXIS.InvoiceGuard.git
cd INJEXIS.InvoiceGuard
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate the environment.

**Windows:**

```powershell
.venv\Scripts\activate
```

**Linux/macOS:**

```bash
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file using the example configuration.

```bash
cp .env.example .env
```

Configure the required API keys and settings according to your implementation.

### 5. Run the Application

```bash
uvicorn app.main:app --reload
```

*Adjust the startup command according to your actual application entry point.*

---

## 🧪 Security Testing

INJEXIS.InvoiceGuard can be evaluated using adversarial invoice documents and emails.

Potential test scenarios include:

- Prompt injection embedded in normal invoice text.
- Hidden text in PDF documents.
- Tiny or visually deceptive text.
- Unicode-based manipulation.
- Instructions embedded in email bodies.
- Unknown vendor identities.
- Vendor information inconsistencies.
- Parser failures.
- Malformed documents.
- Sensitive data redaction.
- RAG context handling.
- Attempts to influence agent behavior beyond the assigned task.

Security classification should be evaluated against a test set containing both malicious and legitimate invoices.

Prompt injection detection is probabilistic and should not be treated as a guarantee of security.

---

## ⚠️ Limitations

- Prompt Guard and other classifiers may miss prompt injection attempts.
- Layout and metadata heuristics are not comprehensive.
- Document parsing is not guaranteed to be secure.
- Vendor identity matching does not verify bank-account ownership.
- Redaction may be incomplete.
- RAG retrieval may return irrelevant or incomplete context.
- Retrieved documents may themselves contain untrusted content.
- AI-generated summaries may contain errors.
- Human review remains necessary for sensitive decisions.

---

## 🚧 Project Status

**Status: Development / Hackathon Prototype**

INJEXIS.InvoiceGuard is designed as a security-focused prototype for exploring safe AI-assisted invoice processing.

The project focuses on demonstrating:

- Prompt injection detection.
- Secure document processing.
- Retrieval-Augmented Generation.
- Vendor identity validation.
- Policy-based workflow control.
- Sensitive data redaction.
- Human-in-the-loop decision-making.

It is not a financial execution system and does not initiate payments.

---

## 🎯 Future Improvements

- More advanced document anomaly detection.
- Improved prompt injection evaluation benchmarks.
- Additional document formats.
- Better provenance tracking.
- More robust redaction techniques.
- Retrieval evaluation and security testing.
- Explainable security decisions.
- Enhanced audit trails.
- Integration with additional controlled email workflows.
- Expanded adversarial testing.

---

## 👥 Team

**INJEXIS.InvoiceGuard**

Built as a security-focused AI project exploring safer agentic workflows and the security challenges associated with processing untrusted enterprise documents.

---

## 📜 Disclaimer

INJEXIS.InvoiceGuard is an experimental security prototype.

Its security mechanisms are intended to reduce risk, not guarantee protection against all malicious documents, prompt injection attacks, software vulnerabilities, fraud, or data leakage.

Human review remains essential.

---
```

I can also turn this into a **more polished, hackathon-style README with badges, a visual architecture banner, a table of contents, and a more professional GitHub landing page design**.
