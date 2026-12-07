import { ArrowUpRight, CreditCard, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';

interface ValidatorGridProps {
  onLoadPreset: (preset: SamplePreset) => void;
}

interface EngineSpec {
  id: string;
  presetIndex: number;
  badge: string;
  title: string;
  subtitle: string;
  metric: string;
  sampleToken: string;
  rejectedSample: string;
  icon: typeof CreditCard;
}

const ENGINE_ITEMS: EngineSpec[] = [
  {
    id: 'luhn-cards',
    presetIndex: 0,
    badge: 'PCI-DSS ENGINE',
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
    <section id="validators" className="scroll-mt-20 py-2">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="font-jb text-xs uppercase tracking-[0.2em] text-[#6ea0ff]">
            04 // DETERMINISTIC ENGINES
          </span>
          <h2 className="font-sg mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Zero-ML Validation Modules
          </h2>
        </div>
        <p className="max-w-md font-jb text-xs text-[#9aa2b4]">
          Pure algorithmic pattern &amp; checksum verification executed in volatile browser memory.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {ENGINE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.id}
              className="cobalt-panel flex flex-col justify-between p-6 transition-colors hover:border-[#4f86ff]/60"
            >
              <div>
                <div className="mb-5 rounded-lg border border-white/10 bg-[#040711] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#4f86ff]/45 bg-[#2557ff]/15">
                      <Icon className="h-5 w-5 text-[#6ea0ff]" />
                    </div>
                    <span className="rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 font-jb text-[10px] uppercase tracking-widest text-[#d0daf0]">
                      {item.badge}
                    </span>
                  </div>
                  <div className="space-y-1.5 rounded border border-white/10 bg-[#02040a] p-2.5 font-jb text-[11px]">
                    <div className="truncate text-white">{item.sampleToken}</div>
                    <div className="truncate text-emerald-400">
                      {item.rejectedSample}
                    </div>
                  </div>
                </div>

                <div className="mb-1.5 font-jb text-[11px] uppercase tracking-wider text-[#9aa2b4]">
                  {item.metric}
                </div>
                <h3 className="font-sg text-xl font-bold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2 font-jb text-xs leading-relaxed text-[#9aa2b4]">
                  {item.subtitle}
                </p>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => handlePick(item.presetIndex)}
                  className="ui-btn inline-flex w-full items-center justify-between border border-white/15 bg-[#040711] px-4 py-2.5 font-sg text-xs font-medium text-white hover:border-[#4f86ff] hover:bg-[#2557ff]/20"
                >
                  <span>Load Subsystem Sample</span>
                  <ArrowUpRight className="h-4 w-4 text-[#6ea0ff]" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
