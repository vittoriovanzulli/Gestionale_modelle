import type { Casting, Option, Model } from './types';

export function buildCastings(_model: Model): Casting[] {
  return [
    { client: 'Gucci', type: 'Sfilata SS26', date: '2026-11-12', outcome: 'confirmed' },
    { client: 'Prada', type: 'Casting show', date: '2026-10-30', outcome: 'option' },
    { client: 'Max Mara', type: 'Campagna FW26', date: '2026-10-14', outcome: 'confirmed' },
    { client: 'Bottega Veneta', type: 'Casting editoriale', date: '2026-09-28', outcome: 'canceled' },
    { client: 'Ferragamo', type: 'Showroom', date: '2026-09-10', outcome: 'option' },
    { client: 'Armani', type: 'Sfilata MS26', date: '2026-08-22', outcome: 'confirmed' },
  ];
}

export function buildOptions(_model: Model): Option[] {
  return [
    { rank: 1, client: 'Dior', project: 'Campagna Croisière', date: '2027-01-15' },
    { rank: 2, client: 'Vogue Italia', project: 'Editoriale Natale', date: '2026-12-28' },
    { rank: 3, client: 'Cosmopolitan', project: 'Copertina Febbraio', date: '2027-02-02' },
  ];
}
