export type Division = 'Women' | 'Men' | 'New Faces' | 'Direct';
export type Status = 'in-town' | 'on-option' | 'travelling' | 'available';
export type Verdict = 'shortlist' | 'maybe' | 'reject';
export type TraitKey = 'tattoos' | 'piercings' | 'scars' | 'freckles' | 'teeth' | 'sport';
export type TraitFilter = 'any' | 'yes' | 'no';

export interface Model {
  id: string;
  slug: string;
  name: string;
  division: Division;
  status: Status;
  statusNote: string;
  city: string;
  motherAgency: string;
  heightCm: number;
  bust: number;
  waist: number;
  hips: number;
  shoe: string;
  eyes: string;
  hair: string;
  tags: string[];
  description: string;
  cover: string;
  photos: string[];
  polaroids: string[];
  videoUrl: string;
  instagram: string;
  tiktok: string;
  passportExpiry: string | null;
  visaExpiry: string | null;
  sizes: { it: string; us: string; uk: string };
  castings: Casting[];
  options: Option[];
  booker: string;
  lastUpdated: string;
  weightKg: number;
  cup: string;
  hairLength: 'Corti' | 'Medi' | 'Lunghe';
  traits: { tattoos: boolean; piercings: boolean; scars: boolean; freckles: boolean; teeth: boolean; sport: boolean };
}

export interface Casting {
  client: string;
  type: string;
  date: string;
  outcome: 'confirmed' | 'option' | 'canceled';
}

export interface Option {
  rank: 1 | 2 | 3;
  client: string;
  project: string;
  date: string;
}

export interface Package {
  id: string;
  title: string;
  clientNote: string;
  modelIds: string[];
  createdAt: string;
}

export interface PackageVote {
  id: string;
  packageId: string;
  modelId: string;
  verdict: Verdict;
  note: string;
}

export interface AgencySettings {
  name: string;
  city: string;
  logoText: string;
  accentColor: string;
}

export interface FilterState {
  query: string;
  divisions: Division[];
  statuses: Status[];
  heightMin: number;
  heightMax: number;
  bustMin: number;
  bustMax: number;
  waistMin: number;
  waistMax: number;
  hipsMin: number;
  hipsMax: number;
  weightMin: number;
  weightMax: number;
  sizeMin: number;
  sizeMax: number;
  cupMin: number;
  cupMax: number;
  shoeMin: number;
  shoeMax: number;
  eyes: string[];
  hair: string[];
  hairLengths: string[];
  tags: string[];
  traits: Record<TraitKey, TraitFilter>;
  mineOnly: boolean;
  inTownOnly: boolean;
}

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  divisions: [],
  statuses: [],
  heightMin: 165,
  heightMax: 195,
  bustMin: 70,
  bustMax: 105,
  waistMin: 50,
  waistMax: 85,
  hipsMin: 80,
  hipsMax: 100,
  weightMin: 45,
  weightMax: 90,
  sizeMin: 34,
  sizeMax: 48,
  cupMin: 0,
  cupMax: 3,
  shoeMin: 36,
  shoeMax: 46,
  eyes: [],
  hair: [],
  hairLengths: [],
  tags: [],
  traits: { tattoos: 'any', piercings: 'any', scars: 'any', freckles: 'any', teeth: 'any', sport: 'any' },
  mineOnly: false,
  inTownOnly: false,
};

export const DIVISIONS: Division[] = ['Women', 'Men', 'New Faces', 'Direct'];
export const STATUSES: Status[] = ['in-town', 'on-option', 'travelling', 'available'];
export const ALL_TAGS = ['Runway', 'Editorial', 'Commercial', 'Beauty', 'Swimwear', 'New Faces'];
export const EYE_COLORS = ['Verdi', 'Azzurri', 'Marroni', 'Neri', 'Grigi'];
export const HAIR_COLORS = ['Castano', 'Biondo', 'Nero', 'Rossi', 'Castano scuro', 'Biondo cenere'];
export const HAIR_LENGTHS = ['Corti', 'Medi', 'Lunghe'];
export const CUPS = ['A', 'B', 'C', 'D'];
export const TRAIT_LABELS: Record<TraitKey, string> = {
  tattoos: 'Tatuaggi',
  piercings: 'Piercing',
  scars: 'Cicatrici',
  freckles: 'Lentiggini',
  teeth: 'Denti perfetti',
  sport: 'Sport / Skill',
};

export interface SavedSearch {
  id: string;
  name: string;
  filters: FilterState;
}

export interface ModelSet {
  id: string;
  name: string;
  modelIds: string[];
}

export interface LookalikeResult {
  presetName: string;
  scores: Record<string, { pct: number; why: string }>;
}

export const STATUS_LABELS: Record<Status, string> = {
  'in-town': 'In Town',
  'on-option': 'On Option',
  travelling: 'Travelling',
  available: 'Available',
};

export const CURRENT_USER = 'Giulia Sartori';
