import { FileDown, PlusCircle, Sparkles, X } from 'lucide-react';

interface Props {
  count: number;
  onCreatePackage: () => void;
  onAddOption: () => void;
  onExportPdf: () => void;
  onClear: () => void;
}

export default function SelectionBar({ count, onCreatePackage, onAddOption, onExportPdf, onClear }: Props) {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-2.5 bg-[#111111] text-white rounded-xl shadow-2xl">
      <span className="text-[12px] font-medium text-white/80 mr-1 whitespace-nowrap">
        {count} selezionat{count === 1 ? 'a' : 'e'}
      </span>
      <button
        onClick={onCreatePackage}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#111111] text-[12px] font-semibold hover:bg-[#E5E5E5] transition-colors whitespace-nowrap"
      >
        <Sparkles className="w-3.5 h-3.5" /> Crea Smart Package
      </button>
      <button
        onClick={onAddOption}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-[12px] font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
      >
        <PlusCircle className="w-3.5 h-3.5" /> Aggiungi Opzione
      </button>
      <button
        onClick={onExportPdf}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-[12px] font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
      >
        <FileDown className="w-3.5 h-3.5" /> Esporta Composit PDF
      </button>
      <button onClick={onClear} aria-label="Deseleziona tutte" className="p-1.5 rounded-lg hover:bg-white/10 transition-colors ml-1">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
