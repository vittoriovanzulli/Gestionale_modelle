import { useState } from 'react';
import {
  X, Copy, Check, ExternalLink, Sparkles, ChevronLeft, ThumbsUp, HelpCircle, ThumbsDown,
} from 'lucide-react';
import type { AgencySettings, Model, Package as Pkg, PackageVote, Verdict } from '../lib/types';

interface CreateModalProps {
  models: Model[];
  selectedIds: string[];
  onClose: () => void;
  onCreate: (title: string, note: string) => void;
}

export function CreatePackageModal({ models, selectedIds, onClose, onCreate }: CreateModalProps) {
  const [title, setTitle] = useState(`Casting ${new Date().toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}`);
  const [note, setNote] = useState('');

  const selected = models.filter((m) => selectedIds.includes(m.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 h-14 border-b border-[#E5E5E5]">
          <h3 className="text-[14px] font-semibold text-[#111111]">Nuovo Smart Package</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
            <X className="w-4 h-4 text-[#6B6B6B]" />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="text-[12px] font-medium text-[#111111] block mb-1.5">Titolo</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5]"
            />
          </div>
          <div>
            <label className="text-[12px] font-medium text-[#111111] block mb-1.5">Nota per il cliente (opzionale)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Es. Opzioni condivise con Dior, disponibilità immediate in Milano…"
              className="w-full px-3 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5] resize-none"
            />
          </div>
          <div>
            <p className="text-[12px] font-medium text-[#111111] mb-2">Modelle incluse ({selected.length})</p>
            <div className="flex flex-wrap gap-2">
              {selected.map((m) => (
                <span key={m.id} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#F8F8F7] border border-[#E5E5E5] text-[11px] text-[#111111]">
                  <img src={m.cover} alt="" className="w-4 h-4 rounded-full object-cover" />
                  {m.name}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-[#E5E5E5] flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-[13px] text-[#6B6B6B] hover:text-[#111111] transition-colors">
            Annulla
          </button>
          <button
            onClick={() => onCreate(title, note)}
            disabled={!selected.length}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-[13px] font-semibold rounded-lg hover:bg-[#2A2A2A] disabled:opacity-40 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> Genera link
          </button>
        </div>
      </div>
    </div>
  );
}

interface ListProps {
  packages: Pkg[];
  models: Model[];
  votes: Record<string, PackageVote[]>;
  onOpenCasting: (pkg: Pkg) => void;
  onCopyLink: (pkg: Pkg) => void;
  copiedId: string | null;
}

export function PackageList({ packages, models, votes, onOpenCasting, onCopyLink, copiedId }: ListProps) {
  if (!packages.length) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-6">
        <div className="w-12 h-12 rounded-xl bg-[#F8F8F7] flex items-center justify-center mb-4">
          <Sparkles className="w-5 h-5 text-[#8A8A8A]" />
        </div>
        <h2 className="text-[15px] font-semibold text-[#111111]">Nessuno Smart Package</h2>
        <p className="text-[13px] text-[#8A8A8A] mt-1 max-w-xs">
          Seleziona una o più modelle nel Models Browser e premi “Crea Smart Package” per generare una presentazione cliente.
        </p>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 max-w-5xl mx-auto">
      <h1 className="text-xl font-semibold text-[#111111] tracking-tight">Smart Packages</h1>
      <p className="text-[13px] text-[#8A8A8A] mt-1">Presentazioni cliente pronte da condividere con i casting director.</p>
      <div className="mt-6 grid gap-3">
        {packages.map((p) => {
          const included = models.filter((m) => p.modelIds.includes(m.id));
          const pkgVotes = votes[p.id] ?? [];
          const shortlist = pkgVotes.filter((v) => v.verdict === 'shortlist').length;
          return (
            <div key={p.id} className="flex items-center gap-4 p-4 rounded-xl border border-[#E5E5E5] bg-white hover:shadow-sm transition-shadow">
              <div className="flex -space-x-3 shrink-0">
                {included.slice(0, 4).map((m) => (
                  <img key={m.id} src={m.cover} alt={m.name} className="w-11 h-11 rounded-lg object-cover border-2 border-white" />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#111111] truncate">{p.title}</p>
                <p className="text-[12px] text-[#8A8A8A]">
                  {included.length} modelle · {shortlist} shortlist{pkgVotes.length ? '' : ' · nessun voto ancora'}
                </p>
              </div>
              <button
                onClick={() => onCopyLink(p)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[12px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
              >
                {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === p.id ? 'Copiato' : 'Copia link'}
              </button>
              <button
                onClick={() => onOpenCasting(p)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111111] text-white text-[12px] font-semibold hover:bg-[#2A2A2A] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Vedi come Cliente
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface CastingProps {
  pkg: Pkg;
  models: Model[];
  settings: AgencySettings;
  votes: PackageVote[];
  onVote: (modelId: string, verdict: Verdict, note: string) => void;
  onBack: () => void;
}

const VERDICT_STYLE: Record<Verdict | 'none', string> = {
  shortlist: 'bg-emerald-500',
  maybe: 'bg-amber-500',
  reject: 'bg-red-400',
  none: '',
};

export function CastingView({ pkg, models, settings, votes, onVote, onBack }: CastingProps) {
  const [openModel, setOpenModel] = useState<Model | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const included = models.filter((m) => pkg.modelIds.includes(m.id));
  const voteFor = (id: string) => votes.find((v) => v.modelId === id);

  return (
    <div className="min-h-screen bg-[#F8F8F7]">
      <header className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center text-white text-[10px] font-bold tracking-wider">
              {settings.logoText.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-[13px] font-semibold text-[#111111] tracking-tight">{settings.name}</p>
              <p className="text-[11px] text-[#8A8A8A]">{settings.city}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F8F8F7] border border-[#E5E5E5] text-[11px] font-medium text-[#6B6B6B]">
            Casting View
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <button onClick={onBack} className="flex items-center gap-1.5 text-[12.5px] text-[#8A8A8A] hover:text-[#111111] transition-colors mb-6">
          <ChevronLeft className="w-4 h-4" /> Torna al gestionale
        </button>
        <h1 className="text-2xl font-semibold text-[#111111] tracking-tight">{pkg.title}</h1>
        {pkg.clientNote && <p className="text-[13.5px] text-[#6B6B6B] mt-2 leading-relaxed max-w-xl">{pkg.clientNote}</p>}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {included.map((m) => {
            const v = voteFor(m.id);
            return (
              <div key={m.id} className="rounded-xl bg-white border border-[#E5E5E5] overflow-hidden hover:shadow-md transition-shadow">
                <button onClick={() => { setOpenModel(m); setNoteDraft(v?.note ?? ''); }} className="block w-full text-left">
                  <div className="aspect-[3/4] bg-[#F8F8F7] overflow-hidden">
                    <img src={m.cover} alt={m.name} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3.5">
                    <p className="text-[13.5px] font-semibold text-[#111111]">{m.name}</p>
                    <p className="text-[11.5px] text-[#8A8A8A]">{m.heightCm} cm · {m.bust}–{m.waist}–{m.hips} · {m.eyes}</p>
                  </div>
                </button>
                <div className="px-3.5 pb-3.5 flex gap-1.5">
                  {([
                    ['shortlist', <ThumbsUp key="a" className="w-3.5 h-3.5" />, 'Shortlist'],
                    ['maybe', <HelpCircle key="b" className="w-3.5 h-3.5" />, 'Forse'],
                    ['reject', <ThumbsDown key="c" className="w-3.5 h-3.5" />, 'Scarta'],
                  ] as [Verdict, React.ReactNode, string][]).map(([verdict, icon, label]) => (
                    <button
                      key={verdict}
                      onClick={() => onVote(m.id, verdict, v?.note ?? '')}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10.5px] font-semibold border transition-colors ${
                        v?.verdict === verdict
                          ? verdict === 'shortlist'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : verdict === 'maybe'
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'bg-red-400 border-red-400 text-white'
                          : 'border-[#E5E5E5] text-[#6B6B6B] hover:border-[#B0B0B0]'
                      }`}
                    >
                      {icon} {label}
                    </button>
                  ))}
                </div>
                {v && (
                  <div className="flex items-center gap-1.5 px-3.5 pb-3.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${VERDICT_STYLE[v.verdict]}`} />
                    <p className="text-[11px] text-[#8A8A8A] truncate">{v.note || (v.verdict === 'shortlist' ? 'Shortlistata' : v.verdict === 'maybe' ? 'Forse' : 'Scartata')}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {openModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenModel(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="grid grid-cols-[200px_1fr]">
              <img src={openModel.cover} alt={openModel.name} className="w-full h-full object-cover bg-[#F8F8F7]" />
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#111111]">{openModel.name}</h3>
                    <p className="text-[12px] text-[#8A8A8A] mt-0.5">
                      {openModel.heightCm} cm · {openModel.bust}–{openModel.waist}–{openModel.hips}
                    </p>
                    <p className="text-[12px] text-[#8A8A8A]">Scarpa {openModel.shoe} · {openModel.eyes} · {openModel.hair}</p>
                  </div>
                  <button onClick={() => setOpenModel(null)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
                    <X className="w-4 h-4 text-[#6B6B6B]" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {openModel.polaroids.slice(0, 2).map((p, i) => (
                    <img key={i} src={p} alt="" className="aspect-[3/4] rounded-lg object-cover bg-[#F8F8F7]" />
                  ))}
                </div>
                <label className="text-[11.5px] font-medium text-[#111111] block mt-4 mb-1.5">Nota per l’agenzia</label>
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={2}
                  placeholder="Es. Perfetta per il ruolo principale…"
                  className="w-full px-3 py-2 text-[12.5px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5] resize-none"
                />
                <button
                  onClick={() => {
                    const v = voteFor(openModel.id);
                    if (v) onVote(openModel.id, v.verdict, noteDraft);
                    setOpenModel(null);
                  }}
                  className="mt-3 w-full py-2 bg-[#111111] text-white text-[12.5px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
                >
                  Salva nota
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
