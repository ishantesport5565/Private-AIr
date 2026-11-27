# AirlockPII — 100% Client-Side PII Data Sanitization Workbench

**AirlockPII** is a zero-network, browser-native Personally Identifiable Information (PII) detection, mathematical checksum validation, and redaction workbench built for Cybersecurity & Data Privacy workflows.

Every regex scan, Luhn/Verhoeff checksum verification, RFC-4180 CSV parse, diff highlight, and file export executes **exclusively inside volatile browser memory** — enabling engineers, analysts, and compliance teams to sanitize sensitive logs, KYC records, and CSV exports before sharing them with AI assistants or third-party tools.

---

## Key Features

### 1. Mathematical Checksum Verification (Zero-ML Precision)
- **Payment Cards (Luhn Mod-10)**: Validates 13–19 digit card candidates (Visa, Mastercard, Amex, RuPay/Discover) using `isValidLuhn`. Random 16-digit order or tracking IDs that fail Luhn are **preserved unredacted** and surfaced in the **Luhn False Positives Skipped** audit counter.
- **Indian Aadhaar (UIDAI Verhoeff)**: Validates 12-digit Aadhaar numbers using `isValidVerhoeff`, rejecting numbers starting with `0` or `1` or failing the dihedral Verhoeff checksum.
- **Indian PAN (`[A-Z]{5}[0-9]{4}[A-Z]`)**: Extracts PANs and classifies entity type via the 4th character (`P` = Individual, `C` = Company, `H` = HUF, `F` = Firm, etc.).
- **Emails, Phone Numbers & IP Addresses**: Supports RFC emails, Indian (`+91` / `[6-9]xxxxxxxxx`) and international phone numbers, strict `0–255` IPv4 octets, and compressed/full IPv6 addresses.
- **Deterministic Overlap Resolution**: Resolves overlapping spans strictly by priority (`CREDIT_CARD > AADHAAR > PAN > EMAIL > IP > PHONE`) and span length.

### 2. Three Redaction Modes
1. **Full Mask**: Replaces PII with `[REDACTED]` or optional typed tokens (`[REDACTED_CARD]`, `[REDACTED_AADHAAR]`, `[REDACTED_PAN]`, `[REDACTED_EMAIL]`, `[REDACTED_IP]`, `[REDACTED_PHONE]`).
2. **Partial Mask**: Preserves safe verification context (`XXXX-XXXX-XXXX-1234`, `XXXX-XXXX-1234`, `is***@domain.com`, `+91-XXXXXX1234`, `ABCDE****F`, `192.168.XXX.XXX`).
3. **Consistent Pseudonymization**: Uses a normalized `Map` across the entire document or CSV dataset so recurring entities map deterministically to identical tokens (`USER_01`, `CARD_01`, `PAN_01`, `AADHAAR_01`, `PHONE_01`, `IP_01`), with live mapping inspection and `pseudonym-map.json` export.

### 3. Zero-Network Airlock & Compliance Dashboard
- **Runtime Network Airlock Proof Badge**: Instruments `window.fetch`, `XMLHttpRequest`, and `navigator.sendBeacon` at application boot to enforce and prove `0 requests · 0 bytes sent externally`.
- **Live Audit Bar**: Real-time counts per entity category, **Luhn False Positives Skipped** drawer, **Privacy Risk Score (0–100)**, and triggered regulatory tags (`PCI-DSS`, `India DPDP Act`, `GDPR`).
- **Side-by-Side Diff & RFC-4180 CSV Table View**: Synchronized scrolling between original highlighted PII and sanitized output, interactive hover/click checksum inspector, and CSV table preview with cell-level comparison.
- **1-Click Presets & Exports**: 4 realistic sample presets, drag-and-drop `.txt`/`.csv` upload, 1-click clipboard copy, and client-side `Blob` download.

---

## Architecture

```text
src/
├── engine/
│   ├── types.ts         # Core domain types (matches, rejected candidates, risk, segments)
│   ├── validators.ts    # Luhn mod-10, Verhoeff checksum, PAN classifier, IPv4/IPv6 checks
│   ├── detector.ts      # Multi-category scanner, false-positive tracking, priority overlap resolver
│   ├── redactor.ts      # Full / Partial / Deterministic Pseudonymizer & Risk Scorer
│   ├── csvHandler.ts    # RFC-4180 parser, cell-level sanitizer, and serializer
│   └── samples.ts       # 4 realistic demo presets (Logs, KYC, Clinical Ticket, CSV)
├── utils/
│   └── airlockMonitor.ts # Runtime fetch / XHR / sendBeacon egress guard & telemetry
├── components/
│   ├── Header.tsx        # Branding, Zero-Network Airlock Proof Badge, Prompt Log trigger
│   ├── ControlsBar.tsx   # Redaction mode selector, sample loader, drag-drop upload, exports
│   ├── AuditBar.tsx      # Category counts, Luhn skipped drawer, Risk Score & compliance tags
│   ├── DiffViewer.tsx    # Synced side-by-side diff + span inspector + CSV table view
│   ├── PseudonymTable.tsx# Live pseudonym mapping table + JSON key export
│   └── PromptLogModal.tsx# In-app modal rendering PROMPT_LOG.md
└── App.tsx               # Main state orchestration
```

---

## Zero-Network Privacy Guarantee

- **No backend, no API endpoints, no external CDNs or web fonts**: All styling, icons (`lucide-react`), and logic are bundled statically with Vite.
- **Volatile browser memory only**: Uploaded `.txt`/`.csv` files are read via the browser `FileReader` API and never leave the device.
- **Runtime Egress Guard**: `src/utils/airlockMonitor.ts` wraps `window.fetch`, `XMLHttpRequest`, and `navigator.sendBeacon` before React mounts, blocking and counting any external egress attempt.

---

## Local Development & Verification

```bash
npm install
npm test        # Run Vitest unit suite (validators, detector, redactor, CSV, presets)
npm run build   # Type-check with tsc -b and build production bundle
npm run dev     # Start local Vite dev server
```
