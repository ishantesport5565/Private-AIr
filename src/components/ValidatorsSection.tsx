import { ArrowUpRight, CreditCard, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { SectionHeader } from './SectionHeader';
import { RevealSection, TiltCard } from './TiltCard';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';

interface ValidatorsSectionProps {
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

export function ValidatorsSection({ onLoadPreset }: ValidatorsSectionProps) {
  const handlePick = (presetIndex: number) => {
    const preset = SAMPLE_PRESETS[presetIndex];
    if (!preset) return;
    onLoadPreset(preset);
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <RevealSection id="validators" className="glass-panel p-6 sm:p-8">
      <SectionHeader
        step="04"
        label="DETERMINISTIC ENGINES"
        title="Zero-ML Validation Modules"
        description="Pure algorithmic pattern and checksum verification executed inside volatile browser memory."
      />

      <div className="grid auto-rows-fr grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {ENGINE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <TiltCard key={item.id} className="p-6">
              <div className="glass-subpanel mb-5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center border border-[#ff2d2d]/60 bg-[#ff2d2d]/15 text-white">
                    <Icon className="h-5 w-5 text-[#ff2d2d]" />
                  </div>
                  <span className="border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#e4e4e7]">
                    {item.badge}
                  </span>
                </div>
                <div className="space-y-1.5 border border-white/10 bg-black/85 p-3 font-mono text-[11px]">
                  <div className="truncate text-white">{item.sampleToken}</div>
                  <div className="truncate text-[#00e5a0]">{item.rejectedSample}</div>
                </div>
              </div>

              <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                {item.metric}
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-white">
                {item.title}
              </h3>
              <p className="mt-2 font-sans text-base leading-relaxed text-[#a1a1aa]">
                {item.subtitle}
              </p>

              <div className="mt-auto pt-6">
                <CyberButton
                  variant="secondary"
                  size="md"
                  onClick={() => handlePick(item.presetIndex)}
                  rightIcon={<ArrowUpRight className="h-4 w-4" />}
                  className="w-full justify-between"
                >
                  Load Subsystem Sample
                </CyberButton>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </RevealSection>
  );
}
