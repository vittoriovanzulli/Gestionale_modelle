import { useState } from 'react';
import { Sparkles, ArrowRight, X, Wand2, Loader2 } from 'lucide-react';
import type { FilterState } from '../lib/types';
import { DEFAULT_FILTERS, ALL_TAGS, STATUSES } from '../lib/types';

interface Props {
  onClose: () => void;
  onApply: (filters: Partial<FilterState>, summary: string) => void;
}

interface ParsedCriteria {
  city?: string;
  heightMin?: number;
  heightMax?: number;
  count?: number;
  tags: string[];
  raw: string;
}

const CITY_MAP: Record<string, string> = {
  milano: 'Milano', milan: 'Milano', milão: 'Milano',
  parigi: 'Parigi', paris: 'Parigi', 'new york': 'New York', ny: 'New York',
  tokyo: 'Tokyo', londra: 'Londra', london: 'Londra',
};

const TAG_KEYWORDS: [RegExp, string][] = [
  [/sfilat|runway|passerella/i, 'Runway'],
  [/editorial/i, 'Editorial'],
  [/commercial|commerciale/i, 'Commercial'],
  [/beauty/i, 'Beauty'],
  [/swim|costume|lingerie/i, 'Swimwear'],
];

export function parseMessage(raw: string): ParsedCriteria {
  const criteria: ParsedCriteria = { tags: [], raw };
  for (const [re, tag] of TAG_KEYWORDS) if (re.test(raw)) criteria.tags.push(tag);
  const hMin = raw.match(/(?:min|almeno|>=|da)\s*(\d{3})\s*cm/i) ?? raw.match(/(\d{3})\s*cm/i);
  if (hMin) criteria.heightMin = parseInt(hMin[1], 10);
  const hRange = raw.match(/tra\s*(\d{3})\s*e\s*(\d{3})/i);
  if (hRange) { criteria.heightMin = +hRange[1]; criteria.heightMax = +hRange[2]; }
  const count = raw.match(/(\d+)\s*(ragazz|modell|girl|boy)/i);
  if (count) criteria.count = parseInt(count[1], 10);
  const lower = raw.toLowerCase();
  for (const key of Object.keys(CITY_MAP)) {
    if (lower.includes(key)) { criteria.city = CITY_MAP[key]; break; }
  }
  return criteria;
}

export default function AiCopilotModal({ onClose, onApply }: Props) {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'input' | 'analyzing' | 'result'>('input');
  const [parsed, setParsed] = useState<ParsedCriteria | null>(null);

  const analyze = () => {
    if (!text.trim()) return;
    setPhase('analyzing');
    setTimeout(() => {
      setParsed(parseMessage(text));
      setPhase('result');
    }, 1400);
  };

  const apply = () => {
    if (!parsed) return;
    onApply(
      {
        ...DEFAULT_FILTERS,
        query: '',
        heightMin: parsed.heightMin ?? DEFAULT_FILTERS.heightMin,
        heightMax: parsed.heightMax ?? DEFAULT_FILTERS.heightMax,
        tags: parsed.tags.filter((t): t is typeof ALL_TAGS[number] => ALL_TAGS.includes(t)),
        statuses: ['in-town', 'available'] as typeof STATUSES,
      },
      buildSummary(parsed),
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 h-14 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#111111]" />
            <h3 className="text-[14px] font-semibold text-[#111111]">AI Co-Pilot</h3>
            <span className="text-[11px] text-[#B0B0B0]">Incolla da WhatsApp</span>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
            <X className="w-4 h-4 text-[#6B6B6B]" />
          </button>
        </div>

        <div className="px-6 py-5">
          {phase === 'input' && (
            <>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                autoFocus
                placeholder={'Es. "Ciao, cerco 3 ragazze per sfilata a Milano, min 177cm, look editoriale"'}
                className="w-full px-3.5 py-3 text-[13px] bg-[#F8F8F7] border border-transparent rounded-xl outline-none focus:border-[#E5E5E5] resize-none leading-relaxed"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  'Ciao, cerco 3 ragazze per sfilata a Milano, min 177cm, look editoriale',
                  'Serve un ragazzo commercial per shooting a Milano, max 190cm',
                  'Cerchiamo 2 bionde beauty per campagna, min 175cm',
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setText(s)}
                    className="px-2.5 py-1 rounded-full border border-[#E5E5E5] text-[11px] text-[#6B6B6B] hover:border-[#B0B0B0] transition-colors text-left"
                  >
                    {s.length > 44 ? s.slice(0, 44) + '…' : s}
                  </button>
                ))}
              </div>
            </>
          )}

          {phase === 'analyzing' && (
            <div className="py-10 flex flex-col items-center text-center">
              <Loader2 className="w-6 h-6 text-[#111111] animate-spin" />
              <p className="text-[13px] text-[#6B6B6B] mt-4">L’AI sta analizzando il messaggio…</p>
            </div>
          )}

          {phase === 'result' && parsed && (
            <div>
              <p className="text-[12px] text-[#8A8A8A] italic bg-[#F8F8F7] rounded-lg px-3.5 py-2.5 leading-relaxed">
                “{parsed.raw}”
              </p>
              <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-[#111111]">
                <Wand2 className="w-3.5 h-3.5" /> Criteri estratti
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {parsed.city && (
                  <span className="px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[12px] font-medium">
                    Città: {parsed.city}
                  </span>
                )}
                {parsed.heightMin && (
                  <span className="px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[12px] font-medium">
                    Altezza: ≥{parsed.heightMin} cm
                  </span>
                )}
                {parsed.heightMax && (
                  <span className="px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[12px] font-medium">
                    Altezza: ≤{parsed.heightMax} cm
                  </span>
                )}
                {parsed.count && (
                  <span className="px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[12px] font-medium">
                    N. modelle: {parsed.count}
                  </span>
                )}
                {parsed.tags.map((t) => (
                  <span key={t} className="px-3 py-1.5 rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] text-[#111111] text-[12px] font-medium">
                    Tag: {t}
                  </span>
                ))}
                {!parsed.city && !parsed.heightMin && !parsed.heightMax && !parsed.count && !parsed.tags.length && (
                  <span className="text-[12.5px] text-[#8A8A8A]">
                    Nessun criterio specifico rilevato: verrà mostrato l’intero roster con disponibilità immediata.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E5E5E5] flex justify-end gap-2">
          {phase === 'result' && (
            <button onClick={() => setPhase('input')} className="px-4 py-2 text-[13px] text-[#6B6B6B] hover:text-[#111111] transition-colors">
              Modifica messaggio
            </button>
          )}
          {phase === 'input' ? (
            <button
              onClick={analyze}
              disabled={!text.trim()}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-[13px] font-semibold rounded-lg hover:bg-[#2A2A2A] disabled:opacity-40 transition-colors"
            >
              Analizza <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            phase === 'result' && (
              <button
                onClick={apply}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-[13px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" /> Applica filtri
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function buildSummary(p: ParsedCriteria): string {
  const parts: string[] = [];
  if (p.city) parts.push(`Città ${p.city}`);
  if (p.heightMin) parts.push(`≥${p.heightMin} cm`);
  if (p.heightMax) parts.push(`≤${p.heightMax} cm`);
  if (p.tags.length) parts.push(p.tags.join(', '));
  return parts.length ? `AI: ${parts.join(' · ')}` : 'AI: tutti i profili disponibili';
}
