import { Bookmark, Check } from 'lucide-react';
import { STATUS_LABELS, CURRENT_USER, type Model } from '../lib/types';
import type { LookalikeInfo } from './ModelCard';

interface Props {
  models: Model[];
  selectedIds: string[];
  selectionMode: boolean;
  lookalikeFor: (id: string) => LookalikeInfo | undefined;
  onToggle: (id: string) => void;
  onOpen: (m: Model) => void;
}

const STATUS_DOT: Record<Model['status'], string> = {
  'in-town': 'bg-emerald-500',
  'on-option': 'bg-amber-500',
  travelling: 'bg-sky-500',
  available: 'bg-neutral-300',
};

export default function ModelList({ models, selectedIds, selectionMode, lookalikeFor, onToggle, onOpen }: Props) {
  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-[#F8F8F7] text-[10px] uppercase tracking-wider text-[#8A8A8A]">
            {selectionMode && <th className="pl-4 py-2.5 w-8" />}
            <th className="px-3 py-2.5 font-medium">Modella</th>
            <th className="px-3 py-2.5 font-medium">Divisione</th>
            <th className="px-3 py-2.5 font-medium">Stato</th>
            <th className="px-3 py-2.5 font-medium">Misure</th>
            <th className="px-3 py-2.5 font-medium">Booker</th>
            <th className="px-3 py-2.5 font-medium">Mother Agency</th>
            <th className="px-3 py-2.5 font-medium">Edit By</th>
            <th className="px-3 py-2.5 font-medium w-8" />
          </tr>
        </thead>
        <tbody>
          {models.map((m) => {
            const lk = lookalikeFor(m.id);
            return (
              <tr
                key={m.id}
                onClick={() => (selectionMode ? onToggle(m.id) : onOpen(m))}
                className={`border-t border-[#E5E5E5] text-[12px] cursor-pointer transition-colors ${
                  selectedIds.includes(m.id) ? 'bg-[#F8F8F7]' : 'hover:bg-[#FAFAF9]'
                }`}
              >
                {selectionMode && (
                  <td className="pl-4 py-2.5" onClick={(e) => { e.stopPropagation(); onToggle(m.id); }}>
                    <input type="checkbox" checked={selectedIds.includes(m.id)} readOnly className="w-3.5 h-3.5 accent-[#111111]" />
                  </td>
                )}
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <img src={m.cover} alt="" className="w-8 h-11 rounded object-cover" />
                    <div>
                      <p className="font-semibold text-[#111111] flex items-center gap-1.5">
                        {m.name}
                        {lk && <span className="px-1.5 py-0.5 rounded bg-[#111111] text-white text-[9px] font-bold">{lk.pct}%</span>}
                      </p>
                      {lk && <p className="text-[10px] text-[#8A8A8A] max-w-[220px] truncate">{lk.why}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-[#6B6B6B]">{m.division}</td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-[#111111]">
                    <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[m.status]}`} />
                    {m.statusNote || STATUS_LABELS[m.status]}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-[#6B6B6B] whitespace-nowrap">
                  {m.heightCm} · {m.bust}–{m.waist}–{m.hips} · {m.shoe}
                </td>
                <td className="px-3 py-2.5">
                  <span className={m.booker === CURRENT_USER ? 'font-semibold text-[#111111]' : 'text-[#6B6B6B]'}>{m.booker}</span>
                </td>
                <td className="px-3 py-2.5 text-[#6B6B6B]">{m.motherAgency}</td>
                <td className="px-3 py-2.5 text-[#8A8A8A] whitespace-nowrap">
                  {new Date(m.lastUpdated).toLocaleDateString('it-IT')}
                </td>
                <td className="px-3 py-2.5">
                  <Bookmark className={`w-3.5 h-3.5 ${selectedIds.includes(m.id) ? 'fill-[#111111] text-[#111111]' : 'text-[#D4D4D4]'}`} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {models.length === 0 && (
        <p className="text-[12.5px] text-[#8A8A8A] py-8 text-center">Nessun profilo trovato.</p>
      )}
      {selectionMode && (
        <div className="px-4 py-2 border-t border-[#E5E5E5] bg-[#FAFAF9] flex items-center gap-2 text-[11px] text-[#8A8A8A]">
          <Check className="w-3 h-3" /> {selectedIds.length} selezionat{selectedIds.length === 1 ? 'a' : 'e'} — clicca sulle righe per selezionare
        </div>
      )}
    </div>
  );
}
