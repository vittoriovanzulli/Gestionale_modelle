import { useMemo, useState } from 'react';
import { Star, Plus, Copy, Check, Lock, Globe, Play, Camera, X } from 'lucide-react';
import { makeMedia, makeBooks, type MediaItem, type Book } from '../../lib/modelDetail';
import type { Model } from '../../lib/types';

interface Props {
  model: Model;
  onToast: (msg: string) => void;
}

export default function MediaTab({ model, onToast }: Props) {
  const media = useMemo(() => makeMedia(model), [model]);
  const [section, setSection] = useState<'portfolio' | 'digitals'>('portfolio');
  const [kind, setKind] = useState<'all' | 'photo' | 'video'>('all');
  const [author, setAuthor] = useState<'all' | string>('all');
  const [ratings, setRatings] = useState<Record<string, number>>(
    Object.fromEntries(media.map((m) => [m.id, m.rating])),
  );
  const [books, setBooks] = useState<Book[]>(makeBooks);
  const [builderBook, setBuilderBook] = useState<Book | null>(null);
  const [copiedBook, setCopiedBook] = useState<string | null>(null);
  const [newBookOpen, setNewBookOpen] = useState(false);
  const [newBookName, setNewBookName] = useState('');
  const [newBookPublic, setNewBookPublic] = useState(true);

  const authors = Array.from(new Set(media.map((m) => m.uploadedBy)));
  const filtered = media
    .filter((m) => m.section === section)
    .filter((m) => (kind === 'all' ? true : m.kind === kind))
    .filter((m) => (author === 'all' ? true : m.uploadedBy === author));

  const setRating = (id: string, r: number) => {
    setRatings((prev) => ({ ...prev, [id]: r }));
    onToast('Rating aggiornato');
  };

  const setProfilePhoto = (m: MediaItem) => onToast(`Foto profilo aggiornata con il media selezionato (${m.kind === 'video' ? 'frame video' : 'foto'})`);

  const createBook = () => {
    if (!newBookName.trim()) return;
    const b: Book = { id: `b${Date.now()}`, name: newBookName.trim(), isPublic: newBookPublic, photoIds: [] };
    setBooks((prev) => [...prev, b]);
    setBuilderBook(b);
    setNewBookOpen(false);
    setNewBookName('');
    onToast(`Book "${b.name}" creato`);
  };

  const toggleInBook = (book: Book, photoId: string) => {
    const updated = {
      ...book,
      photoIds: book.photoIds.includes(photoId)
        ? book.photoIds.filter((x) => x !== photoId)
        : [...book.photoIds, photoId],
    };
    setBooks((prev) => prev.map((b) => (b.id === book.id ? updated : b)));
    setBuilderBook(updated);
  };

  const moveInBook = (book: Book, photoId: string, dir: -1 | 1) => {
    const idx = book.photoIds.indexOf(photoId);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= book.photoIds.length) return;
    const ids = [...book.photoIds];
    [ids[idx], ids[next]] = [ids[next], ids[idx]];
    const updated = { ...book, photoIds: ids };
    setBooks((prev) => prev.map((b) => (b.id === book.id ? updated : b)));
    setBuilderBook(updated);
  };

  const copyBookLink = (b: Book) => {
    navigator.clipboard?.writeText(`${window.location.origin}/book/${b.id}`).catch(() => {});
    setCopiedBook(b.id);
    setTimeout(() => setCopiedBook(null), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-[#E5E5E5] overflow-hidden">
          {(['portfolio', 'digitals'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              className={`px-3 py-1.5 text-[12px] font-medium transition-colors ${
                section === s ? 'bg-[#111111] text-white' : 'text-[#6B6B6B] hover:bg-[#F8F8F7]'
              }`}
            >
              {s === 'portfolio' ? 'Portfolio' : 'Digitals / Polaroid'}
            </button>
          ))}
        </div>
        <div className="flex rounded-lg border border-[#E5E5E5] overflow-hidden">
          {(['all', 'photo', 'video'] as const).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                kind === k ? 'bg-[#F8F8F7] text-[#111111]' : 'text-[#8A8A8A] hover:text-[#111111]'
              }`}
            >
              {k === 'all' ? 'Tutti' : k === 'photo' ? 'Foto' : 'Video'}
            </button>
          ))}
        </div>
        <select
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="px-2.5 py-1.5 text-[11.5px] bg-white border border-[#E5E5E5] rounded-lg outline-none text-[#111111]"
        >
          <option value="all">Tutti gli autori</option>
          {authors.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {section === 'digitals' && (
        <p className="text-[11.5px] text-[#6B6B6B] flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5" /> Scattate il 19/12/2026 — Polaroids Verified Quality
        </p>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {filtered.map((m) => (
          <div key={m.id} className="group relative rounded-lg overflow-hidden border border-[#E5E5E5] bg-[#F8F8F7]">
            {m.kind === 'video' ? (
              <div className="relative aspect-[3/4]">
                <video src={m.url} className="w-full h-full object-cover" muted />
                <span className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-6 h-6 text-white drop-shadow" />
                </span>
              </div>
            ) : (
              <img src={m.url} alt="" loading="lazy" className="w-full aspect-[3/4] object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} onClick={() => setRating(m.id, r)} aria-label={`${r} stelle`}>
                    <Star className={`w-3 h-3 ${r <= (ratings[m.id] ?? 0) ? 'fill-amber-400 text-amber-400' : 'text-white/60'}`} />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <button onClick={() => setProfilePhoto(m)} className="text-[9.5px] font-semibold text-white bg-white/20 rounded px-1.5 py-0.5 hover:bg-white/30 transition-colors">
                  Set profilo
                </button>
                <span className="text-[9px] text-white/70 ml-auto">{new Date(m.shotDate).toLocaleDateString('it-IT')}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="col-span-full text-[12.5px] text-[#8A8A8A] py-6 text-center">Nessun media con questi filtri.</p>}
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">Book Builder</h4>
          <button
            onClick={() => setNewBookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[11.5px] font-semibold hover:bg-[#2A2A2A] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Crea Nuovo Book
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {books.map((b) => (
            <div
              key={b.id}
              className={`flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-lg border text-[12px] transition-colors ${
                builderBook?.id === b.id ? 'border-[#111111] bg-[#F8F8F7]' : 'border-[#E5E5E5] hover:border-[#B0B0B0]'
              }`}
            >
              <button onClick={() => setBuilderBook(builderBook?.id === b.id ? null : b)} className="flex items-center gap-1.5 font-medium text-[#111111]">
                {b.isPublic ? <Globe className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3 text-[#8A8A8A]" />}
                {b.name}
                <span className="text-[10px] text-[#B0B0B0]">({b.photoIds.length})</span>
              </button>
              <button
                onClick={() => copyBookLink(b)}
                className="p-1 rounded hover:bg-[#EDEDEB] transition-colors"
                aria-label="Copia link book"
              >
                {copiedBook === b.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-[#6B6B6B]" />}
              </button>
            </div>
          ))}
        </div>

        {builderBook ? (
          <div>
            <p className="text-[11.5px] text-[#8A8A8A] mb-2.5">
              Seleziona le foto dalla libreria per comporle nel book. Le selected appaiono nell’anteprima qui sotto.
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {media.filter((m) => m.kind === 'photo').map((m) => {
                const inBook = builderBook.photoIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleInBook(builderBook, m.id)}
                    className={`relative rounded-lg overflow-hidden border-2 transition-colors ${
                      inBook ? 'border-[#111111]' : 'border-transparent hover:border-[#D4D4D4]'
                    }`}
                  >
                    <img src={m.url} alt="" loading="lazy" className="w-full aspect-[3/4] object-cover" />
                    {inBook && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#111111] text-white text-[9px] font-bold flex items-center justify-center">
                        {builderBook.photoIds.indexOf(m.id) + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {builderBook.photoIds.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mr-1">Ordine:</span>
                {builderBook.photoIds.map((pid, i) => {
                  const m = media.find((x) => x.id === pid);
                  if (!m) return null;
                  return (
                    <div key={pid} className="relative">
                      <img src={m.url} alt="" className="w-14 h-[75px] rounded-md object-cover border border-[#E5E5E5]" />
                      <div className="absolute -top-1.5 -right-1.5 flex gap-0.5">
                        <button
                          onClick={() => moveInBook(builderBook, pid, -1)}
                          disabled={i === 0}
                          className="w-4 h-4 rounded-full bg-[#111111] text-white text-[8px] flex items-center justify-center disabled:opacity-30"
                          aria-label="Sposta avanti"
                        >←</button>
                        <button
                          onClick={() => moveInBook(builderBook, pid, 1)}
                          disabled={i === builderBook.photoIds.length - 1}
                          className="w-4 h-4 rounded-full bg-[#111111] text-white text-[8px] flex items-center justify-center disabled:opacity-30"
                          aria-label="Sposta indietro"
                        >→</button>
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={() => { setBooks((prev) => prev.map((b) => (b.id === builderBook.id ? builderBook : b))); onToast(`Link del book "${builderBook.name}" pronto per la condivisione`); copyBookLink(builderBook); }}
                  className="ml-2 px-3.5 py-2 rounded-lg bg-[#111111] text-white text-[11.5px] font-semibold hover:bg-[#2A2A2A] transition-colors"
                >
                  Genera link condivisibile
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[12px] text-[#B0B0B0]">Seleziona un book per comporlo, oppure creane uno nuovo.</p>
        )}
      </div>

      {newBookOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setNewBookOpen(false)} />
          <div className="relative w-full max-w-xs bg-white rounded-2xl shadow-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-[#111111]">Nuovo Book</h3>
              <button onClick={() => setNewBookOpen(false)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
                <X className="w-4 h-4 text-[#6B6B6B]" />
              </button>
            </div>
            <input
              value={newBookName}
              onChange={(e) => setNewBookName(e.target.value)}
              placeholder='Es. "Commercial", "Runway", "My Book"'
              autoFocus
              className="w-full px-3 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:border-[#E5E5E5] mb-3"
            />
            <div className="flex rounded-lg border border-[#E5E5E5] overflow-hidden mb-4">
              {([[true, 'Pubblico', <Globe key="g" className="w-3 h-3" />], [false, 'Privato', <Lock key="l" className="w-3 h-3" />]] as [boolean, string, React.ReactNode][]).map(([v, label, icon]) => (
                <button
                  key={label}
                  onClick={() => setNewBookPublic(v as boolean)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[12px] font-medium transition-colors ${
                    newBookPublic === v ? 'bg-[#111111] text-white' : 'text-[#6B6B6B] hover:bg-[#F8F8F7]'
                  }`}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
            <button
              onClick={createBook}
              className="w-full py-2 bg-[#111111] text-white text-[12.5px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
            >
              Crea Book
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
