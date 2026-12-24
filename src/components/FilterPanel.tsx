import { useState } from 'react';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import {
  DEFAULT_FILTERS, DIVISIONS, STATUSES, ALL_TAGS, EYE_COLORS,
  STATUS_LABELS, type FilterState, type Division, type Status,
} from '../lib/types';

interface Props {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  resultCount: number;
}

const HAIR_COLORS = ['Castano', 'Biondo', 'Nero', 'Rossi', 'Castano scuro', 'Biondo cenere'];

function RangeFilter({
  label, unit, min, max, absMin, absMax,
  onMin, onMax,
}: {
  label: string; unit: string;
  min: number; max: number; absMin: number; absMax: number;
  onMin: (v: number) => void; onMax: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-medium text-[#111111]">{label}</span>
        <span className="text-[11px] text-[#8A8A8A]">{min}–{max} {unit}</span>
      </div>
      <div className="flex gap-2">
        <input
          type="number" value={min} min={absMin} max={max}
          onChange={(e) => onMin(Number(e.target.value) || absMin)}
          className="w-full px-2 py-1.5 text-[12px] bg-[#F8F8F7] border border-transparent rounded-md outline-none focus:border-[#E5E5E5]"
        />
        <span className="self-center text-[#B0B0B0] text-[11px]">–</span>
        <input
          type="number" value={max} min={min} max={absMax}
          onChange={(e) => onMax(Number(e.target.value) || absMax)}
          className="w-full px-2 py-1.5 text-[12px] bg-[#F8F8F7] border border-transparent rounded-md outline-none focus:border-[#E5E5E5]"
        />
      </div>
    </div>
  );
}

function Chip({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
        active
          ? 'bg-[#111111] text-white border-[#111111]'
          : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
      }`}
    >
      {children}
    </button>
  );
}

export default function FilterPanel({ filters, onChange, resultCount }: Props) {
  const [open, setOpen] = useState(false);

  const toggle = <T,>(arr: T[], v: T): T[] =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  const activeCount =
    filters.divisions.length + filters.statuses.length + filters.eyes.length +
    filters.hair.length + filters.tags.length +
    (filters.heightMin !== DEFAULT_FILTERS.heightMin || filters.heightMax !== DEFAULT_FILTERS.heightMax ? 1 : 0) +
    (filters.bustMin !== DEFAULT_FILTERS.bustMin || filters.bustMax !== DEFAULT_FILTERS.bustMax ? 1 : 0) +
    (filters.waistMin !== DEFAULT_FILTERS.waistMin || filters.waistMax !== DEFAULT_FILTERS.waistMax ? 1 : 0) +
    (filters.hipsMin !== DEFAULT_FILTERS.hipsMin || filters.hipsMax !== DEFAULT_FILTERS.hipsMax ? 1 : 0) +
    (filters.shoeMin !== DEFAULT_FILTERS.shoeMin || filters.shoeMax !== DEFAULT_FILTERS.shoeMax ? 1 : 0);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#111111] bg-white border border-[#E5E5E5] rounded-lg hover:bg-[#F8F8F7] transition-colors"
      >
        <SlidersHorizontal className="w-4 h-4" />
        Filtri
        {activeCount > 0 && (
          <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#111111] text-white text-[10px] font-semibold">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="relative ml-auto w-full max-w-[340px] h-full bg-white border-l border-[#E5E5E5] flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#E5E5E5]">
              <h3 className="text-[14px] font-semibold text-[#111111]">Filtri avanzati</h3>
              <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
                <X className="w-4 h-4 text-[#6B6B6B]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Divisione</p>
                <div className="flex flex-wrap gap-1.5">
                  {DIVISIONS.map((d) => (
                    <Chip key={d} active={filters.divisions.includes(d)}
                      onClick={() => onChange({ ...filters, divisions: toggle<Division>(filters.divisions, d) })}>
                      {d}
                    </Chip>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Disponibilità</p>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((s) => (
                    <Chip key={s} active={filters.statuses.includes(s)}
                      onClick={() => onChange({ ...filters, statuses: toggle<Status>(filters.statuses, s) })}>
                      {STATUS_LABELS[s]}
                    </Chip>
                  ))}
                </div>
              </div>

              <RangeFilter label="Altezza" unit="cm" absMin={165} absMax={195}
                min={filters.heightMin} max={filters.heightMax}
                onMin={(v) => onChange({ ...filters, heightMin: v })}
                onMax={(v) => onChange({ ...filters, heightMax: v })} />
              <RangeFilter label="Busto" unit="cm" absMin={70} absMax={105}
                min={filters.bustMin} max={filters.bustMax}
                onMin={(v) => onChange({ ...filters, bustMin: v })}
                onMax={(v) => onChange({ ...filters, bustMax: v })} />
              <RangeFilter label="Vita" unit="cm" absMin={50} absMax={85}
                min={filters.waistMin} max={filters.waistMax}
                onMin={(v) => onChange({ ...filters, waistMin: v })}
                onMax={(v) => onChange({ ...filters, waistMax: v })} />
              <RangeFilter label="Fianchi" unit="cm" absMin={80} absMax={100}
                min={filters.hipsMin} max={filters.hipsMax}
                onMin={(v) => onChange({ ...filters, hipsMin: v })}
                onMax={(v) => onChange({ ...filters, hipsMax: v })} />
              <RangeFilter label="Scarpa" unit="EU" absMin={36} absMax={46}
                min={filters.shoeMin} max={filters.shoeMax}
                onMin={(v) => onChange({ ...filters, shoeMin: v })}
                onMax={(v) => onChange({ ...filters, shoeMax: v })} />

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Occhi</p>
                <div className="flex flex-wrap gap-1.5">
                  {EYE_COLORS.map((c) => (
                    <Chip key={c} active={filters.eyes.includes(c)}
                      onClick={() => onChange({ ...filters, eyes: toggle(filters.eyes, c) })}>
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Capelli</p>
                <div className="flex flex-wrap gap-1.5">
                  {HAIR_COLORS.map((c) => (
                    <Chip key={c} active={filters.hair.includes(c)}
                      onClick={() => onChange({ ...filters, hair: toggle(filters.hair, c) })}>
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Tag</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_TAGS.map((t) => (
                    <Chip key={t} active={filters.tags.includes(t)}
                      onClick={() => onChange({ ...filters, tags: toggle(filters.tags, t) })}>
                      {t}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-[#E5E5E5] flex items-center gap-3">
              <button
                onClick={() => onChange({ ...DEFAULT_FILTERS, query: filters.query })}
                className="flex items-center gap-1.5 text-[12px] text-[#8A8A8A] hover:text-[#111111] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Azzera
              </button>
              <button
                onClick={() => setOpen(false)}
                className="ml-auto px-4 py-2 bg-[#111111] text-white text-[13px] font-medium rounded-lg hover:bg-[#2A2A2A] transition-colors"
              >
                Mostra {resultCount} risultat{resultCount === 1 ? 'o' : 'i'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
