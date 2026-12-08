# PrivateAir (`Private-Air`) — 100% Offline PII & Secret Sanitizer

**PrivateAir** is a zero-network, browser-native Personally Identifiable Information (PII) and secret detection, mathematical checksum validation, and redaction workbench built for Cybersecurity & Data Privacy workflows.

Every regex scan, Luhn/Verhoeff checksum verification, RFC-4180 CSV parse, diff highlight, and file export executes **exclusively inside volatile browser memory** — enabling everyday users, analysts, and developers to sanitize sensitive logs, KYC records, and CSV exports before sharing them with AI assistants or third-party tools.

---

## Key Features

### 1. Mathematical Checksum Verification (Zero-ML Precision)
- **Payment Cards (Luhn Mod-10)**: Validates 13–19 digit card candidates (Visa, Mastercard, Amex, RuPay/Discover) using `isValidLuhn`. Random 16-digit order or tracking IDs that fail Luhn are **preserved unredacted** and surfaced in the **Safe IDs** audit drawer.
- **Indian Aadhaar (UIDAI Verhoeff)**: Validates 12-digit Aadhaar numbers using `isValidVerhoeff`, rejecting numbers starting with `0` or `1` or failing the dihedral Verhoeff checksum.
- **Indian PAN (`[A-Z]{5}[0-9]{4}[A-Z]`)**: Extracts PANs and classifies entity type via the 4th character (`P` = Individual, `C` = Company, `H` = HUF, `F` = Firm, etc.).
- **API Secrets, Emails, Phone Numbers & IP Addresses**: Detects JWT Bearer tokens, AWS/Stripe keys, DB connection URIs, RFC emails, Indian (`+91` / `[6-9]xxxxxxxxx`) and international phone numbers, strict `0–255` IPv4 octets, and IPv6 addresses.
- **Deterministic Overlap Resolution**: Resolves overlapping spans strictly by priority (`SECRET > CREDIT_CARD > AADHAAR > PAN > EMAIL > IP > PHONE`) and span length.

### 2. Three Redaction Modes
1. **Hide Completely**: Replaces PII with `[REDACTED]` or optional typed tokens (`[REDACTED_CARD]`, `[REDACTED_AADHAAR]`, `[REDACTED_PAN]`, `[REDACTED_EMAIL]`, `[REDACTED_IP]`, `[REDACTED_PHONE]`, `[REDACTED_SECRET]`).
2. **Keep Last 4**: Preserves safe verification context (`XXXX-XXXX-XXXX-3454`, `XXXX-XXXX-1234`, `is***@domain.com`, `+91-XXXXXX1234`, `DOKPC****B`, `192.168.XXX.XXX`).
3. **Fake Labels (Consistent Pseudonymization)**: Maps recurring entities deterministically to identical tokens (`USER_01`, `CARD_01`, `PAN_01`, `AADHAAR_01`, `PHONE_01`, `IP_01`), with live mapping inspection and local `pseudonym-map.json` export.

### 3. Zero-Network Guard & Multi-View Workbench
- **Runtime Network Guard**: Instruments `window.fetch`, `XMLHttpRequest`, and `navigator.sendBeacon` at application boot to abort external egress attempts (`0B Sent`).
- **Four Dashboard Views**: Switch between **Text Diff** (synchronized scrolling + line numbers + span inspector), **Charts**, **Table / CSV Table**, and **By Type**.
- **1-Click Presets & Local Exports**: 5 built-in sample payloads, drag-and-drop `.txt`/`.log`/`.csv`/`.json` upload, clipboard copy, and client-side sanitized + audit JSON `Blob` downloads.

---

## Architecture

```text
src/
├── styles/
│   └── tokens.css            # Colors, 8px spacing, dark-glass & typography tokens
├── engine/
│   ├── types.ts              # Domain types (matches, rejected candidates, risk, segments)
│   ├── validators.ts         # Luhn Mod-10, Verhoeff checksum, PAN classifier, IPv4/IPv6 checks
│   ├── detector.ts           # Multi-category scanner, false-positive tracking, overlap resolver
│   ├── redactor.ts           # Full / Partial / Deterministic Pseudonymizer & Risk Scorer
│   ├── csvHandler.ts         # RFC-4180 parser, cell-level sanitizer, and serializer
│   └── samples.ts            # 5 realistic sample presets (Logs, KYC, Clinical Ticket, CSV, .env)
├── utils/
│   └── airlockMonitor.ts     # Runtime fetch / XHR / sendBeacon egress guard & telemetry
├── components/
│   ├── Header.tsx            # Sticky header, scroll-spy nav, 0B Sent guard popover, Copy CTA
│   ├── Intro.tsx             # First-load secure-boot terminal intro overlay
│   ├── Hero.tsx              # 2-column hero with live runtime status telemetry card
│   ├── StepRail.tsx          # Desktop sticky vertical 01–05 scroll-spy rail
│   ├── UploadSection.tsx     # 01 // Drag-drop file loader & equal-height sample grid
│   ├── ControlsSection.tsx   # 02 // Radio-card masking selector & safe exports
│   ├── DashboardSection.tsx  # 03 // Audit filters, stat chips, 4 views & synced diff
│   ├── ValidatorsSection.tsx # 04 // Luhn, Verhoeff & RFC-4180 validator showcase
│   ├── GuardSection.tsx      # 05 // Pulsing 0B OUT lock radar & live egress probe
│   ├── CyberButton.tsx       # Shared chamfered button component across variants
│   ├── SectionHeader.tsx     # Unified 0X // LABEL section heading pattern
│   ├── TiltCard.tsx          # Glass tilt cards & scroll-reveal wrapper
│   ├── VideoBackdrop.tsx     # Fixed z:-1 matrix-glitch plate with tab-hidden pause
│   ├── CursorGlow.tsx        # Desktop ambient radial pointer aura
│   ├── PseudonymTable.tsx    # Local deterministic mapping table + JSON export
│   ├── HowToUseModal.tsx     # 30-second interactive guide modal
│   ├── PromptLogModal.tsx    # Build architecture record modal
│   └── Footer.tsx            # Single-row footer with 0B Sent proof & Prompt Log trigger
└── App.tsx                   # State orchestration & lazy-loaded workbench sections
```

---

## Local Development & Verification

```bash
npm install
npm test        # Run Vitest unit & UI suite (validators, detector, redactor, CSV, buttons)
npm run build   # Type-check with tsc -b and build production bundle
npm run dev     # Start local Vite dev server
```
