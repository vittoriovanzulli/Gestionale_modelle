import { useMemo, useState } from 'react';
import { Plus, MapPin, Building2, Trash2, Info } from 'lucide-react';
import {
  makePhysical, makeLocations, makeAgencies,
  type LocationPeriod, type AgencyRep,
} from '../../lib/modelDetail';
import type { Model } from '../../lib/types';

function conv(cm: number) {
  return { inches: (cm / 2.54).toFixed(1), us: '' };
}

function MeasureRow({ label, cm, unit = 'cm' }: { label: string; cm: number; unit?: string }) {
  const [system, setSystem] = useState<'eu' | 'us'>('eu');
  const val = system === 'eu' ? `${cm} ${unit}` : `${conv(cm).inches} in`;
  return (
    <div className="px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
      <div className="flex items-center justify-between">
        <p className="text-[10.5px] uppercase tracking-wider text-[#8A8A8A] font-medium">{label}</p>
        {unit === 'cm' && (
          <div className="flex rounded border border-[#E5E5E5] overflow-hidden">
            {(['eu', 'us'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSystem(s)}
                className={`px-1.5 py-0.5 text-[8.5px] font-bold uppercase transition-colors ${
                  system === s ? 'bg-[#111111] text-white' : 'text-[#B0B0B0] hover:text-[#111111]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-[13px] font-semibold text-[#111111] mt-0.5">{val}</p>
    </div>
  );
}

const LOC_CHIP = {
  current: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  past: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};
const LOC_LABEL = { current: 'Attuale', upcoming: 'In arrivo', past: 'Passato' };

export default function DetailsTab({ model, onToast }: { model: Model; onToast: (m: string) => void }) {
  const phys = useMemo(() => makePhysical(), []);
  const [locations, setLocations] = useState<LocationPeriod[]>(() => makeLocations(model));
  const agencies = useMemo(() => makeAgencies(model), [model]);
  const [addOpen, setAddOpen] = useState(false);
  const [newCity, setNewCity] = useState('');
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');

  const addPeriod = () => {
    if (!newCity.trim() || !newFrom) return;
    setLocations((prev) => [
      { id: `l${Date.now()}`, city: newCity.trim(), from: newFrom, to: newTo || null, kind: 'upcoming' },
      ...prev,
    ]);
    setAddOpen(false);
    setNewCity(''); setNewFrom(''); setNewTo('');
    onToast('Periodo di location aggiunto');
  };

  const removePeriod = (id: string) => setLocations((prev) => prev.filter((l) => l.id !== id));

  const details: [string, string][] = [
    ['Lunghezza capelli', phys.hairLength],
    ['Denti', phys.teeth],
    ['Pelle', phys.skin],
    ['Piercing', phys.piercings],
    ['Tatuaggi', phys.tattoos],
    ['Cicatrici', phys.scars],
    ['Sport / Skill', phys.sports],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Misure & Caratteristiche</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <MeasureRow label="Altezza" cm={model.heightCm} />
          <MeasureRow label="Busto" cm={model.bust} />
          <MeasureRow label="Vita" cm={model.waist} />
          <MeasureRow label="Fianchi" cm={model.hips} />
          <div className="px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
            <p className="text-[10.5px] uppercase tracking-wider text-[#8A8A8A] font-medium">Scarpa</p>
            <p className="text-[13px] font-semibold text-[#111111] mt-0.5">
              {model.shoe} EU · {parseInt(model.shoe, 10) - 33} US · {parseInt(model.shoe, 10) - 3.5} UK
            </p>
          </div>
          <div className="px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
            <p className="text-[10.5px] uppercase tracking-wider text-[#8A8A8A] font-medium">Occhi / Capelli</p>
            <p className="text-[13px] font-semibold text-[#111111] mt-0.5">{model.eyes} · {model.hair}</p>
          </div>
        </div>
        <div className="mt-2 space-y-1.5">
          {details.map(([label, value]) => (
            <div key={label} className="flex items-start gap-3 px-3.5 py-2.5 rounded-lg border border-[#E5E5E5]">
              <span className="text-[11.5px] text-[#8A8A8A] w-36 shrink-0">{label}</span>
              <span className="text-[12.5px] text-[#111111]">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A]">Location & Viaggi</h3>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E5E5E5] text-[11px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
          >
            <Plus className="w-3 h-3" /> Aggiungi Periodo
          </button>
        </div>
        <div className="relative pl-4 space-y-3 border-l border-[#E5E5E5] ml-2">
          {locations.map((l) => (
            <div key={l.id} className="relative group">
              <span className={`absolute -left-[21px] top-2.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                l.kind === 'current' ? 'bg-emerald-500' : l.kind === 'upcoming' ? 'bg-sky-500' : 'bg-[#D4D4D4]'
              }`} />
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-white">
                <MapPin className="w-3.5 h-3.5 text-[#8A8A8A] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#111111]">{l.city}</p>
                  <p className="text-[11px] text-[#8A8A8A]">
                    {new Date(l.from).toLocaleDateString('it-IT')} → {l.to ? new Date(l.to).toLocaleDateString('it-IT') : 'in corso'}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold border ${LOC_CHIP[l.kind]}`}>{LOC_LABEL[l.kind]}</span>
                {l.kind !== 'current' && (
                  <button onClick={() => removePeriod(l.id)} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Rimuovi periodo">
                    <Trash2 className="w-3 h-3 text-[#B0B0B0] hover:text-red-500" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Agenzie & Rappresentanze</h3>
        <div className="space-y-2">
          {agencies.map((a) => (
            <div key={a.id} className="flex items-center gap-3 px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
              <div className="w-9 h-9 rounded-lg bg-[#F8F8F7] flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-[#6B6B6B]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-semibold text-[#111111]">{a.name}</p>
                <p className="text-[11px] text-[#8A8A8A]">
                  {new Date(a.contractFrom).toLocaleDateString('it-IT')} — {new Date(a.contractTo).toLocaleDateString('it-IT')} · {a.contact}
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold border shrink-0 ${
                a.role === 'mother'
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-[#F8F8F7] text-[#6B6B6B] border-[#E5E5E5]'
              }`}>
                {a.role === 'mother' ? 'Mother Agency' : 'Placement'}
              </span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[#B0B0B0] mt-2 flex items-center gap-1">
          <Info className="w-3 h-3" /> I contratti in scadenza entro 60 giorni generano un alert automatico in cima alla scheda.
        </p>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setAddOpen(false)} />
          <div className="relative w-full max-w-xs bg-white rounded-2xl shadow-2xl p-5">
            <h3 className="text-[14px] font-semibold text-[#111111] mb-4">Nuovo periodo location</h3>
            <input
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="Città (es. Parigi — Placement)"
              className="w-full px-3 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5] mb-2"
            />
            <div className="grid grid-cols-2 gap-2 mb-4">
              <input type="date" value={newFrom} onChange={(e) => setNewFrom(e.target.value)} className="px-2.5 py-2 text-[12px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]" />
              <input type="date" value={newTo} onChange={(e) => setNewTo(e.target.value)} className="px-2.5 py-2 text-[12px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]" />
            </div>
            <button onClick={addPeriod} className="w-full py-2 bg-[#111111] text-white text-[12.5px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors">
              Aggiungi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
