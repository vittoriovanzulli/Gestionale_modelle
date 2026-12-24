import { useEffect, useState } from 'react';
import { Check, ImageOff, CalendarDays } from 'lucide-react';
import type { AgencySettings } from '../lib/types';

const ACCENTS = ['#111111', '#1D4ED8', '#047857', '#B45309', '#BE123C'];

export function SettingsView({
  settings, onSave,
}: {
  settings: AgencySettings;
  onSave: (s: AgencySettings) => Promise<void>;
}) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(settings), [settings]);

  const save = async () => {
    await onSave(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="px-8 py-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-[#111111] tracking-tight">Settings & Agency Brand</h1>
      <p className="text-[13px] text-[#8A8A8A] mt-1">Personalizza identità e branding della tua agenzia.</p>

      <div className="mt-8 space-y-5">
        <div>
          <label className="text-[12px] font-medium text-[#111111] block mb-1.5">Nome agenzia</label>
          <input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="w-full px-3.5 py-2.5 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]"
          />
        </div>
        <div>
          <label className="text-[12px] font-medium text-[#111111] block mb-1.5">Città</label>
          <input
            value={draft.city}
            onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            className="w-full px-3.5 py-2.5 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]"
          />
        </div>
        <div>
          <label className="text-[12px] font-medium text-[#111111] block mb-1.5">Logo (testo)</label>
          <input
            value={draft.logoText}
            onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
            maxLength={12}
            className="w-full px-3.5 py-2.5 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]"
          />
          <p className="text-[11px] text-[#B0B0B0] mt-1.5 flex items-center gap-1">
            <ImageOff className="w-3 h-3" /> L’upload di immagini logo arriverà in un prossimo aggiornamento.
          </p>
        </div>
        <div>
          <label className="text-[12px] font-medium text-[#111111] block mb-2">Colore accento</label>
          <div className="flex gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c}
                onClick={() => setDraft({ ...draft, accentColor: c })}
                aria-label={c}
                className={`w-8 h-8 rounded-lg border-2 transition-colors ${
                  draft.accentColor === c ? 'border-[#111111]' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              >
                {draft.accentColor === c && <Check className="w-4 h-4 text-white mx-auto" />}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={save}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-[#111111] text-white text-[13px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
          >
            {saved ? <Check className="w-4 h-4" /> : null}
            {saved ? 'Salvato' : 'Salva impostazioni'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BookingView() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6">
      <div className="w-12 h-12 rounded-xl bg-[#F8F8F7] flex items-center justify-center mb-4">
        <CalendarDays className="w-5 h-5 text-[#8A8A8A]" />
      </div>
      <h2 className="text-[15px] font-semibold text-[#111111]">Booking & Calendar</h2>
      <p className="text-[13px] text-[#8A8A8A] mt-1 max-w-xs">
        Modulo in arrivo nel prossimo sprint: pianificazione casting, fitting e giornate di lavoro su calendario condiviso.
      </p>
      <span className="mt-4 px-2.5 py-1 rounded-full bg-[#F8F8F7] border border-[#E5E5E5] text-[11px] font-medium text-[#6B6B6B]">
        Coming soon
      </span>
    </div>
  );
}
