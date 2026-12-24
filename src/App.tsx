import { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid, List as ListIcon, CheckSquare, Square, Plus, Sparkles, Bookmark, X,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ModelCard from './components/ModelCard';
import ModelList from './components/ModelList';
import ModelDrawer from './components/ModelDrawer';
import SelectionBar from './components/SelectionBar';
import AiCopilotModal from './components/AiCopilotModal';
import LookalikeModal from './components/LookalikeModal';
import FilterSidebar from './components/FilterSidebar';
import { CreatePackageModal, PackageList, CastingView } from './components/PackageViews';
import { SettingsView, BookingView } from './components/SettingsBooking';
import { useModels, useAgencySettings, fetchPackages, createPackage, fetchVotes, upsertVote } from './lib/data';
import { computeLookalike, type LookalikePreset } from './lib/lookalike';
import {
  DEFAULT_FILTERS, CURRENT_USER,
  type FilterState, type Model, type Package, type PackageVote, type Verdict, type SavedSearch, type ModelSet,
} from './lib/types';

function exportCompositPdf(models: Model[]) {
  const win = window.open('', '_blank');
  if (!win) return;
  const cards = models.map(
    (m) => `
    <div class="card">
      <img src="${m.cover}" />
      <div class="info">
        <h2>${m.name}</h2>
        <p>${m.heightCm} cm · ${m.bust}-${m.waist}-${m.hips} · Scarpa ${m.shoe}</p>
        <p>${m.eyes} · ${m.hair} · ${m.division}</p>
        <p class="tag">${m.tags.join(' · ')}</p>
      </div>
    </div>`,
  );
  win.document.write(`<!doctype html><html><head><title>Composit</title><style>
    body{font-family:Helvetica,Arial,sans-serif;margin:24px;background:#fff}
    h1{font-size:18px;margin:0 0 16px}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
    .card{border:1px solid #E5E5E5;border-radius:8px;overflow:hidden}
    .card img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
    .info{padding:10px}
    .info h2{font-size:13px;margin:0 0 4px}
    .info p{font-size:11px;color:#555;margin:2px 0}
    .tag{color:#999;font-size:10px}
  </style></head><body>
  <h1>Composit — ${models.length} modelle/i</h1>
  <div class="grid">${cards.join('')}</div>
  <script>window.onload=()=>window.print()</script>
  </body></html>`);
  win.document.close();
}

export default function App() {
  const { models, loading, error } = useModels();
  const { settings, save: saveSettings } = useAgencySettings();
  const [view, setView] = useState('browser');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [browserView, setBrowserView] = useState<'cards' | 'list'>('cards');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openModel, setOpenModel] = useState<Model | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [lookalikeOpen, setLookalikeOpen] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [lookalike, setLookalike] = useState<{ preset: LookalikePreset; scores: Record<string, { pct: number; why: string }> } | null>(null);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [sets, setSets] = useState<ModelSet[]>([
    { id: 'set1', name: 'My List', modelIds: [] },
    { id: 'set2', name: 'Casting Prada', modelIds: [] },
  ]);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [activeSmartList, setActiveSmartList] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [packages, setPackages] = useState<Package[]>([]);
  const [votes, setVotes] = useState<Record<string, PackageVote[]>>({});
  const [openPkg, setOpenPkg] = useState<Package | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchPackages().then(setPackages);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const workingTodayIds = useMemo(
    () => models.filter((m) => m.status === 'in-town' || m.castings.some((c) => c.outcome === 'confirmed' && c.date === '2026-12-26')).map((m) => m.id),
    [models],
  );

  const filtered = useMemo(() => {
    const q = filters.query.toLowerCase();
    return models.filter((m) => {
      if (activeSetId) {
        const set = sets.find((s) => s.id === activeSetId);
        if (set && !set.modelIds.includes(m.id)) return false;
      }
      if (activeSmartList === 'today' && !workingTodayIds.includes(m.id)) return false;
      if (activeSmartList === 'intown' && m.status !== 'in-town') return false;
      if (activeSmartList === 'mine' && m.booker !== CURRENT_USER) return false;
      if (q && !(
        m.name.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.description.toLowerCase().includes(q) ||
        m.booker.toLowerCase().includes(q)
      )) return false;
      if (filters.divisions.length && !filters.divisions.includes(m.division)) return false;
      if (filters.statuses.length && !filters.statuses.includes(m.status)) return false;
      if (filters.mineOnly && m.booker !== CURRENT_USER) return false;
      if (filters.inTownOnly && m.status !== 'in-town') return false;
      if (m.heightCm < filters.heightMin || m.heightCm > filters.heightMax) return false;
      if (m.weightKg < filters.weightMin || m.weightKg > filters.weightMax) return false;
      const sizeIt = parseInt(m.sizes.it, 10);
      if (!Number.isNaN(sizeIt) && (sizeIt < filters.sizeMin || sizeIt > filters.sizeMax)) return false;
      const cupIdx = ['A', 'B', 'C', 'D'].indexOf(m.cup);
      if (cupIdx < filters.cupMin || cupIdx > filters.cupMax) return false;
      const shoe = parseInt(m.shoe, 10);
      if (shoe < filters.shoeMin || shoe > filters.shoeMax) return false;
      if (filters.eyes.length && !filters.eyes.includes(m.eyes)) return false;
      if (filters.hair.length && !filters.hair.some((h) => m.hair.startsWith(h))) return false;
      if (filters.hairLengths.length && !filters.hairLengths.includes(m.hairLength)) return false;
      if (filters.tags.length && !filters.tags.some((t) => m.tags.includes(t))) return false;
      for (const [key, val] of Object.entries(filters.traits)) {
        if (val === 'any') continue;
        const bool = val === 'yes';
        if (m.traits[key as keyof Model['traits']] !== bool) return false;
      }
      return true;
    });
  }, [models, filters, sets, activeSetId, activeSmartList, workingTodayIds]);

  const lookalikeSorted = useMemo(() => {
    if (!lookalike) return filtered;
    return [...filtered].sort(
      (a, b) => (lookalike.scores[b.id]?.pct ?? 0) - (lookalike.scores[a.id]?.pct ?? 0),
    );
  }, [filtered, lookalike]);

  const lookalikeFor = (id: string) => (lookalike ? lookalike.scores[id] : undefined);

  const selectedModels = models.filter((m) => selectedIds.includes(m.id));
  const bookmarkedIds = new Set(sets.flatMap((s) => s.modelIds));

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleBookmark = (id: string) => {
    if (bookmarkedIds.has(id)) {
      setSets((prev) => prev.map((s) => ({ ...s, modelIds: s.modelIds.filter((x) => x !== id) })));
      setToast('Rimossa dai set');
    } else {
      setSets((prev) => prev.map((s) => (s.id === 'set1' ? { ...s, modelIds: [...s.modelIds, id] } : s)));
      setToast('Aggiunta a "My List"');
    }
  };

  const saveSearch = (name: string) => {
    setSavedSearches((prev) => [...prev, { id: `ss${Date.now()}`, name, filters }]);
    setToast(`Ricerca "${name}" salvata`);
  };

  const addSet = () => {
    const n = sets.length + 1;
    const id = `set${Date.now()}`;
    setSets((prev) => [...prev, { id, name: `Nuovo Set ${n}`, modelIds: [] }]);
    setActiveSmartList(null);
    setActiveSetId(id);
    setToast('Set creato: usa il segnalibro sulle card per aggiungere modelle');
  };

  const handleCreatePackage = async (title: string, note: string) => {
    const pkg = await createPackage({ title, clientNote: note, modelIds: selectedIds });
    if (pkg) {
      setPackages((p) => [pkg, ...p]);
      setCreateOpen(false);
      setSelectedIds([]);
      setView('packages');
      setToast('Smart Package creato: link pronto da condividere.');
    } else {
      setToast('Errore nel salvataggio del package.');
    }
  };

  const openCasting = async (pkg: Package) => {
    setOpenPkg(pkg);
    const v = await fetchVotes(pkg.id);
    setVotes((prev) => ({ ...prev, [pkg.id]: v }));
  };

  const handleVote = async (modelId: string, verdict: Verdict, note: string) => {
    if (!openPkg) return;
    await upsertVote(openPkg.id, modelId, verdict, note);
    const v = await fetchVotes(openPkg.id);
    setVotes((prev) => ({ ...prev, [openPkg.id]: v }));
  };

  const copyLink = (pkg: Package) => {
    const url = `${window.location.origin}${window.location.pathname}#/casting/${pkg.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(pkg.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearBrowserContext = () => {
    setActiveSetId(null);
    setActiveSmartList(null);
    setAiSummary(null);
  };

  if (openPkg) {
    return (
      <CastingView
        pkg={openPkg}
        models={models}
        settings={settings}
        votes={votes[openPkg.id] ?? []}
        onVote={handleVote}
        onBack={() => setOpenPkg(null)}
      />
    );
  }

  return (
    <div className="flex h-screen bg-[#F8F8F7] overflow-hidden">
      <Sidebar view={view} onNavigate={setView} onOpenAi={() => setAiOpen(true)} settings={settings} />

      <div className="flex-1 flex flex-col min-w-0">
        {view === 'browser' && (
          <>
            <Topbar
              query={filters.query}
              onQuery={(q) => { setFilters({ ...filters, query: q }); clearBrowserContext(); }}
              placeholder="Cerca per nome, tag, booker o descrizione estetica…"
              settings={settings}
            />
            <div className="flex flex-1 overflow-hidden">
              <FilterSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                filters={filters}
                onChange={setFilters}
                resultCount={filtered.length}
                savedSearches={savedSearches}
                onSaveSearch={saveSearch}
                sets={sets}
                activeSetId={activeSetId}
                onOpenSet={(id) => { setActiveSetId(activeSetId === id ? null : id); setActiveSmartList(null); }}
                onAddSet={addSet}
                onOpenSmartList={(id) => { setActiveSmartList(activeSmartList === id ? null : id); setActiveSetId(null); }}
                workingTodayIds={workingTodayIds}
              />

              <main className="flex-1 overflow-y-auto px-6 py-5">
                <div className="max-w-[1400px] mx-auto">
                  <div className="flex flex-wrap items-center gap-3 mb-5">
                    <button
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      className="flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium text-[#111111] border border-[#E5E5E5] rounded-lg hover:bg-[#F8F8F7] transition-colors"
                    >
                      <LayoutGrid className="w-4 h-4" /> Filtri
                    </button>

                    <button
                      onClick={() => setLookalikeOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold text-white bg-[#111111] rounded-lg hover:bg-[#2A2A2A] transition-colors"
                    >
                      <Sparkles className="w-4 h-4" /> AI Lookalike
                    </button>

                    {lookalike && (
                      <button
                        onClick={() => { setLookalike(null); setToast('Ricerca visiva rimossa'); }}
                        className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" /> Lookalike: {lookalike.preset.name}
                      </button>
                    )}

                    {aiSummary && (
                      <button
                        onClick={() => { setAiSummary(null); setFilters({ ...DEFAULT_FILTERS, query: '' }); }}
                        className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" /> {aiSummary}
                      </button>
                    )}

                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A]">
                        {filtered.length} models found
                      </span>
                      <div className="flex rounded-lg border border-[#E5E5E5] bg-white overflow-hidden">
                        {([['cards', <LayoutGrid key="c" className="w-3.5 h-3.5" />], ['list', <ListIcon key="l" className="w-3.5 h-3.5" />]] as [typeof browserView, React.ReactNode][]).map(([v, icon]) => (
                          <button
                            key={v}
                            onClick={() => setBrowserView(v)}
                            className={`px-2.5 py-1.5 transition-colors ${browserView === v ? 'bg-[#111111] text-white' : 'text-[#6B6B6B] hover:bg-[#F8F8F7]'}`}
                            aria-label={v === 'cards' ? 'Cards View' : 'List View'}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => { setSelectionMode(!selectionMode); if (selectionMode) setSelectedIds([]); }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] font-medium transition-colors ${
                          selectionMode ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
                        }`}
                      >
                        {selectionMode ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                        Multi-selection
                      </button>
                    </div>
                  </div>

                  {(activeSetId || activeSmartList) && (
                    <div className="mb-4 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E5E5E5] text-[12px]">
                      <Bookmark className="w-3.5 h-3.5 text-[#8A8A8A]" />
                      <span className="font-medium text-[#111111]">
                        {activeSetId ? sets.find((s) => s.id === activeSetId)?.name : activeSmartList === 'today' ? 'Models Working Today' : activeSmartList === 'intown' ? 'In Town' : 'My Models'}
                      </span>
                      <button
                        onClick={clearBrowserContext}
                        className="ml-auto text-[11px] text-[#8A8A8A] hover:text-[#111111] underline"
                      >
                        torna al roster completo
                      </button>
                    </div>
                  )}

                  {selectionMode && filtered.length > 0 && (
                    <div className="mb-4 flex items-center gap-2">
                      <button
                        onClick={() => setSelectedIds(filtered.map((m) => m.id))}
                        className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-[11.5px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
                      >
                        Select All
                      </button>
                      <button
                        onClick={() => setSelectedIds([])}
                        className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-[11.5px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
                      >
                        Clear Selection
                      </button>
                    </div>
                  )}

                  {loading ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden animate-pulse">
                          <div className="aspect-[3/4] bg-[#F0F0EF]" />
                          <div className="p-3 space-y-2">
                            <div className="h-3 bg-[#F0F0EF] rounded w-2/3" />
                            <div className="h-2.5 bg-[#F0F0EF] rounded w-1/2" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : error ? (
                    <div className="py-20 text-center">
                      <p className="text-[14px] font-medium text-[#111111]">{error}</p>
                      <p className="text-[13px] text-[#8A8A8A] mt-1">Ricarica la pagina per riprovare.</p>
                    </div>
                  ) : lookalikeSorted.length === 0 ? (
                    <div className="py-20 text-center">
                      <p className="text-[14px] font-medium text-[#111111]">Nessuna modella corrisponde ai filtri.</p>
                      <button
                        onClick={() => { setFilters({ ...DEFAULT_FILTERS }); clearBrowserContext(); }}
                        className="mt-3 text-[13px] text-[#6B6B6B] underline hover:text-[#111111]"
                      >
                        Azzera filtri
                      </button>
                    </div>
                  ) : browserView === 'cards' ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {lookalikeSorted.map((m) => (
                        <ModelCard
                          key={m.id}
                          model={m}
                          selected={selectedIds.includes(m.id)}
                          selectionMode={selectionMode}
                          lookalike={lookalikeFor(m.id)}
                          inSomeSet={bookmarkedIds.has(m.id)}
                          onToggle={() => toggleSelect(m.id)}
                          onBookmark={() => toggleBookmark(m.id)}
                          onOpen={() => setOpenModel(m)}
                        />
                      ))}
                    </div>
                  ) : (
                    <ModelList
                      models={lookalikeSorted}
                      selectedIds={selectedIds}
                      selectionMode={selectionMode}
                      lookalikeFor={lookalikeFor}
                      onToggle={toggleSelect}
                      onOpen={setOpenModel}
                    />
                  )}
                </div>
              </main>
            </div>
          </>
        )}

        {view === 'packages' && (
          <>
            <Topbar
              query={filters.query}
              onQuery={(q) => setFilters({ ...filters, query: q })}
              placeholder="Cerca nei package…"
              settings={settings}
            />
            <main className="flex-1 overflow-y-auto">
              <PackageList
                packages={packages}
                models={models}
                votes={votes}
                onOpenCasting={openCasting}
                onCopyLink={copyLink}
                copiedId={copiedId}
              />
            </main>
          </>
        )}

        {view === 'booking' && (
          <>
            <Topbar query="" onQuery={() => {}} placeholder="Cerca nel calendario…" settings={settings} />
            <main className="flex-1 overflow-y-auto">
              <BookingView />
            </main>
          </>
        )}

        {view === 'settings' && (
          <>
            <Topbar query="" onQuery={() => {}} placeholder="Cerca nelle impostazioni…" settings={settings} />
            <main className="flex-1 overflow-y-auto">
              <SettingsView settings={settings} onSave={saveSettings} />
            </main>
          </>
        )}
      </div>

      <SelectionBar
        count={selectedIds.length}
        onCreatePackage={() => setCreateOpen(true)}
        onAddOption={() => setToast(`Opzione registrata per ${selectedIds.length} Modelle/i (demo).`)}
        onExportPdf={() => exportCompositPdf(selectedModels)}
        onClear={() => setSelectedIds([])}
      />

      <ModelDrawer model={openModel} onClose={() => setOpenModel(null)} onToast={setToast} />

      {aiOpen && (
        <AiCopilotModal
          onClose={() => setAiOpen(false)}
          onApply={(f, summary) => {
            setFilters({ ...DEFAULT_FILTERS, ...f });
            setAiSummary(summary);
            setView('browser');
            setActiveSetId(null);
            setActiveSmartList(null);
          }}
        />
      )}

      {lookalikeOpen && (
        <LookalikeModal
          onClose={() => setLookalikeOpen(false)}
          onApply={(preset, constraints) => {
            const scores = computeLookalike(preset, models).scores;
            setLookalike({ preset, scores });
            setLookalikeOpen(false);
            setView('browser');
            setActiveSetId(null);
            setActiveSmartList(null);
            if (constraints.minHeight) {
              setFilters((f) => ({ ...f, heightMin: Math.max(f.heightMin, 175) }));
            }
            if (constraints.availableTomorrow) {
              setFilters((f) => ({ ...f, statuses: ['in-town', 'available'] }));
            }
            setToast(`Roster ordinato per affinità con "${preset.name}"`);
          }}
        />
      )}

      {createOpen && (
        <CreatePackageModal
          models={models}
          selectedIds={selectedIds}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreatePackage}
        />
      )}

      {toast && (
        <div className="fixed top-6 right-6 z-[60] px-4 py-3 bg-[#111111] text-white text-[13px] font-medium rounded-xl shadow-2xl flex items-center gap-2">
          <Plus className="w-3.5 h-3.5 text-white/60" /> {toast}
        </div>
      )}
    </div>
  );
}
