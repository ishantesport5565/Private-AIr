export interface SamplePreset {
  id: string;
  label: string;
  description: string;
  format: 'txt' | 'csv';
  filename: string;
  content: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'payment-server-log',
    label: '1. Payment & Server Log',
    description:
      'Valid Luhn Visa/Mastercard/Amex + fake 16-digit order IDs (rejected by Luhn) + IPs + emails',
    format: 'txt',
    filename: 'payment-gateway-audit.log.txt',
    content: `[2026-11-27T09:14:22Z] INFO  gateway.checkout: Processing settlement batch #4419
[2026-11-27T09:14:23Z] DEBUG auth.session: Client IP 192.168.42.108 authenticated user ishant.chaudhari@fintechvault.in
[2026-11-27T09:14:24Z] TRACE order.router: Order reference 9988-7766-5544-3321 routed to shard us-east-2
[2026-11-27T09:14:25Z] WARN  billing.charge: Retry triggered for card 4532-0155-7812-3454 (fallback card 5425 2334 3010 9903)
[2026-11-27T09:14:26Z] INFO  tracking.dispatch: Shipment tracking ID 8472910485729104 dispatched via partner node 2001:0db8:85a3:0000:0000:8a2e:0370:7334
[2026-11-27T09:14:27Z] AUDIT fraud.engine: Corp card 3782-822463-10005 verified; alert sent to secops@fintechvault.in from 10.24.88.14`,
  },
  {
    id: 'indian-kyc-resume',
    label: '2. Indian KYC / HR Resume',
    description:
      'PAN (Individual & Company), valid Verhoeff Aadhaar, invalid 12-digit IDs, Indian phones',
    format: 'txt',
    filename: 'candidate-kyc-profile.txt',
    content: `CANDIDATE KYC & ONBOARDING DOSSIER
Full Name: Ananya Deshmukh
Primary Email: ananya.deshmukh@cloudsecure.co.in
Mobile: +91 98765 43210 | Alternate: 9123456789
Permanent Account Number (Individual): ABCDE1234F
Previous Employer Tax PAN (Company): AABCU9603R
UIDAI Aadhaar Number: 4928 3710 5620
Internal Application Ref (non-Aadhaar, starts with 0): 0123 4567 8901
Legacy HR Batch Code (fails Verhoeff): 5555-1234-9999
Workstation VPN IP: 172.16.254.1
Emergency Contact (US): +1 (415) 555-0192`,
  },
  {
    id: 'support-clinical-note',
    label: '3. Support Ticket / Clinical Note',
    description:
      'Repeated emails, phones, and cards across turns to prove USER_01 / CARD_01 consistency',
    format: 'txt',
    filename: 'incident-ticket-thread.txt',
    content: `--- TICKET #INC-90821 (Escalated) ---
Reporter: rohan.mehta@medibridge.org (Phone: +91-9820145678)
Secondary Reviewer: dr.kavita.nair@medibridge.org

[10:02] rohan.mehta@medibridge.org wrote:
Patient telemetry uploaded from clinic gateway 192.168.10.55.
Billing hold reported on card 4532-0155-7812-3454 and PAN BNZPM2501F.
Please call back on 9820145678 or +91 98201 45678.

[10:19] dr.kavita.nair@medibridge.org replied:
Confirmed KYC against Aadhaar 7382-9104-5610 and PAN BNZPM2501F.
Refund re-issued to card 4532015578123454. Receipt emailed to rohan.mehta@medibridge.org.`,
  },
  {
    id: 'customer-data-csv',
    label: '4. Customer Data (.csv)',
    description:
      'RFC-4180 CSV with quoted fields, Aadhaar, PAN, Luhn cards, non-Luhn order IDs, repeated emails',
    format: 'csv',
    filename: 'customers-export.csv',
    content: `customer_id,full_name,email,phone,pan,aadhaar,payment_card,order_ref,last_login_ip,notes
CUST-101,"Sharma, Aarav",aarav.sharma@indipay.in,+91 98765 43210,ABCDE1234F,4928 3710 5620,4532-0155-7812-3454,9988776655443321,192.168.1.44,"Verified KYC, ""Priority"" tier"
CUST-102,"Patel, Diya",diya.patel@indipay.in,9820145678,BNZPM2501F,7382-9104-5610,5425 2334 3010 9903,8472910485729104,10.0.4.212,"Address: 42 MG Road, Bengaluru"
CUST-103,"Sharma, Aarav",aarav.sharma@indipay.in,+91-9876543210,ABCDE1234F,0123 4567 8901,4532015578123454,1122334455667789,2001:db8::1,"Duplicate ticket; invalid Aadhaar 0123... ignored"`,
  },
  {
    id: 'security-incident-secrets',
    label: '5. Security Incident & .env',
    description:
      'API keys, JWT Bearer token, DB connection URI with password, AWS key, IPs, and emails',
    format: 'txt',
    filename: 'incident-env-dump.log.txt',
    content: `[2026-11-27T14:05:11Z] ERROR deploy.worker: Crash dump from host 10.42.19.88 (on-call: secops@acme-cloud.io)
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQ0MSIsInJvbGUiOiJhZG1pbiJ9.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
DATABASE_URL=postgres://app_admin:MockPass99!@db.internal:5432/prod_ledger
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
STRIPE_TEST_KEY=sk_test_51MockDemoKeyForAirlockTest987654
[2026-11-27T14:05:12Z] WARN  billing.hook: Retry card 4532-0155-7812-3454 (trace ID 9988-7766-5544-3321)`,
  },
];
