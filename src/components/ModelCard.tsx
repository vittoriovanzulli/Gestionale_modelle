import { useState } from 'react';
import { Check, Eye, Scissors, Ruler, Footprints, Bookmark } from 'lucide-react';
import { STATUS_LABELS, type Model } from '../lib/types';

const STATUS_STYLE: Record<Model['status'], string> = {
  'in-town': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'on-option': 'bg-amber-50 text-amber-700 border-amber-200',
  travelling: 'bg-sky-50 text-sky-700 border-sky-200',
  available: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export function StatusBadge({ model }: { model: Model }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_STYLE[model.status]}`}>
      {model.statusNote || STATUS_LABELS[model.status]}
    </span>
  );
}

export interface LookalikeInfo {
  pct: number;
  why: string;
}

interface Props {
  model: Model;
  selected: boolean;
  selectionMode: boolean;
  lookalike?: LookalikeInfo;
  inSomeSet: boolean;
  onToggle: () => void;
  onBookmark: () => void;
  onOpen: () => void;
}

export default function ModelCard({ model, selected, selectionMode, lookalike, inSomeSet, onToggle, onBookmark, onOpen }: Props) {
  const [hover, setHover] = useState(false);
  const showCheckbox = selectionMode || selected;

  return (
    <div
      className="group relative rounded-xl overflow-hidden bg-white border border-[#E5E5E5] hover:shadow-lg transition-shadow duration-200 cursor-pointer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => (showCheckbox ? onToggle() : onOpen())}
    >
      <div className="relative aspect-[3/4] bg-[#F8F8F7] overflow-hidden">
        <img
          src={model.cover}
          alt={model.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {showCheckbox && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
            aria-label={selected ? 'Deseleziona' : 'Seleziona'}
            className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-md flex items-center justify-center border transition-colors ${
              selected
                ? 'bg-[#111111] border-[#111111] text-white'
                : 'bg-white/90 border-[#D4D4D4] text-transparent hover:border-[#111111]'
            }`}
          >
            <Check className="w-3.5 h-3.5" strokeWidth={3} />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onBookmark(); }}
          aria-label={inSomeSet ? 'Rimuovi dai set' : 'Salva in un set'}
          className={`absolute ${showCheckbox ? 'top-10' : 'top-2.5'} left-2.5 w-6 h-6 rounded-md flex items-center justify-center border transition-colors ${
            inSomeSet
              ? 'bg-[#111111] border-[#111111] text-white'
              : 'bg-white/90 border-[#D4D4D4] text-[#6B6B6B] hover:border-[#111111]'
          }`}
        >
          <Bookmark className={`w-3 h-3 ${inSomeSet ? 'fill-current' : ''}`} />
        </button>
        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
          <StatusBadge model={model} />
          {lookalike && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-[#111111] text-white border-[#111111]">
              {lookalike.pct}% Visual Match
            </span>
          )}
        </div>

        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-3 transition-opacity duration-200 ${
            hover ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {lookalike && (
            <p className="text-white/90 text-[10.5px] leading-snug mb-1.5 line-clamp-2">{lookalike.why}</p>
          )}
          <div className="flex items-center gap-2 text-white text-[11px] font-medium">
            <Ruler className="w-3.5 h-3.5" /> {model.heightCm} cm
            <span className="text-white/50">·</span>
            {model.bust}–{model.waist}–{model.hips}
            <span className="text-white/50">·</span>
            <Footprints className="w-3.5 h-3.5" /> {model.shoe}
          </div>
          <div className="flex items-center gap-2 text-white/80 text-[11px] mt-0.5">
            <Eye className="w-3.5 h-3.5" /> {model.eyes}
            <span className="text-white/40">·</span>
            <Scissors className="w-3.5 h-3.5" /> {model.hair}
          </div>
        </div>
      </div>

      <div className="px-3 py-2.5">
        <p className="text-[13px] font-semibold text-[#111111] tracking-tight truncate">{model.name}</p>
        <p className="text-[11px] text-[#8A8A8A] truncate">
          {model.division} · {model.heightCm} cm · {model.city}
        </p>
      </div>
    </div>
  );
}
