import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { AgencySettings, Model, Package, PackageVote } from './types';
import { buildCastings, buildOptions } from './mock';
import { decorate } from './lookalike';

export function useModels() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: err } = await supabase.from('models').select('*').order('name');
      if (cancelled) return;
      if (err) {
        setError('Impossibile caricare le modelle dal database.');
        setLoading(false);
        return;
      }
      const rows = (data ?? []) as RawModel[];
      setModels(
        rows.map((r, i) =>
          decorate(
            {
              ...r,
              statusNote: r.status_note,
              heightCm: r.height_cm,
              motherAgency: r.mother_agency,
              videoUrl: r.video_url,
              passportExpiry: r.passport_expiry,
              visaExpiry: r.visa_expiry,
              photos: (r.photos as string[]) ?? [],
              polaroids: (r.polaroids as string[]) ?? [],
              sizes: (r.sizes as Model['sizes']) ?? { it: '', us: '', uk: '' },
              castings: buildCastings(r as unknown as Model),
              options: buildOptions(r as unknown as Model),
            } as Model,
            i,
          ),
        ),
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { models, loading, error };
}

interface RawModel {
  id: string;
  slug: string;
  name: string;
  division: Model['division'];
  status: Model['status'];
  status_note: string;
  city: string;
  mother_agency: string;
  height_cm: number;
  bust: number;
  waist: number;
  hips: number;
  shoe: string;
  eyes: string;
  hair: string;
  tags: string[];
  description: string;
  cover: string;
  photos: unknown;
  polaroids: unknown;
  video_url: string;
  instagram: string;
  tiktok: string;
  passport_expiry: string | null;
  visa_expiry: string | null;
  sizes: unknown;
}

export function useAgencySettings() {
  const [settings, setSettings] = useState<AgencySettings>({
    name: 'MAISON NOVA Management',
    city: 'Milano',
    logoText: 'NOVA',
    accentColor: '#111111',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from('agency_settings').select('*').eq('id', 1).maybeSingle();
      if (!cancelled && data) {
        setSettings({
          name: data.name,
          city: data.city,
          logoText: data.logo_text,
          accentColor: data.accent_color,
        });
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async (next: AgencySettings) => {
    setSettings(next);
    await supabase.from('agency_settings').upsert({ id: 1, ...next, updated_at: new Date().toISOString() });
  };

  return { settings, save, loading };
}

export async function fetchPackages(): Promise<Package[]> {
  const { data, error } = await supabase.from('packages').select('*').order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title,
    clientNote: r.client_note,
    modelIds: (r.model_ids as string[]) ?? [],
    createdAt: r.created_at,
  }));
}

export async function createPackage(p: Omit<Package, 'id' | 'createdAt'>): Promise<Package | null> {
  const { data, error } = await supabase
    .from('packages')
    .insert({ title: p.title, client_note: p.clientNote, model_ids: p.modelIds })
    .select()
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    title: data.title,
    clientNote: data.client_note,
    modelIds: (data.model_ids as string[]) ?? [],
    createdAt: data.created_at,
  };
}

export async function fetchVotes(packageId: string): Promise<PackageVote[]> {
  const { data, error } = await supabase.from('package_votes').select('*').eq('package_id', packageId);
  if (error) return [];
  return (data ?? []).map((r: any) => ({
    id: r.id,
    packageId: r.package_id,
    modelId: r.model_id,
    verdict: r.verdict,
    note: r.note,
  }));
}

export async function upsertVote(packageId: string, modelId: string, verdict: string, note: string): Promise<void> {
  await supabase
    .from('package_votes')
    .upsert(
      { package_id: packageId, model_id: modelId, verdict, note },
      { onConflict: 'package_id,model_id' },
    );
}
