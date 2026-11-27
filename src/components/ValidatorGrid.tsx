import { ArrowUpRight, CreditCard, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';

interface ValidatorGridProps {
  onLoadPreset: (preset: SamplePreset) => void;
}

interface EngineCardSpec {
  id: string;
  presetIndex: number;
  badge: string;
  accent: 'cyan' | 'pink' | 'green';
  title: string;
  subtitle: string;
  metric: string;
  sampleToken: string;
  rejectedSample: string;
  icon: typeof CreditCard;
}

const ENGINE_CARDS: EngineCardSpec[] = [
  {
    id: 'luhn-cards',
    presetIndex: 0,
    badge: 'PCI-DSS ENGINE',
    accent: 'pink',
    title: 'Luhn Mod-10 & Cards',
    subtitle:
      'Validates 13–19 digit Visa, Mastercard, and Amex spans mathematically while ignoring synthetic order IDs.',
    metric: '100% Checksum Verified',
    sampleToken: '4532-0155-7812-3454 → VISA',
    rejectedSample: 'Skipped: 9988-7766-5544-3321 (fails Luhn)',
    icon: CreditCard,
  },
  {
    id: 'verhoeff-kyc',
    presetIndex: 1,
    badge: 'INDIA DPDP ENGINE',
    accent: 'green',
    title: 'Verhoeff Aadhaar & PAN',
    subtitle:
      'Runs UIDAI dihedral D5 checksum verification on 12-digit IDs and extracts 4th-character PAN entity classifications.',
    metric: 'D5 + Entity Structure',
    sampleToken: 'ABCDE1234F → PAN (D) · 4928 3710 5620',
    rejectedSample: 'Skipped: 0123 4567 8901 (invalid prefix)',
    icon: ShieldCheck,
  },
  {
    id: 'csv-pseudonym',
    presetIndex: 3,
    badge: 'GDPR ENGINE',
    accent: 'cyan',
    title: 'RFC-4180 CSV & IPv4/v6',
    subtitle:
      'Sanitizes quoted multi-line CSV cells with a shared pseudonym map and validates strict IPv4/IPv6 network spans.',
    metric: 'Shared Token Map',
    sampleToken: 'USER_01 · CARD_01 · IP_01',
    rejectedSample: 'Preserves non-PII columns & quoting',
    icon: FileSpreadsheet,
  },
];

export function ValidatorGrid({ onLoadPreset }: ValidatorGridProps) {
  const handlePick = (presetIndex: number) => {
    const preset = SAMPLE_PRESETS[presetIndex];
    if (!preset) return;
    onLoadPreset(preset);
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="validators" className="scroll-mt-24 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
            02 // DETERMINISTIC SUBSYSTEMS
          </span>
          <h2 className="font-display mt-2 text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Zero-ML Validation Modules
          </h2>
        </div>
        <p className="max-w-md text-sm font-light text-[var(--text-muted)]">
          Pure algorithmic pattern &amp; checksum verification executed in volatile browser memory. Load any subsystem sample directly into the workbench.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {ENGINE_CARDS.map((card) => {
          const Icon = card.icon;
          const accentStyles =
            card.accent === 'pink'
              ? {
                  badge: 'border-[#ff00c1]/35 bg-[#ff00c1]/10 text-[#ff00c1]',
                  iconWrap: 'border-[#ff00c1]/35 bg-[#ff00c1]/10 text-[#ff00c1]',
                  hoverRing: 'hover:border-[#ff00c1]/45 hover:shadow-[0_0_26px_rgba(255,0,193,0.16)]',
                }
              : card.accent === 'green'
                ? {
                    badge: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400',
                    iconWrap: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400',
                    hoverRing: 'hover:border-emerald-400/45 hover:shadow-[0_0_26px_rgba(0,255,156,0.14)]',
                  }
                : {
                    badge: 'border-[#00f3ff]/35 bg-[#00f3ff]/10 text-[var(--accent-cyan)]',
                    iconWrap: 'border-[#00f3ff]/35 bg-[#00f3ff]/10 text-[var(--accent-cyan)]',
                    hoverRing: 'hover:border-[#00f3ff]/45 hover:shadow-[0_0_26px_rgba(0,243,255,0.18)]',
                  };

          return (
            <article
              key={card.id}
              className={`glass-card glass-card-40 flex flex-col justify-between p-6 sm:p-7 ${accentStyles.hoverRing}`}
            >
              <div>
                {/* Inner Dark / Blueprint Stage */}
                <div className="mb-6 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${accentStyles.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest ${accentStyles.badge}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3 font-mono text-[11px]">
                    <div className="truncate text-[var(--text-primary)]">
                      {card.sampleToken}
                    </div>
                    <div className="truncate text-emerald-400">
                      {card.rejectedSample}
                    </div>
                  </div>
                </div>

                <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {card.metric}
                </div>
                <h3 className="font-display text-2xl font-black tracking-tight text-[var(--text-primary)]">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm font-light leading-relaxed text-[var(--text-muted)]">
                  {card.subtitle}
                </p>
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => handlePick(card.presetIndex)}
                  className="pill-btn inline-flex w-full items-center justify-between border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-5 py-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[#00f3ff]/60 hover:text-[var(--accent-cyan)]"
                >
                  <span>Load Subsystem Sample</span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--accent-cyan)]" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
