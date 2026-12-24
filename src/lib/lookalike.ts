import type { Model, LookalikeResult } from './types';
import type { Casting, Option } from './types';

const BOOKERS = ['Giulia Sartori', 'Marco Bellini', 'Elena Vitale', 'Tommaso Riva'];
const UPDATED = ['2026-12-22', '2026-12-19', '2026-12-15', '2026-12-10', '2026-11-28'];
const WEIGHTS = [55, 58, 54, 50, 57, 62, 49, 59, 74, 78, 72, 76];
const CUPS = [1, 1, 2, 0, 1, 1, 0, 2, 0, 0, 1, 0]; // index into ['A','B','C','D']
const CUP_NAMES = ['A', 'B', 'C', 'D'];
const HAIR_LEN: Model['hairLength'][] = ['Lunghe', 'Lunghe', 'Lunghe', 'Medi', 'Lunghe', 'Lunghe', 'Lunghe', 'Lunghe', 'Medi', 'Corti', 'Corti', 'Medi'];
const TRAITS: Model['traits'][] = [
  { tattoos: true, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: true, piercings: true, scars: false, freckles: false, teeth: true, sport: false },
  { tattoos: false, piercings: false, scars: false, freckles: true, teeth: true, sport: true },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: true, piercings: false, scars: true, freckles: true, teeth: false, sport: false },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: false, piercings: true, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: true, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: true },
  { tattoos: false, piercings: false, scars: false, freckles: false, teeth: true, sport: false },
];

export function decorate(model: Model, index: number): Model {
  return {
    ...model,
    booker: BOOKERS[index % BOOKERS.length],
    lastUpdated: UPDATED[index % UPDATED.length],
    weightKg: WEIGHTS[index % WEIGHTS.length],
    cup: CUP_NAMES[CUPS[index % CUPS.length]],
    hairLength: HAIR_LEN[index % HAIR_LEN.length],
    traits: TRAITS[index % TRAITS.length],
  };
}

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

export interface LookalikePreset {
  name: string;
  emoji: string;
  whyFor: (m: Model) => string;
  scoreFor: (m: Model) => number;
}

export const LOOKALIKE_PRESETS: LookalikePreset[] = [
  {
    name: 'Look Editoriale Androgino',
    emoji: '◆',
    scoreFor: (m) => {
      let s = 58;
      if (m.tags.includes('Editorial')) s += 22;
      if (m.tags.includes('Runway')) s += 12;
      if (m.hairLength === 'Corti' || m.hairLength === 'Medi') s += 8;
      if (['Neri', 'Castano scuro', 'Grigi'].includes(m.eyes)) s += 6;
      return Math.min(98, s);
    },
    whyFor: (m) =>
      `Lineamenti ${m.tags.includes('Editorial') ? 'spigolosi e contemporanei' : 'morbidi ma versatili'}, sguardo ${m.eyes.toLowerCase()} intenso e proporzioni ${m.tags.includes('Runway') ? 'da passerella' : 'editoriali'}.`,
  },
  {
    name: 'Bellezza Mediterranea Classica',
    emoji: '●',
    scoreFor: (m) => {
      let s = 55;
      if (['Marroni', 'Neri'].includes(m.eyes)) s += 20;
      if (['Castano', 'Castano scuro', 'Nero'].some((h) => m.hair.startsWith(h))) s += 15;
      if (m.tags.includes('Beauty')) s += 12;
      return Math.min(98, s);
    },
    whyFor: (m) =>
      `Carnagione calda, capelli ${m.hair.toLowerCase()} e occhi ${m.eyes.toLowerCase()}: armonia classica da beauty e campagna.`,
  },
  {
    name: 'Viso Commercial Fresco',
    emoji: '○',
    scoreFor: (m) => {
      let s = 56;
      if (m.tags.includes('Commercial')) s += 24;
      if (m.traits.teeth) s += 10;
      if (m.traits.freckles) s += 8;
      if (m.tags.includes('Swimwear')) s += 5;
      return Math.min(98, s);
    },
    whyFor: (m) =>
      `Sorriso ${m.traits.teeth ? 'fresco e aperto' : 'discreto'}, ${m.traits.freckles ? 'lentiggini carismatiche' : 'pelle pulita'} e energia ${m.tags.includes('Commercial') ? 'commerciale autentica' : 'naturale'}.`,
  },
];

export function computeLookalike(preset: LookalikePreset, models: Model[]): LookalikeResult {
  const scores: LookalikeResult['scores'] = {};
  for (const m of models) {
    scores[m.id] = { pct: preset.scoreFor(m), why: preset.whyFor(m) };
  }
  return { presetName: preset.name, scores };
}
