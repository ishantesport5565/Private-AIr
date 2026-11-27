# AirlockPII — Prompt & Engineering Log

## Hackathon Prompt Summary
Build a complete, production-quality, 100% client-side browser-based PII Data Sanitization web app called **AirlockPII** using Vite + React + TypeScript + Tailwind CSS on a single `main` branch (`< 10 MB` repo size, zero heavy ML/NLP libraries, zero external API calls).

### Core Requirements Implemented
1. **Pure Browser-Memory Execution**:
   - Zero network calls, zero external fonts/CDNs, and runtime `window.fetch` / `XMLHttpRequest` / `navigator.sendBeacon` instrumentation (`src/utils/airlockMonitor.ts`) powering the header **Zero-Network Airlock Proof Badge**.
2. **Checksum-Verified Detection Engine (`src/engine/`)**:
   - `validators.ts`: Luhn mod-10 (`isValidLuhn`) for 13–19 digit cards, UIDAI Verhoeff checksum (`isValidVerhoeff`) rejecting `0`/`1` prefixes and invalid checksums, PAN entity classifier (`classifyPanType`), and strict IPv4/IPv6 validators.
   - `detector.ts`: Priority-ordered overlap resolution (`CREDIT_CARD > AADHAAR > PAN > EMAIL > IP > PHONE`), plus `rejectedCandidates` tracking so skipped 16-digit non-Luhn tracking IDs and invalid 12-digit IDs are proven and never falsely redacted (nor clipped by phone matching).
   - `redactor.ts`: Full Mask (`[REDACTED]` + `[REDACTED_<TYPE>]` toggle), Partial Mask (`XXXX-XXXX-XXXX-1234`, `XXXX-XXXX-1234`, `is***@domain.com`, `+91-XXXXXX1234`, `ABCDE****F`, `192.168.XXX.XXX`), and Consistent Pseudonymization (`USER_01`, `CARD_01`, `PAN_01`, `AADHAAR_01`, `PHONE_01`, `IP_01`) using a normalized `Map` + Risk Score (0–100) and compliance tags (`PCI-DSS`, `India DPDP Act`, `GDPR`).
   - `csvHandler.ts`: RFC-4180 compliant CSV parser and serializer preserving quoted fields, embedded commas, and escaped quotes (`""`), sharing pseudonymization state across all cells.
   - `samples.ts`: 4 presets covering Payment & Server Logs, Indian KYC / HR Resume, Support Ticket / Clinical Note, and Customer Data `.csv`.
3. **Cybersecurity Dark-Mode UI (`src/components/`)**:
   - Live Side-by-Side Diff View with synchronized scrolling, hover/click span validation inspector, toggleable Sanitized CSV Table View, Luhn False Positives Skipped drawer, Local Pseudonym Map + `pseudonym-map.json` export, and this in-app `PROMPT_LOG.md` modal.

---

## Key Architectural & Security Decisions
- **Preventing False-Positive Phone Clipping on Rejected IDs**: Because a 16-digit order ID (rejected by Luhn) or 12-digit batch code (rejected by Verhoeff) contains numeric substrings that could resemble a 10-digit phone number, `detector.ts` excludes phone candidates overlapping any rejected multi-digit ID span and enforces strict word/hyphen boundaries.
- **Normalized Pseudonym Keys**: Card numbers (`4532-0155-7812-3454` vs `4532015578123454`) and Indian mobile numbers (`+91 98765 43210` vs `9876543210`) normalize to canonical keys (`4532015578123454` and `+919876543210`) so equivalent PII across formats receives the exact same token (`CARD_01`, `PHONE_01`).
- **Build-Time Prompt Log Bundling**: `PromptLogModal.tsx` imports `PROMPT_LOG.md?raw` via Vite static bundling instead of fetching at runtime, preserving strict zero-network operation.

---

## Verification Checklist
- [x] Unit tests (`vitest run`) covering Luhn valid/invalid cards, Verhoeff valid/invalid Aadhaar, PAN/Email/Phone/IP detection, overlap resolution, all 3 redaction modes, and RFC-4180 CSV roundtrip sanitization.
- [x] TypeScript compilation (`tsc -b`) and Vite production build (`vite build`).
- [x] Git branch check (`main` only) and repository size check (`< 10 MB`).
