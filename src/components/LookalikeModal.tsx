import { useRef, useState } from 'react';
import { Sparkles, Upload, X, Loader2, Image as ImageIcon, Check } from 'lucide-react';
import { LOOKALIKE_PRESETS, type LookalikePreset } from '../lib/lookalike';
import type { FilterState } from '../lib/types';

interface Props {
  onClose: () => void;
  onApply: (preset: LookalikePreset, constraints: { minHeight: boolean; availableTomorrow: boolean }) => void;
}

export default function LookalikeModal({ onClose, onApply }: Props) {
  const [phase, setPhase] = useState<'pick' | 'analyzing' | 'ready'>('pick');
  const [preset, setPreset] = useState<LookalikePreset | null>(null);
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [minHeight, setMinHeight] = useState(false);
  const [availableTomorrow, setAvailableTomorrow] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const pickPreset = (p: LookalikePreset) => {
    setPreset(p);
    setPhase('analyzing');
    setTimeout(() => setPhase('ready'), 1600);
  };

  const onFile = (f: File | undefined) => {
    if (!f || !f.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploaded(reader.result as string);
      setPreset(LOOKALIKE_PRESETS[0]);
      setPhase('analyzing');
      setTimeout(() => setPhase('ready'), 1600);
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 h-14 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#111111]" />
            <h3 className="text-[14px] font-semibold text-[#111111]">AI Lookalike</h3>
            <span className="text-[11px] text-[#B0B0B0]">Cerca per foto / mood</span>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
            <X className="w-4 h-4 text-[#6B6B6B]" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {phase === 'pick' && (
            <>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); onFile(e.dataTransfer.files?.[0]); }}
                onClick={() => fileRef.current?.click()}
                className={`cursor-pointer rounded-xl border-2 border-dashed py-8 flex flex-col items-center text-center transition-colors ${
                  dragOver ? 'border-[#111111] bg-[#F8F8F7]' : 'border-[#E5E5E5] hover:border-[#B0B0B0]'
                }`}
              >
                <Upload className="w-5 h-5 text-[#8A8A8A] mb-2" />
                <p className="text-[12.5px] font-medium text-[#111111]">Trascina qui una foto di riferimento</p>
                <p className="text-[11px] text-[#8A8A8A] mt-0.5">moodboard cliente, foto famosa, scatto di ispirazione</p>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
              </div>

              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2">Oppure scegli un mood precaricato</p>
                <div className="grid grid-cols-3 gap-2">
                  {LOOKALIKE_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => pickPreset(p)}
                      className="group rounded-xl border border-[#E5E5E5] p-3 text-left hover:border-[#111111] transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#F8F8F7] flex items-center justify-center text-[#111111] mb-2">{p.emoji}</span>
                      <p className="text-[11.5px] font-semibold text-[#111111] leading-snug">{p.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {phase === 'analyzing' && (
            <div className="py-10 flex flex-col items-center text-center">
              {uploaded ? (
                <img src={uploaded} alt="" className="w-24 h-32 rounded-xl object-cover mb-4" />
              ) : (
                <span className="w-24 h-32 rounded-xl bg-[#F8F8F7] flex items-center justify-center mb-4">
                  <ImageIcon className="w-6 h-6 text-[#B0B0B0]" />
                </span>
              )}
              <Loader2 className="w-5 h-5 text-[#111111] animate-spin mb-3" />
              <p className="text-[13px] text-[#6B6B6B]">
                Analisi visiva in corso: viso, struttura, mood…
              </p>
              <p className="text-[11px] text-[#B0B0B0] mt-1">{preset?.name}</p>
            </div>
          )}

          {phase === 'ready' && preset && (
            <>
              <div className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-[#F8F8F7]">
                <span className="w-9 h-9 rounded-lg bg-[#111111] text-white flex items-center justify-center">{preset.emoji}</span>
                <div className="flex-1">
                  <p className="text-[12.5px] font-semibold text-[#111111] flex items-center gap-1.5">
                    {preset.name} <Check className="w-3.5 h-3.5 text-emerald-600" />
                  </p>
                  <p className="text-[11px] text-[#8A8A8A]">Riferimento caricato e analizzato</p>
                </div>
              </div>
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2">Vincoli opzionali</p>
                <div className="space-y-1.5">
                  {([
                    ['minHeight', 'Altezza min 175 cm'],
                    ['availableTomorrow', 'Solo disponibili domani'],
                  ] as [typeof minHeight | typeof availableTomorrow, string][]).map(([key, label]) => {
                    const val = key === 'minHeight' ? minHeight : availableTomorrow;
                    return (
                      <button
                        key={key}
                        onClick={() => (key === 'minHeight' ? setMinHeight(!minHeight) : setAvailableTomorrow(!availableTomorrow))}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-[12px] font-medium transition-colors ${
                          val ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
                        }`}
                      >
                        {label}
                        <span className={`w-7 h-4 rounded-full relative transition-colors ${val ? 'bg-white/30' : 'bg-[#E5E5E5]'}`}>
                          <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${val ? 'left-3.5' : 'left-0.5'}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E5E5E5] flex justify-end gap-2">
          {phase === 'ready' ? (
            <>
              <button onClick={() => { setPhase('pick'); setPreset(null); setUploaded(null); }} className="px-4 py-2 text-[13px] text-[#6B6B6B] hover:text-[#111111] transition-colors">
                Cambia riferimento
              </button>
              <button
                onClick={() => onApply(preset, { minHeight, availableTomorrow })}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-[13px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" /> Mostra risultati
              </button>
            </>
          ) : phase === 'pick' ? (
            <button onClick={onClose} className="px-4 py-2 text-[13px] text-[#6B6B6B] hover:text-[#111111] transition-colors">Annulla</button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
