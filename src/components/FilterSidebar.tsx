import { useState } from 'react';
import { SlidersHorizontal, Bookmark, RotateCcw, Save, Plus, Zap, ZapOff, CalendarClock, X } from 'lucide-react';
import {
  DEFAULT_FILTERS, DIVISIONS, STATUSES, ALL_TAGS, EYE_COLORS, HAIR_COLORS, HAIR_LENGTHS,
  TRAIT_LABELS, STATUS_LABELS, CUPS, CURRENT_USER,
  type FilterState, type Division, type Status, type TraitKey, type TraitFilter,
  type SavedSearch, type ModelSet, type Model,
} from '../lib/types';

interface SmartList {
  id: 'today' | 'intown' | 'mine';
  name: string;
  description: string;
}

const SMART_LISTS: SmartList[] = [
  { id: 'today', name: 'Models Working Today', description: 'Job confermati per oggi' },
  { id: 'intown', name: 'In Town', description: 'Fisicamente in città' },
  { id: 'mine', name: 'My Models', description: `Roster di ${CURRENT_USER}` },
];

interface Props {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  resultCount: number;
  savedSearches: SavedSearch[];
  onSaveSearch: (name: string) => void;
  sets: ModelSet[];
  activeSetId: string | null;
  onOpenSet: (id: string) => void;
  onAddSet: () => void;
  onOpenSmartList: (id: SmartList['id']) => void;
  onClose: () => void;
  open: boolean;
  workingTodayIds: string[];
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2">{title}</p>
      {children}
    </div>
  );
}

function Chip({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-2 py-1 rounded-full text-[10.5px] font-medium border transition-colors ${
        active ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
      }`}
    >
      {children}
    </button>
  );
}

function RangeSlider({
  label, min, max, absMin, absMax, unit, onMin, onMax,
}: {
  label: string; min: number; max: number; absMin: number; absMax: number; unit: string;
  onMin: (v: number) => void; onMax: (v: number) => void;
}) {
  const lo = ((min - absMin) / (absMax - absMin)) * 100;
  const hi = ((max - absMin) / (absMax - absMin)) * 100;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11.5px] font-medium text-[#111111]">{label}</span>
        <span className="text-[10.5px] text-[#8A8A8A]">{min}–{max} {unit}</span>
      </div>
      <div className="relative h-5">
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-1 rounded-full bg-[#E5E5E5]" />
        <div className="absolute top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#111111]" style={{ left: `${lo}%`, right: `${100 - hi}%` }} />
        <input
          type="range" min={absMin} max={absMax} value={min}
          onChange={(e) => onMin(Math.min(Number(e.target.value), max - 1))}
          className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#111111] [&::-webkit-slider-thumb]:cursor-pointer"
          aria-label={`${label} minimo`}
        />
        <input
          type="range" min={absMin} max={absMax} value={max}
          onChange={(e) => onMax(Math.max(Number(e.target.value), min + 1))}
          className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#111111] [&::-webkit-slider-thumb]:cursor-pointer"
          aria-label={`${label} massimo`}
        />
      </div>
    </div>
  );
}

function TraitToggle({ label, value, onChange }: { label: string; value: TraitFilter; onChange: (v: TraitFilter) => void }) {
  const options: TraitFilter[] = ['any', 'yes', 'no'];
  const labels: Record<TraitFilter, string> = { any: '—', yes: 'Sì', no: 'No' };
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11.5px] text-[#111111]">{label}</span>
      <div className="flex rounded-md border border-[#E5E5E5] overflow-hidden">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            className={`px-2 py-0.5 text-[10px] font-semibold transition-colors ${
              value === o ? 'bg-[#111111] text-white' : 'text-[#8A8A8A] hover:bg-[#F8F8F7]'
            }`}
          >
            {labels[o]}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FilterSidebar({
  filters, onChange, resultCount, savedSearches, onSaveSearch, sets, activeSetId,
  onOpenSet, onAddSet, onOpenSmartList, onClose, open, workingTodayIds,
}: Props) {
  const [tab, setTab] = useState<'filters' | 'saved'>('filters');
  const [saveOpen, setSaveOpen] = useState(false);
  const [searchName, setSearchName] = useState('');

  const toggle = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const activeCount = filters.divisions.length + filters.statuses.length + filters.eyes.length +
    filters.hair.length + filters.hairLengths.length + filters.tags.length +
    (filters.mineOnly ? 1 : 0) + (filters.inTownOnly ? 1 : 0) +
    Object.values(filters.traits).filter((v) => v !== 'any').length +
    (filters.heightMin !== DEFAULT_FILTERS.heightMin || filters.heightMax !== DEFAULT_FILTERS.heightMax ? 1 : 0) +
    (filters.weightMin !== DEFAULT_FILTERS.weightMin || filters.weightMax !== DEFAULT_FILTERS.weightMax ? 1 : 0) +
    (filters.sizeMin !== DEFAULT_FILTERS.sizeMin || filters.sizeMax !== DEFAULT_FILTERS.sizeMax ? 1 : 0) +
    (filters.cupMin !== DEFAULT_FILTERS.cupMin || filters.cupMax !== DEFAULT_FILTERS.cupMax ? 1 : 0) +
    (filters.shoeMin !== DEFAULT_FILTERS.shoeMin || filters.shoeMax !== DEFAULT_FILTERS.shoeMax ? 1 : 0);

  return (
    <aside className={`shrink-0 transition-all duration-300 overflow-hidden border-r border-[#E5E5E5] bg-white ${open ? 'w-[280px]' : 'w-0'}`}>
      <div className="w-[280px] h-full flex flex-col">
        <div className="flex items-center gap-2 px-4 h-14 border-b border-[#E5E5E5]">
          <div className="flex rounded-lg bg-[#F8F8F7] p-0.5 flex-1">
            {([['filters', 'FILTERS', <SlidersHorizontal key="f" className="w-3.5 h-3.5" />], ['saved', 'SAVED', <Bookmark key="b" className="w-3.5 h-3.5" />]] as [typeof tab, string, React.ReactNode][]).map(([id, label, icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10.5px] font-bold tracking-wide transition-colors ${
                  tab === id ? 'bg-white text-[#111111] shadow-sm' : 'text-[#8A8A8A] hover:text-[#111111]'
                }`}
              >
                {icon} {label}
                {id === 'filters' && activeCount > 0 && (
                  <span className={`px-1 rounded-full text-[8.5px] ${tab === id ? 'bg-[#111111] text-white' : 'bg-[#111111] text-white'}`}>{activeCount}</span>
                )}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Nascondi pannello">
            <X className="w-4 h-4 text-[#8A8A8A]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {tab === 'filters' ? (
            <>
              <div className="space-y-1.5">
                {([
                  ['mineOnly', <span key="m" className="flex items-center gap-1.5"><ZapOff className="w-3.5 h-3.5" /> Mine Only</span>],
                  ['inTownOnly', <span key="i" className="flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5" /> In Town Only</span>],
                ] as [keyof FilterState, React.ReactNode][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => onChange({ ...filters, [key]: !filters[key] })}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-[12px] font-medium transition-colors ${
                      filters[key] ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
                    }`}
                  >
                    {label}
                    <span className={`w-7 h-4 rounded-full relative transition-colors ${filters[key] ? 'bg-white/30' : 'bg-[#E5E5E5]'}`}>
                      <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${filters[key] ? 'left-3.5' : 'left-0.5'}`} />
                    </span>
                  </button>
                ))}
              </div>

              <Section title="Divisione">
                <div className="flex flex-wrap gap-1">
                  {DIVISIONS.map((d) => (
                    <Chip key={d} active={filters.divisions.includes(d)} onClick={() => onChange({ ...filters, divisions: toggle<Division>(filters.divisions, d) })}>{d}</Chip>
                  ))}
                </div>
              </Section>

              <Section title="Disponibilità">
                <div className="flex flex-wrap gap-1">
                  {STATUSES.map((s) => (
                    <Chip key={s} active={filters.statuses.includes(s)} onClick={() => onChange({ ...filters, statuses: toggle<Status>(filters.statuses, s) })}>{STATUS_LABELS[s]}</Chip>
                  ))}
                </div>
              </Section>

              <Section title="Tag">
                <div className="flex flex-wrap gap-1">
                  {ALL_TAGS.map((t) => (
                    <Chip key={t} active={filters.tags.includes(t)} onClick={() => onChange({ ...filters, tags: toggle(filters.tags, t) })}>{t}</Chip>
                  ))}
                </div>
              </Section>

              <Section title="Range Misure">
                <div className="space-y-3">
                  <RangeSlider label="Altezza" unit="cm" absMin={165} absMax={195} min={filters.heightMin} max={filters.heightMax}
                    onMin={(v) => onChange({ ...filters, heightMin: v })} onMax={(v) => onChange({ ...filters, heightMax: v })} />
                  <RangeSlider label="Peso" unit="kg" absMin={45} absMax={90} min={filters.weightMin} max={filters.weightMax}
                    onMin={(v) => onChange({ ...filters, weightMin: v })} onMax={(v) => onChange({ ...filters, weightMax: v })} />
                  <RangeSlider label="Taglia" unit="EU" absMin={34} absMax={48} min={filters.sizeMin} max={filters.sizeMax}
                    onMin={(v) => onChange({ ...filters, sizeMin: v })} onMax={(v) => onChange({ ...filters, sizeMax: v })} />
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11.5px] font-medium text-[#111111]">Coppa</span>
                      <span className="text-[10.5px] text-[#8A8A8A]">{CUPS[filters.cupMin]}–{CUPS[filters.cupMax]}</span>
                    </div>
                    <div className="flex gap-1">
                      {CUPS.map((c, i) => (
                        <button
                          key={c}
                          onClick={() => onChange({ ...filters, cupMin: Math.min(filters.cupMin, i) === filters.cupMin && i >= filters.cupMin && i <= filters.cupMax ? filters.cupMin : i, cupMax: i })}
                          className={`flex-1 py-1 rounded-md text-[10.5px] font-semibold border transition-colors ${
                            i >= filters.cupMin && i <= filters.cupMax ? 'bg-[#111111] text-white border-[#111111]' : 'border-[#E5E5E5] text-[#8A8A8A] hover:border-[#B0B0B0]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <RangeSlider label="Scarpe" unit="EU" absMin={36} absMax={46} min={filters.shoeMin} max={filters.shoeMax}
                    onMin={(v) => onChange({ ...filters, shoeMin: v })} onMax={(v) => onChange({ ...filters, shoeMax: v })} />
                </div>
              </Section>

              <Section title="Capelli">
                <div className="flex flex-wrap gap-1 mb-2">
                  {HAIR_COLORS.map((c) => (
                    <Chip key={c} active={filters.hair.includes(c)} onClick={() => onChange({ ...filters, hair: toggle(filters.hair, c) })}>{c}</Chip>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {HAIR_LENGTHS.map((l) => (
                    <Chip key={l} active={filters.hairLengths.includes(l)} onClick={() => onChange({ ...filters, hairLengths: toggle(filters.hairLengths, l) })}>{l}</Chip>
                  ))}
                </div>
              </Section>

              <Section title="Occhi">
                <div className="flex flex-wrap gap-1">
                  {EYE_COLORS.map((c) => (
                    <Chip key={c} active={filters.eyes.includes(c)} onClick={() => onChange({ ...filters, eyes: toggle(filters.eyes, c) })}>{c}</Chip>
                  ))}
                </div>
              </Section>

              <Section title="Caratteristiche">
                <div className="space-y-2">
                  {(Object.keys(TRAIT_LABELS) as TraitKey[]).map((k) => (
                    <TraitToggle
                      key={k}
                      label={TRAIT_LABELS[k]}
                      value={filters.traits[k]}
                      onChange={(v) => onChange({ ...filters, traits: { ...filters.traits, [k]: v } })}
                    />
                  ))}
                </div>
              </Section>
            </>
          ) : (
            <>
              <Section title="Smart Lists">
                <div className="space-y-1.5">
                  {SMART_LISTS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onOpenSmartList(s.id)}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-[#E5E5E5] hover:border-[#B0B0B0] transition-colors text-left"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-semibold text-[#111111]">{s.name}</p>
                        <p className="text-[10.5px] text-[#8A8A8A]">{s.description}</p>
                      </div>
                      {s.id === 'today' && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#F8F8F7] text-[9.5px] font-bold text-[#6B6B6B]">{workingTodayIds.length}</span>
                      )}
                    </button>
                  ))}
                </div>
              </Section>

              <Section title={`Ricerche salvate (${savedSearches.length})`}>
                {savedSearches.length === 0 ? (
                  <p className="text-[11.5px] text-[#B0B0B0]">Imposta dei filtri e premi “Salva ricerca” per riutilizzarli con un clic.</p>
                ) : (
                  <div className="space-y-1">
                    {savedSearches.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => { onChange({ ...DEFAULT_FILTERS, ...s.filters, query: '' }); }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F8F8F7] transition-colors text-left"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-[#8A8A8A] shrink-0" />
                        <span className="text-[12px] text-[#111111] truncate">{s.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => setSaveOpen(true)}
                  className="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[11.5px] font-semibold text-[#111111] hover:bg-[#F8F8F7] transition-colors"
                >
                  <Save className="w-3.5 h-3.5" /> Salva ricerca
                </button>
              </Section>

              <Section title={`Sets manuali (${sets.length})`}>
                <div className="space-y-1">
                  {sets.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onOpenSet(s.id)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-left ${
                        activeSetId === s.id ? 'bg-[#111111] text-white' : 'hover:bg-[#F8F8F7] text-[#111111]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 shrink-0 ${activeSetId === s.id ? 'fill-white' : 'text-[#8A8A8A]'}`} />
                      <span className="text-[12px] truncate">{s.name}</span>
                      <span className={`ml-auto text-[10px] ${activeSetId === s.id ? 'text-white/60' : 'text-[#B0B0B0]'}`}>{s.modelIds.length}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={onAddSet}
                  className="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-[#D4D4D4] text-[11.5px] font-semibold text-[#6B6B6B] hover:border-[#111111] hover:text-[#111111] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Set
                </button>
              </Section>
            </>
          )}
        </div>

        <div className="px-4 py-3 border-t border-[#E5E5E5] flex items-center gap-2">
          <button
            onClick={() => onChange({ ...DEFAULT_FILTERS })}
            className="flex items-center gap-1.5 text-[11.5px] text-[#8A8A8A] hover:text-[#111111] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Azzera
          </button>
          <span className="ml-auto text-[11.5px] font-semibold text-[#111111]">{resultCount} profili</span>
        </div>
      </div>

      {saveOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSaveOpen(false)} />
          <div className="relative w-full max-w-xs bg-white rounded-2xl shadow-2xl p-5">
            <h3 className="text-[14px] font-semibold text-[#111111] mb-3">Salva ricerca</h3>
            <input
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              autoFocus
              placeholder='Es. "172 Blue Eyes"'
              onKeyDown={(e) => { if (e.key === 'Enter' && searchName.trim()) { onSaveSearch(searchName.trim()); setSaveOpen(false); setSearchName(''); } }}
              className="w-full px-3 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5] mb-3"
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setSaveOpen(false)} className="px-3 py-2 text-[12px] text-[#6B6B6B] hover:text-[#111111]">Annulla</button>
              <button
                onClick={() => { if (searchName.trim()) { onSaveSearch(searchName.trim()); setSaveOpen(false); setSearchName(''); } }}
                className="px-4 py-2 bg-[#111111] text-white text-[12.5px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
              >
                Salva
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
