import { useMemo, useState } from 'react';
import {
  ChevronLeft, ChevronRight, Send, Sparkles, Plus, Lock, Globe, Trash2,
} from 'lucide-react';
import {
  EVENT_META, makeChecklist, makeTodos, makeEvents,
  type CalendarEvent, type ChecklistItem, type TodoTask, type EventType,
} from '../../lib/modelDetail';
import type { Model } from '../../lib/types';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
const DOW = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

const FILTERS: { id: EventType | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'job', label: 'Job' },
  { id: 'option', label: 'Option' },
  { id: 'casting', label: 'Casting' },
  { id: 'travel', label: 'Travel' },
  { id: 'external', label: 'External Job' },
  { id: 'booked-out', label: 'Booked Out' },
];

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function OverviewTab({ model }: { model: Model }) {
  const events = useMemo(() => makeEvents(model), [model]);
  const [month, setMonth] = useState(0); // offset from current month
  const [selectedDay, setSelectedDay] = useState<string>(iso(new Date()));
  const [filter, setFilter] = useState<EventType | 'all'>('all');
  const [openEvent, setOpenEvent] = useState<CalendarEvent | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(makeChecklist);
  const [todos, setTodos] = useState<TodoTask[]>(makeTodos);
  const [newTodo, setNewTodo] = useState('');
  const [todoVisibility, setTodoVisibility] = useState<'personal' | 'team'>('team');
  const [agendaSent, setAgendaSent] = useState(false);

  const base = new Date();
  const viewDate = new Date(base.getFullYear(), base.getMonth() + month, 1);
  const firstDow = (viewDate.getDay() + 6) % 7;
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();

  const cells: (string | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => iso(new Date(viewDate.getFullYear(), viewDate.getMonth(), i + 1))),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const visibleEvents = events
    .filter((e) => (filter === 'all' ? true : e.type === filter))
    .filter((e) => e.date === selectedDay);

  const hasEvent = (d: string) => events.some((e) => e.date === d);
  const toggleCheck = (id: string) =>
    setChecklist((c) => c.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const toggleTodo = (id: string) =>
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const removeTodo = (id: string) => setTodos((t) => t.filter((x) => x.id !== id));
  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos((t) => [
      { id: `t${Date.now()}`, label: newTodo.trim(), dueDate: iso(new Date()), visibility: todoVisibility, done: false },
      ...t,
    ]);
    setNewTodo('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition-colors ${
                filter === f.id
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#B0B0B0]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => setMonth((m) => m - 1)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Mese precedente">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="text-[13px] font-semibold text-[#111111]">
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </p>
            <button onClick={() => setMonth((m) => m + 1)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Mese successivo">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {DOW.map((d, i) => (
              <div key={i} className="text-center text-[10px] font-semibold text-[#B0B0B0] py-1">{d}</div>
            ))}
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const dayNum = parseInt(d.slice(-2), 10);
              const sel = d === selectedDay;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(d)}
                  className={`relative h-8 rounded-lg text-[12px] font-medium transition-colors ${
                    sel ? 'bg-[#111111] text-white' : hasEvent(d) ? 'bg-[#F8F8F7] text-[#111111] hover:bg-[#EDEDEB]' : 'text-[#6B6B6B] hover:bg-[#FAFAF9]'
                  }`}
                >
                  {dayNum}
                  {hasEvent(d) && !sel && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#111111]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => { setAgendaSent(true); setTimeout(() => setAgendaSent(false), 2000); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[12px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> {agendaSent ? 'Agenda inviata alla modella' : 'Invia Agenda'}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111111] text-white text-[12px] font-semibold hover:bg-[#2A2A2A] transition-colors">
            <Sparkles className="w-3.5 h-3.5" /> Vedi Casting Compatibili
          </button>
        </div>

        <div className="space-y-2">
          {visibleEvents.length === 0 && (
            <p className="text-[12.5px] text-[#8A8A8A] py-4 text-center">Nessun evento per questo giorno con i filtri attivi.</p>
          )}
          {visibleEvents.map((e) => {
            const meta = EVENT_META[e.type];
            return (
              <button
                key={e.id}
                onClick={() => setOpenEvent(e)}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg border border-[#E5E5E5] bg-white hover:shadow-sm transition-shadow text-left"
              >
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${meta.chip}`}>{meta.label}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#111111] truncate">{e.title}</p>
                  <p className="text-[11px] text-[#8A8A8A] truncate">{e.client} · {e.city}</p>
                </div>
                {e.optionRank && (
                  <span className="text-[10.5px] font-bold text-amber-600 shrink-0">{e.optionRank}ª</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-3">Checklist Onboarding</h4>
          <div className="space-y-1.5">
            {checklist.map((c) => (
              <label key={c.id} className="flex items-center gap-2.5 cursor-pointer group">
                <input type="checkbox" checked={c.done} onChange={() => toggleCheck(c.id)} className="w-3.5 h-3.5 accent-[#111111]" />
                <span className={`text-[12px] flex-1 ${c.done ? 'text-[#B0B0B0] line-through' : 'text-[#111111]'}`}>{c.label}</span>
                {c.urgent && !c.done && (
                  <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-600 text-[9px] font-bold tracking-wide">URGENTE</span>
                )}
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">To-Do Booker</h4>
            <div className="flex rounded-md border border-[#E5E5E5] overflow-hidden">
              {(['personal', 'team'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setTodoVisibility(v)}
                  className={`flex items-center gap-1 px-2 py-1 text-[10px] font-medium transition-colors ${
                    todoVisibility === v ? 'bg-[#111111] text-white' : 'text-[#6B6B6B] hover:bg-[#F8F8F7]'
                  }`}
                >
                  {v === 'team' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  {v === 'team' ? 'Team' : 'Personale'}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 mb-3">
            {todos.map((t) => (
              <div key={t.id} className="group flex items-start gap-2.5">
                <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id)} className="w-3.5 h-3.5 mt-0.5 accent-[#111111]" />
                <div className="flex-1 min-w-0">
                  <p className={`text-[12px] leading-snug ${t.done ? 'text-[#B0B0B0] line-through' : 'text-[#111111]'}`}>{t.label}</p>
                  <p className="text-[10px] text-[#B0B0B0]">
                    {new Date(t.dueDate).toLocaleDateString('it-IT')} · {t.visibility === 'team' ? 'Team' : 'Personale'}
                  </p>
                </div>
                <button onClick={() => removeTodo(t.id)} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Elimina task">
                  <Trash2 className="w-3 h-3 text-[#B0B0B0] hover:text-red-500" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder="Nuova task…"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-[12px] bg-[#F8F8F7] border border-transparent rounded-md outline-none focus:border-[#E5E5E5]"
            />
            <button onClick={addTodo} className="p-1.5 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2A] transition-colors" aria-label="Aggiungi task">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {openEvent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenEvent(null)} />
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border mb-3 ${EVENT_META[openEvent.type].chip}`}>
              {EVENT_META[openEvent.type].label}
            </span>
            <h3 className="text-[15px] font-semibold text-[#111111]">{openEvent.title}</h3>
            <div className="mt-3 space-y-1.5 text-[12.5px] text-[#111111]">
              <p><span className="text-[#8A8A8A]">Cliente:</span> {openEvent.client}</p>
              <p><span className="text-[#8A8A8A]">Progetto:</span> {openEvent.project}</p>
              <p><span className="text-[#8A8A8A]">Città:</span> {openEvent.city}</p>
              <p><span className="text-[#8A8A8A]">Data:</span> {new Date(openEvent.date).toLocaleDateString('it-IT')}</p>
              {openEvent.notes && <p className="text-[12px] text-[#6B6B6B] pt-1">{openEvent.notes}</p>}
            </div>
            {openEvent.options && (
              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2">Modelli opzionati</p>
                <div className="space-y-1.5">
                  {openEvent.options.map((o) => (
                    <p key={o} className="text-[12px] text-[#111111] px-3 py-2 rounded-lg bg-[#F8F8F7]">{o}</p>
                  ))}
                </div>
              </div>
            )}
            <button
              onClick={() => setOpenEvent(null)}
              className="mt-5 w-full py-2 bg-[#111111] text-white text-[12.5px] font-semibold rounded-lg hover:bg-[#2A2A2A] transition-colors"
            >
              Chiudi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
