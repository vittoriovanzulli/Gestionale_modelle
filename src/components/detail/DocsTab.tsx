import { useMemo, useState } from 'react';
import { Copy, Check, AlertTriangle, FileText, Plane, Landmark, Upload } from 'lucide-react';
import { makeDocs, makeContacts, makeBilling, daysUntil, type Contact, type BillingProfile } from '../../lib/modelDetail';
import type { Model } from '../../lib/types';

interface Props {
  model: Model;
  onToast: (m: string) => void;
}

const KIND_LABEL: Record<Contact['kind'], string> = {
  personale: 'Indirizzo personale',
  estero: 'Appoggio all\u2019estero',
  emergenza: 'Contatto emergenza',
  agente: 'Agente / Booker',
};

export default function DocsTab({ model, onToast }: Props) {
  const docs = useMemo(() => makeDocs(model), [model]);
  const contacts = useMemo(() => makeContacts(), []);
  const [billing, setBilling] = useState<BillingProfile[]>(makeBilling);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A]">Documenti Legali</h3>
          <button
            onClick={() => onToast('Upload documenti disponibile nel prossimo rilascio — archiviazione sicura Supabase Storage.')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E5E5E5] text-[11px] font-medium text-[#111111] hover:bg-[#F8F8F7] transition-colors"
          >
            <Upload className="w-3 h-3" /> Carica documento
          </button>
        </div>
        <div className="space-y-2">
          {docs.map((d) => {
            const days = daysUntil(d.expiry);
            const expired = days !== null && days < 0;
            const soon = days !== null && days >= 0 && days <= 60;
            return (
              <div key={d.id} className="flex items-center gap-3 px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
                <div className="w-9 h-9 rounded-lg bg-[#F8F8F7] flex items-center justify-center shrink-0">
                  {d.type.includes('Passaporto') ? <Plane className="w-4 h-4 text-[#6B6B6B]" /> : <FileText className="w-4 h-4 text-[#6B6B6B]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#111111]">{d.type}</p>
                  <p className="text-[11px] text-[#8A8A8A]">
                    {d.number} · {d.country} · Scadenza: {d.expiry ? new Date(d.expiry).toLocaleDateString('it-IT') : '—'}
                  </p>
                </div>
                {expired ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-600 text-[10px] font-semibold shrink-0">
                    <AlertTriangle className="w-3 h-3" /> Scaduto
                  </span>
                ) : soon ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-semibold shrink-0">
                    <AlertTriangle className="w-3 h-3" /> {days}gg
                  </span>
                ) : (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Rubrica Connessioni</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {contacts.map((c) => (
            <div key={c.id} className="px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
              <p className="text-[10.5px] uppercase tracking-wider text-[#8A8A8A] font-medium">{KIND_LABEL[c.kind]}</p>
              <p className="text-[12.5px] font-semibold text-[#111111] mt-0.5">{c.name}</p>
              <p className="text-[11.5px] text-[#6B6B6B] mt-0.5">{c.detail}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[c.phone, c.email].map((v, i) => (
                  <button
                    key={i}
                    onClick={() => copy(v, `${c.id}-${i}`)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#F8F8F7] text-[11px] text-[#111111] hover:bg-[#EDEDEB] transition-colors"
                  >
                    {copied === `${c.id}-${i}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-[#8A8A8A]" />}
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2.5">Profili di Fatturazione</h3>
        <div className="space-y-2">
          {billing.map((b) => (
            <div key={b.id} className="px-3.5 py-3 rounded-lg border border-[#E5E5E5]">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-4 h-4 text-[#6B6B6B]" />
                <p className="text-[12.5px] font-semibold text-[#111111] flex-1">{b.label}</p>
                <select
                  value={b.terms}
                  onChange={(e) =>
                    setBilling((prev) => prev.map((x) => (x.id === b.id ? { ...x, terms: e.target.value as BillingProfile['terms'] } : x)))
                  }
                  className="px-2 py-1 text-[11px] bg-[#F8F8F7] border border-transparent rounded-md outline-none text-[#111111]"
                >
                  <option value="NET 30">NET 30</option>
                  <option value="NET 60">NET 60</option>
                </select>
              </div>
              <p className="text-[11.5px] text-[#8A8A8A] mt-1.5">
                P.IVA {b.vat} · {b.address} · {b.country}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
