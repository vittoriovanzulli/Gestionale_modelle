import { useMemo, useState } from 'react';
import { Wallet, TrendingUp, Receipt, Clock, FileDown, X } from 'lucide-react';
import {
  makeStatement, fmtEuro, daysUntil,
  type StatementRow, type StatementType,
} from '../../lib/modelDetail';
import type { Model } from '../../lib/types';

interface Props {
  model: Model;
  onToast: (m: string) => void;
}

const TYPE_LABEL: Record<StatementType, string> = {
  'work-day': 'Work Day',
  commission: 'Agency Commission',
  expense: 'Spese Viaggio/Ticket',
};

function PayBadge({ paid, label }: { paid: boolean; label: string }) {
  return (
    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold border ${
      paid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
    }`}>
      {label} {paid ? 'pagato' : 'da pagare'}
    </span>
  );
}

export default function FinanceTab({ model, onToast }: Props) {
  const rows = useMemo(() => makeStatement(), []);
  const [year, setYear] = useState<'all' | '2026'>('all');
  const [clientFilter, setClientFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [modelFilter, setModelFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [checked, setChecked] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<{ code: string; rows: StatementRow[] } | null>(null);

  const filtered = rows
    .filter((r) => (year === 'all' ? true : r.date.startsWith(year)))
    .filter((r) => (clientFilter === 'all' ? true : clientFilter === 'paid' ? r.clientPaid : !r.clientPaid))
    .filter((r) => (modelFilter === 'all' ? true : modelFilter === 'paid' ? r.modelPaid : !r.modelPaid));

  const sum = (fn: (r: StatementRow) => number) => rows.reduce((acc, r) => acc + fn(r), 0);
  const balance = sum((r) => (r.type === 'commission' || r.type === 'expense' ? -Math.abs(r.net) : r.net));
  const totalGross = sum((r) => (r.type === 'work-day' ? r.gross : 0));
  const expenses = sum((r) => (r.type === 'expense' ? r.net : 0));
  const dueFromClients = sum((r) => (r.type === 'work-day' && !r.clientPaid ? r.gross : 0));

  const payable = filtered.filter((r) => checked.includes(r.id) && r.type !== 'commission' && r.modelPaid === false);

  const createPayment = () => {
    if (!payable.length) return;
    const code = `PAY-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    setReceipt({ code, rows: payable });
    setChecked([]);
    onToast('Ricevuta di pagamento generata');
  };

  const toggle = (id: string) =>
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {[
          { icon: <Wallet className="w-4 h-4" />, label: 'Saldo Disponibile', value: fmtEuro(balance), dark: true },
          { icon: <TrendingUp className="w-4 h-4" />, label: 'Totale Lavori', value: fmtEuro(totalGross) },
          { icon: <Receipt className="w-4 h-4" />, label: 'Spese / Anticipi', value: fmtEuro(expenses) },
          { icon: <Clock className="w-4 h-4" />, label: 'Da Incassare Clienti', value: fmtEuro(dueFromClients) },
        ].map((c) => (
          <div key={c.label} className={`px-3.5 py-3 rounded-xl border ${c.dark ? 'bg-[#111111] border-[#111111] text-white' : 'bg-white border-[#E5E5E5]'}`}>
            <div className={`flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-medium ${c.dark ? 'text-white/60' : 'text-[#8A8A8A]'}`}>
              {c.icon} {c.label}
            </div>
            <p className="text-[15px] font-semibold mt-1 tracking-tight">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select value={year} onChange={(e) => setYear(e.target.value as 'all' | '2026')} className="px-2.5 py-1.5 text-[11.5px] bg-white border border-[#E5E5E5] rounded-lg outline-none text-[#111111]">
          <option value="all">Tutti gli anni</option>
          <option value="2026">2026</option>
        </select>
        <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value as typeof clientFilter)} className="px-2.5 py-1.5 text-[11.5px] bg-white border border-[#E5E5E5] rounded-lg outline-none text-[#111111]">
          <option value="all">Cliente: tutti</option>
          <option value="paid">Cliente: pagato</option>
          <option value="unpaid">Cliente: non pagato</option>
        </select>
        <select value={modelFilter} onChange={(e) => setModelFilter(e.target.value as typeof modelFilter)} className="px-2.5 py-1.5 text-[11.5px] bg-white border border-[#E5E5E5] rounded-lg outline-none text-[#111111]">
          <option value="all">Modella: tutti</option>
          <option value="paid">Modella: pagato</option>
          <option value="unpaid">Modella: non pagato</option>
        </select>
        {checked.length > 0 && (
          <button
            onClick={createPayment}
            className="ml-auto px-3.5 py-2 rounded-lg bg-[#111111] text-white text-[12px] font-semibold hover:bg-[#2A2A2A] transition-colors"
          >
            Crea Pagamento Modella ({payable.length})
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[#E5E5E5] overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#F8F8F7] text-[10px] uppercase tracking-wider text-[#8A8A8A]">
              <th className="px-3 py-2.5 font-medium w-8" />
              <th className="px-2 py-2.5 font-medium">Data</th>
              <th className="px-2 py-2.5 font-medium">Tipo</th>
              <th className="px-2 py-2.5 font-medium">Cliente / Progetto</th>
              <th className="px-2 py-2.5 font-medium text-right">Lordo</th>
              <th className="px-2 py-2.5 font-medium text-right">Comm.</th>
              <th className="px-2 py-2.5 font-medium text-right">Netto</th>
              <th className="px-3 py-2.5 font-medium">Stati</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const payableRow = r.type !== 'commission' && !r.modelPaid;
              return (
                <tr key={r.id} className="border-t border-[#E5E5E5] text-[12px] hover:bg-[#FAFAF9] transition-colors">
                  <td className="px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={checked.includes(r.id)}
                      onChange={() => toggle(r.id)}
                      disabled={!payableRow}
                      className="w-3.5 h-3.5 accent-[#111111] disabled:opacity-20"
                      aria-label={`Seleziona ${r.client}`}
                    />
                  </td>
                  <td className="px-2 py-2.5 text-[#6B6B6B] whitespace-nowrap">{new Date(r.date).toLocaleDateString('it-IT')}</td>
                  <td className="px-2 py-2.5"><span className="text-[10.5px] font-semibold text-[#111111] bg-[#F8F8F7] rounded px-1.5 py-0.5 whitespace-nowrap">{TYPE_LABEL[r.type]}</span></td>
                  <td className="px-2 py-2.5">
                    <p className="font-semibold text-[#111111]">{r.client}</p>
                    <p className="text-[10.5px] text-[#8A8A8A]">{r.project}</p>
                  </td>
                  <td className={`px-2 py-2.5 text-right font-medium ${r.gross < 0 ? 'text-red-500' : 'text-[#111111]'}`}>{fmtEuro(r.gross)}</td>
                  <td className="px-2 py-2.5 text-right text-[#8A8A8A]">{r.commission ? fmtEuro(r.commission) : '—'}</td>
                  <td className={`px-2 py-2.5 text-right font-semibold ${r.net < 0 ? 'text-red-500' : 'text-[#111111]'}`}>{fmtEuro(r.net)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col gap-1 items-start">
                      <PayBadge paid={r.clientPaid} label="Cliente" />
                      <PayBadge paid={r.modelPaid} label="Modella" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-[12.5px] text-[#8A8A8A] py-6 text-center">Nessun movimento con questi filtri.</p>}
      </div>
      <p className="text-[11px] text-[#B0B0B0]">
        Seleziona le righe non ancora saldate alla modella per generare una ricevuta di pagamento.
      </p>

      {receipt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setReceipt(null)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-5 h-14 border-b border-[#E5E5E5]">
              <h3 className="text-[14px] font-semibold text-[#111111]">Ricevuta di pagamento</h3>
              <button onClick={() => setReceipt(null)} className="p-1.5 hover:bg-[#F8F8F7] rounded-md" aria-label="Chiudi">
                <X className="w-4 h-4 text-[#6B6B6B]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] text-[#8A8A8A]">Codice</p>
                  <p className="text-[13px] font-semibold text-[#111111]">{receipt.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#8A8A8A]">Beneficiaria</p>
                  <p className="text-[13px] font-semibold text-[#111111]">{model.name}</p>
                </div>
              </div>
              <div className="space-y-2">
                {receipt.rows.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#F8F8F7]">
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-[#111111]">{r.client} — {r.project}</p>
                      <p className="text-[10.5px] text-[#8A8A8A]">{new Date(r.date).toLocaleDateString('it-IT')} · {TYPE_LABEL[r.type]}</p>
                    </div>
                    <p className="text-[12.5px] font-semibold text-[#111111]">{fmtEuro(r.net)}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 px-3.5 py-3 rounded-lg bg-[#111111] text-white">
                <span className="text-[12px] font-medium text-white/70">Totale da pagare</span>
                <span className="text-[15px] font-semibold">{fmtEuro(receipt.rows.reduce((a, r) => a + r.net, 0))}</span>
              </div>
              <p className="text-[10.5px] text-[#B0B0B0] mt-3">
                Profilo fiscale: {model.sizes.it ? 'P.IVA IT 01234567890' : ''} · Condizioni NET 30. Documento valido come proforma.
              </p>
            </div>
            <div className="px-5 py-4 border-t border-[#E5E5E5] flex gap-2 justify-end">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5E5E5] text-[12.5px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" /> Esporta / Stampa PDF
              </button>
              <button onClick={() => setReceipt(null)} className="px-4 py-2 rounded-lg bg-[#111111] text-white text-[12.5px] font-semibold hover:bg-[#2A2A2A] transition-colors">
                Segna come pagato
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
