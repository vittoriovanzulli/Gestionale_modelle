import type { Model } from './types';

export type EventType = 'job' | 'option' | 'casting' | 'travel' | 'external' | 'booked-out';

export interface CalendarEvent {
  id: string;
  date: string; // yyyy-mm-dd
  type: EventType;
  title: string;
  client: string;
  project: string;
  city: string;
  optionRank?: 1 | 2 | 3;
  options?: string[];
  notes?: string;
}

export const EVENT_META: Record<EventType, { label: string; chip: string }> = {
  job: { label: 'Job', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  option: { label: 'Option', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  casting: { label: 'Casting', chip: 'bg-sky-50 text-sky-700 border-sky-200' },
  travel: { label: 'Travel', chip: 'bg-violet-50 text-violet-700 border-violet-200' },
  external: { label: 'External Job', chip: 'bg-neutral-100 text-neutral-700 border-neutral-300' },
  'booked-out': { label: 'Booked Out', chip: 'bg-red-50 text-red-600 border-red-200' },
};

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  urgent: boolean;
}

export interface TodoTask {
  id: string;
  label: string;
  dueDate: string;
  visibility: 'personal' | 'team';
  done: boolean;
}

export function makeChecklist(): ChecklistItem[] {
  return [
    { id: 'c1', label: 'Foto & Video', done: true, urgent: false },
    { id: 'c2', label: "Carta d'Identità / Passaporto", done: true, urgent: false },
    { id: 'c3', label: 'Certificato Medico', done: false, urgent: true },
    { id: 'c4', label: 'Contratto', done: false, urgent: false },
  ];
}

export function makeTodos(): TodoTask[] {
  return [
    { id: 't1', label: 'Follow up call casting Dior', dueDate: '2026-12-27', visibility: 'team', done: false },
    { id: 't2', label: 'Rinnovare certificato medico', dueDate: '2027-01-08', visibility: 'personal', done: false },
    { id: 't3', label: 'Inviare polaroids aggiornate a Vogue IT', dueDate: '2026-12-29', visibility: 'team', done: true },
  ];
}

export function makeEvents(model: Model): CalendarEvent[] {
  const first = model.name.split(' ')[0];
  return [
    { id: 'e1', date: '2026-12-26', type: 'casting', title: 'Casting show SS27', client: 'Prada', project: 'Sfilata SS27', city: 'Milano', notes: 'Presentarsi 15 min prima, look neutro.' },
    { id: 'e2', date: '2026-12-28', type: 'option', title: 'Opzione 1 — Campagna', client: 'Dior', project: 'Campagna Croisière', city: 'Parigi', optionRank: 1, options: [`${first} — Opzione 1`, 'Sofia Lindqvist — Opzione 2'], notes: 'Decisione cliente entro il 30/12.' },
    { id: 'e3', date: '2026-12-29', type: 'job', title: 'Job confermato — Editoriale', client: 'Vogue Italia', project: 'Editoriale Natale', city: 'Milano', notes: 'Call time 08:00, studio Milky Way.' },
    { id: 'e4', date: '2026-12-31', type: 'travel', title: 'Volo per Parigi', client: '—', project: 'Transfer CDG', city: 'Parigi', notes: 'Volo AZ317, 14:25.' },
    { id: 'e5', date: '2027-01-06', type: 'external', title: 'Lavoro esterno — E-commerce', client: 'Zara (direct)', project: 'E-commerce FW27', city: 'Madrid', notes: 'Booking diretto, commissione 10%.' },
    { id: 'e6', date: '2027-01-09', type: 'booked-out', title: 'Booked out', client: '—', project: 'Giornata non disponibile', city: 'Milano', notes: 'Riposo post campagna.' },
    { id: 'e7', date: '2027-01-12', type: 'option', title: 'Opzione 2 — Showroom', client: 'Ferragamo', project: 'Showroom FW27', city: 'Milano', optionRank: 2, options: [`${first} — Opzione 2`, 'Lena Kowalski — Opzione 1'] },
  ];
}

export interface MediaItem {
  id: string;
  url: string;
  kind: 'photo' | 'video';
  section: 'portfolio' | 'digitals';
  shotDate: string;
  uploadedBy: string;
  rating: number;
}

export function makeMedia(model: Model): MediaItem[] {
  const photos: MediaItem[] = model.photos.map((url, i) => ({
    id: `p${i}`, url, kind: 'photo', section: 'portfolio',
    shotDate: ['2026-11-04', '2026-10-18', '2026-09-22', '2026-08-30'][i % 4],
    uploadedBy: ['Giulia Sartori', 'Marco Bellini'][i % 2],
    rating: [5, 4, 4, 3][i % 4],
  }));
  const digitals: MediaItem[] = model.polaroids.map((url, i) => ({
    id: `d${i}`, url, kind: 'photo', section: 'digitals',
    shotDate: ['2026-12-19', '2026-12-19'][i % 2],
    uploadedBy: 'Giulia Sartori',
    rating: 4,
  }));
  const video: MediaItem[] = model.videoUrl
    ? [{ id: 'v1', url: model.videoUrl, kind: 'video', section: 'portfolio', shotDate: '2026-11-20', uploadedBy: 'Marco Bellini', rating: 5 }]
    : [];
  return [...photos, ...digitals, ...video];
}

export interface Book {
  id: string;
  name: string;
  isPublic: boolean;
  photoIds: string[];
}

export function makeBooks(): Book[] {
  return [
    { id: 'b1', name: 'Commercial', isPublic: true, photoIds: ['p0', 'p2'] },
    { id: 'b2', name: 'Runway', isPublic: false, photoIds: ['p1'] },
  ];
}

export interface LocationPeriod {
  id: string;
  city: string;
  from: string;
  to: string | null;
  kind: 'current' | 'upcoming' | 'past';
}

export function makeLocations(model: Model): LocationPeriod[] {
  return [
    { id: 'l1', city: model.city, from: '2026-11-01', to: null, kind: 'current' },
    { id: 'l2', city: 'Parigi — Placement', from: '2026-12-31', to: '2027-01-20', kind: 'upcoming' },
    { id: 'l3', city: 'New York — Placement', from: '2026-03-10', to: '2026-06-15', kind: 'past' },
  ];
}

export interface AgencyRep {
  id: string;
  name: string;
  role: 'mother' | 'placement';
  contractFrom: string;
  contractTo: string;
  contact: string;
}

export function makeAgencies(model: Model): AgencyRep[] {
  return [
    { id: 'a1', name: model.motherAgency, role: 'mother', contractFrom: '2024-02-01', contractTo: '2027-01-31', contact: 'contracts@motheragency.com' },
    { id: 'a2', name: 'Paris Premier Mgmt', role: 'placement', contractFrom: '2026-09-01', contractTo: '2027-08-31', contact: 'bookings@parispremier.fr' },
    { id: 'a3', name: 'London Select', role: 'placement', contractFrom: '2026-06-01', contractTo: '2027-05-31', contact: 'team@londonselect.co.uk' },
  ];
}

export interface PhysicalDetails {
  hairLength: string;
  teeth: string;
  skin: string;
  piercings: string;
  tattoos: string;
  scars: string;
  sports: string;
}

export function makePhysical(): PhysicalDetails {
  return {
    hairLength: 'Lunghi (55 cm)',
    teeth: 'Perfetti, nessun apparecchio',
    skin: 'Pulita, nessuna allergia',
    piercings: 'Nessuno',
    tattoos: 'Piccolo tatuaggio — caviglia destra (copribile)',
    scars: 'Nessuna visibile',
    sports: 'Pilates, nuoto, equitazione',
  };
}

export interface LegalDoc {
  id: string;
  type: string;
  number: string;
  country: string;
  expiry: string | null;
}

export function makeDocs(model: Model): LegalDoc[] {
  return [
    { id: 'doc1', type: "Carta d'Identità", number: 'CA00000AA', country: 'Italia', expiry: '2031-04-12' },
    { id: 'doc2', type: 'Passaporto', number: 'YA0000000', country: 'Italia', expiry: model.passportExpiry },
    { id: 'doc3', type: 'Visto Lavoro', number: 'VSD-88421', country: 'USA', expiry: model.visaExpiry },
    { id: 'doc4', type: 'Contratto Rappresentanza', number: 'CTR-2024-018', country: 'Italia', expiry: '2027-01-31' },
    { id: 'doc5', type: 'Tax Form (W-8BEN)', number: 'W8-2026-774', country: 'USA', expiry: '2027-12-31' },
  ];
}

export interface Contact {
  id: string;
  kind: 'personale' | 'estero' | 'emergenza' | 'agente';
  name: string;
  detail: string;
  phone: string;
  email: string;
}

export function makeContacts(): Contact[] {
  return [
    { id: 'ct1', kind: 'personale', name: 'Indirizzo personale', detail: 'Via Tortona 27, 20144 Milano', phone: '+39 340 123 4567', email: 'personal@example.com' },
    { id: 'ct2', kind: 'estero', name: 'Appoggio Parigi', detail: 'Apt. 12B, Rue de Rivoli 75001 Parigi', phone: '+33 6 12 34 56 78', email: 'stay@parisloft.fr' },
    { id: 'ct3', kind: 'emergenza', name: 'Contatto emergenza (madre)', detail: 'Claudia — parente', phone: '+39 335 987 6543', email: 'emergency@example.com' },
    { id: 'ct4', kind: 'agente', name: 'Booker di riferimento', detail: 'Giulia Sartori — MAISON NOVA', phone: '+39 02 555 0199', email: 'giulia@maisonnova.it' },
  ];
}

export interface BillingProfile {
  id: string;
  label: string;
  country: string;
  vat: string;
  address: string;
  terms: 'NET 30' | 'NET 60';
}

export function makeBilling(): BillingProfile[] {
  return [
    { id: 'bp1', label: 'P.IVA Italiana', country: 'Italia', vat: 'IT 01234567890', address: 'Via Tortona 27, 20144 Milano', terms: 'NET 30' },
    { id: 'bp2', label: 'Fatturazione estera (SRL)', country: 'Regno Unito', vat: 'GB 987654321', address: '12 Portland Rd, London W11', terms: 'NET 60' },
  ];
}

export type StatementType = 'work-day' | 'commission' | 'expense';

export interface StatementRow {
  id: string;
  date: string;
  type: StatementType;
  client: string;
  project: string;
  gross: number;
  commission: number;
  net: number;
  clientPaid: boolean;
  modelPaid: boolean;
}

export function makeStatement(): StatementRow[] {
  const rows: StatementRow[] = [
    { id: 'r1', date: '2026-11-12', type: 'work-day', client: 'Gucci', project: 'Sfilata SS26', gross: 4200, commission: 840, net: 3360, clientPaid: true, modelPaid: true },
    { id: 'r2', date: '2026-10-14', type: 'work-day', client: 'Max Mara', project: 'Campagna FW26', gross: 8500, commission: 1700, net: 6800, clientPaid: true, modelPaid: false },
    { id: 'r3', date: '2026-10-14', type: 'commission', client: 'Max Mara', project: 'Commissione agenzia 20%', gross: -1700, commission: 0, net: -1700, clientPaid: true, modelPaid: true },
    { id: 'r4', date: '2026-09-28', type: 'expense', client: 'MAISON NOVA', project: 'Volo + hotel casting Parigi', gross: 480, commission: 0, net: 480, clientPaid: true, modelPaid: false },
    { id: 'r5', date: '2026-08-22', type: 'work-day', client: 'Armani', project: 'Sfilata MS26', gross: 3800, commission: 760, net: 3040, clientPaid: false, modelPaid: false },
    { id: 'r6', date: '2026-08-10', type: 'work-day', client: 'Ferragamo', project: 'Showroom', gross: 1600, commission: 320, net: 1280, clientPaid: true, modelPaid: true },
  ];
  return rows;
}

export function fmtEuro(n: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n);
}

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  return Math.round((new Date(date).getTime() - Date.now()) / 86400000);
}
