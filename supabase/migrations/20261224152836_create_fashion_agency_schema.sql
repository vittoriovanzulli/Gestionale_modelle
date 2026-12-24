/*
# Create fashion agency management schema

1. New Tables
- `models` — talent profiles: name, division, availability status, city, mother agency,
  body measurements (height, bust, waist, hips, shoe), eyes/hair color, custom tags,
  aesthetic description, photo galleries (book photos + polaroids/digitals), video link,
  social links, document expirations (passport/visa) and clothing sizes.
- `packages` — "Smart Packages": shareable client presentations with a title, an optional
  client note, and the list of selected model ids.
- `package_votes` — casting director votes per model inside a package (shortlist/maybe/reject + note).
- `agency_settings` — single-row agency branding (name, city, logo text, accent color).

2. Security
- Enable RLS on all four tables.
- Single-tenant app with no sign-in: policies allow `anon` + `authenticated` full CRUD
  (data is intentionally shared inside the agency account).
- Grant the same roles the privileges used by the app.

3. Notes
- 12 realistic seed models inserted idempotently (conflict on `slug` does nothing).
- Default agency settings row inserted with `ON CONFLICT DO NOTHING`.
*/

CREATE TABLE IF NOT EXISTS models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  division text NOT NULL,
  status text NOT NULL,
  status_note text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  mother_agency text NOT NULL DEFAULT '',
  height_cm int NOT NULL DEFAULT 0,
  bust int NOT NULL DEFAULT 0,
  waist int NOT NULL DEFAULT 0,
  hips int NOT NULL DEFAULT 0,
  shoe text NOT NULL DEFAULT '',
  eyes text NOT NULL DEFAULT '',
  hair text NOT NULL DEFAULT '',
  tags text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  cover text NOT NULL DEFAULT '',
  photos jsonb NOT NULL DEFAULT '[]',
  polaroids jsonb NOT NULL DEFAULT '[]',
  video_url text NOT NULL DEFAULT '',
  instagram text NOT NULL DEFAULT '',
  tiktok text NOT NULL DEFAULT '',
  passport_expiry date,
  visa_expiry date,
  sizes jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  client_note text NOT NULL DEFAULT '',
  model_ids jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS package_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  model_id uuid NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  verdict text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_id, model_id)
);

CREATE TABLE IF NOT EXISTS agency_settings (
  id int PRIMARY KEY DEFAULT 1,
  name text NOT NULL DEFAULT 'MAISON NOVA Management',
  city text NOT NULL DEFAULT 'Milano',
  logo_text text NOT NULL DEFAULT 'NOVA',
  accent_color text NOT NULL DEFAULT '#111111',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE models ENABLE ROW LEVEL SECURITY;
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON models TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON packages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON package_votes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON agency_settings TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_models" ON models;
CREATE POLICY "public_read_models" ON models FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_models" ON models;
CREATE POLICY "public_insert_models" ON models FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_models" ON models;
CREATE POLICY "public_update_models" ON models FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_models" ON models;
CREATE POLICY "public_delete_models" ON models FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_packages" ON packages;
CREATE POLICY "public_read_packages" ON packages FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_packages" ON packages;
CREATE POLICY "public_insert_packages" ON packages FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_packages" ON packages;
CREATE POLICY "public_update_packages" ON packages FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_packages" ON packages;
CREATE POLICY "public_delete_packages" ON packages FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_votes" ON package_votes;
CREATE POLICY "public_read_votes" ON package_votes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_votes" ON package_votes;
CREATE POLICY "public_insert_votes" ON package_votes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_votes" ON package_votes;
CREATE POLICY "public_update_votes" ON package_votes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_votes" ON package_votes;
CREATE POLICY "public_delete_votes" ON package_votes FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_settings" ON agency_settings;
CREATE POLICY "public_read_settings" ON agency_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_settings" ON agency_settings;
CREATE POLICY "public_insert_settings" ON agency_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_settings" ON agency_settings;
CREATE POLICY "public_update_settings" ON agency_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_settings" ON agency_settings;
CREATE POLICY "public_delete_settings" ON agency_settings FOR DELETE TO anon, authenticated USING (true);

INSERT INTO models (slug, name, division, status, status_note, city, mother_agency, height_cm, bust, waist, hips, shoe, eyes, hair, tags, description, cover, photos, polaroids, video_url, instagram, tiktok, passport_expiry, visa_expiry, sizes) VALUES
('alessia-moretti', 'Alessia Moretti', 'Women', 'in-town', 'In Town - Milano', 'Milano', 'MAISON NOVA', 178, 82, 60, 89, '39', 'Verdi', 'Castano', ARRAY['Runway','Editorial','Beauty'], 'Look editoriale scandinavo-italiano, portamento sfilata impeccabile, visaggio forte e moderno.', 'https://images.pexels.com/photos/7945547/pexels-photo-7945547.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/26448305/pexels-photo-26448305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/38290948/pexels-photo-38290948.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/25194063/pexels-photo-25194063.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/31823166/pexels-photo-31823166.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/1552542/pexels-photo-1552542.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/3979997/pexels-photo-3979997.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'alessia.moretti', 'alessiamodel', '2028-05-14', '2027-09-30', '{"it":"42","us":"6","uk":"10"}'::jsonb),
('sofia-lindqvist', 'Sofia Lindqvist', 'Women', 'on-option', 'Opzione 1 - Dior', 'Milano', 'Stockholm Elite Mgmt', 180, 81, 59, 90, '40', 'Azzurri', 'Biondo', ARRAY['Runway','Beauty'], 'Bionda nordica con occhi chiari, fisica longilinea, ideale beauty e alta sartoria.', 'https://images.pexels.com/photos/7778888/pexels-photo-7778888.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/41398116/pexels-photo-41398116.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/20054066/pexels-photo-20054066.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/17228223/pexels-photo-17228223.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/5588072/pexels-photo-5588072.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/3996334/pexels-photo-3996334.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'sofia.lindqvist', 'sofialindq', '2027-11-02', NULL, '{"it":"40","us":"4","uk":"8"}'::jsonb),
('camila-reyes', 'Camila Reyes', 'Women', 'travelling', 'Travelling - Parigi', 'Parigi', 'Karizin São Paulo', 176, 84, 61, 90, '39', 'Marroni', 'Castano scuro', ARRAY['Commercial','Swimwear'], 'Soleil latino, sorriso caldo e commerciale, fisica atletica perfetta per swimwear e campagne summer.', 'https://images.pexels.com/photos/33847264/pexels-photo-33847264.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/10356436/pexels-photo-10356436.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/41653564/pexels-photo-41653564.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/20054066/pexels-photo-20054066.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/6774274/pexels-photo-6774274.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/27542919/pexels-photo-27542919.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'camila.reyes', 'camilareysoff', '2026-11-30', '2027-02-15', '{"it":"42","us":"6","uk":"10"}'::jsonb),
('yuki-tanaka', 'Yuki Tanaka', 'New Faces', 'available', 'Available', 'Tokyo', 'Seed Tokyo', 174, 78, 58, 86, '38', 'Neri', 'Nero', ARRAY['Beauty','Editorial'], 'Nuovo volto, occhi neri intensi, androgino e contemporaneo. Alta potenzialità editoriale.', 'https://images.pexels.com/photos/22742255/pexels-photo-22742255.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/33134254/pexels-photo-33134254.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/16575460/pexels-photo-16575460.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/20483654/pexels-photo-20483654.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/5587978/pexels-photo-5587978.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/7520590/pexels-photo-7520590.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'yuki.tnk', 'yukitanaka', '2029-01-20', '2027-06-11', '{"it":"38","us":"2","uk":"6"}'::jsonb),
('lena-kowalski', 'Lena Kowalski', 'Women', 'in-town', 'In Town - Milano', 'Milano', 'Hush Warsaw', 179, 80, 59, 88, '40', 'Azzurri', 'Biondo cenere', ARRAY['Runway','Commercial'], 'Eleganza slava, camminata decisa, doppia anima runway/commercial molto richiesta.', 'https://images.pexels.com/photos/987577/pexels-photo-987577.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/14048053/pexels-photo-14048053.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/38290951/pexels-photo-38290951.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/34921744/pexels-photo-34921744.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/1552542/pexels-photo-1552542.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/4192879/pexels-photo-4192879.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'lena.kowalski', 'lenakow', '2028-03-08', NULL, '{"it":"40","us":"4","uk":"8"}'::jsonb),
('zoe-laurent', 'Zoe Laurent', 'Direct', 'on-option', 'Opzione 2 - Vogue IT', 'Milano', 'Direct (Maison Nova)', 177, 82, 60, 89, '39', 'Verdi', 'Rossi', ARRAY['Editorial','Beauty'], 'Capelli rossi rari, pelle di porcellana, volto da copertina. Booking diretto, nessuna madre agenzia.', 'https://images.pexels.com/photos/39168902/pexels-photo-39168902.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/19222076/pexels-photo-19222076.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/7778888/pexels-photo-7778888.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/34519168/pexels-photo-34519168.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/3996334/pexels-photo-3996334.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/3979997/pexels-photo-3979997.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'zoe.laurent', 'zoelaurent', '2027-08-19', '2027-08-05', '{"it":"42","us":"6","uk":"10"}'::jsonb),
('maja-novak', 'Maja Novak', 'New Faces', 'available', 'Available', 'Milano', 'Braun Prague', 181, 79, 58, 87, '40', 'Grigi', 'Castano', ARRAY['Runway','New Faces'], 'Sfilata pura: spalle non larghe ma linea dritta, altezza 181, cresciuta di 3cm nell ultimo anno.', 'https://images.pexels.com/photos/3378893/pexels-photo-3378893.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/22742255/pexels-photo-22742255.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/16297726/pexels-photo-16297726.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/16575460/pexels-photo-16575460.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/5587978/pexels-photo-5587978.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/5588072/pexels-photo-5588072.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'maja.novak', 'majanvk', '2030-02-11', NULL, '{"it":"38","us":"2","uk":"6"}'::jsonb),
('ines-fernandez', 'Ines Fernandez', 'Women', 'travelling', 'Travelling - New York', 'New York', 'View Madrid', 175, 83, 60, 91, '39', 'Marroni', 'Castano', ARRAY['Swimwear','Commercial'], 'Fisica equilibriata, curve armoniose, forte richiesta per beachwear e lingerie a New York.', 'https://images.pexels.com/photos/19445633/pexels-photo-19445633.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/41653564/pexels-photo-41653564.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/10356436/pexels-photo-10356436.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/31823166/pexels-photo-31823166.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/6774274/pexels-photo-6774274.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/7520590/pexels-photo-7520590.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'ines.fernandez', 'inesfdez', '2027-04-25', '2027-05-30', '{"it":"42","us":"6","uk":"10"}'::jsonb),
('nikolai-petrov', 'Nikolai Petrov', 'Men', 'in-town', 'In Town - Milano', 'Milano', 'MAISON NOVA', 188, 96, 76, 92, '43', 'Azzurri', 'Biondo', ARRAY['Runway','Commercial'], 'Biondo est europeo, spalle larghe, sartoria e commercial doppia guida.', 'https://images.pexels.com/photos/31589335/pexels-photo-31589335.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/39915457/pexels-photo-39915457.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/10482937/pexels-photo-10482937.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/6454667/pexels-photo-6454667.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/3938465/pexels-photo-3938465.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/10690912/pexels-photo-10690912.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'nikolai.petrov', 'nikpetrov', '2028-09-01', NULL, '{"it":"48","us":"38","uk":"38"}'::jsonb),
('adama-diallo', 'Adama Diallo', 'Men', 'on-option', 'Opzione 1 - Prada', 'Milano', 'Premium Lagos', 189, 98, 78, 94, '44', 'Marrone scuro', 'Nero', ARRAY['Runway','Editorial'], 'Presenza scenica unica, pelle luminosa, finale sfilata perfetto. Richiesto per show black-tie.', 'https://images.pexels.com/photos/37577489/pexels-photo-37577489.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/40546184/pexels-photo-40546184.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/16762656/pexels-photo-16762656.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/3938465/pexels-photo-3938465.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/10690912/pexels-photo-10690912.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/27542919/pexels-photo-27542919.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'adama.diallo', 'adamadl', '2027-12-05', '2027-03-22', '{"it":"50","us":"40","uk":"40"}'::jsonb),
('luca-bianchi', 'Luca Bianchi', 'New Faces', 'available', 'Available', 'Milano', 'MAISON NOVA', 186, 94, 75, 91, '43', 'Verdi', 'Castano', ARRAY['Commercial','New Faces','Beauty'], 'Nuovo volto italiano, sorriso commerciale, ottimo per e-commerce e catalogo premium.', 'https://images.pexels.com/photos/10482937/pexels-photo-10482937.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/6454667/pexels-photo-6454667.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/31589335/pexels-photo-31589335.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/27460861/pexels-photo-27460861.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/3938465/pexels-photo-3938465.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/4192879/pexels-photo-4192879.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'luca.bianchi', 'lucabianchi', '2029-07-17', NULL, '{"it":"48","us":"38","uk":"38"}'::jsonb),
('theo-marchand', 'Theo Marchand', 'Direct', 'in-town', 'In Town - Milano', 'Milano', 'Direct (Maison Nova)', 187, 95, 77, 92, '43', 'Verdi', 'Castano scuro', ARRAY['Editorial','Runway'], 'Francese dal taglio netto, barba curata, forte carattere editoriale. Booking diretto.', 'https://images.pexels.com/photos/27460861/pexels-photo-27460861.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800', '["https://images.pexels.com/photos/40546184/pexels-photo-40546184.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/27460861/pexels-photo-27460861.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800","https://images.pexels.com/photos/16762656/pexels-photo-16762656.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=800"]'::jsonb, '["https://images.pexels.com/photos/10690912/pexels-photo-10690912.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640","https://images.pexels.com/photos/3938465/pexels-photo-3938465.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=480&h=640"]'::jsonb, 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', 'theo.marchand', 'theomrch', '2028-01-09', '2027-10-12', '{"it":"48","us":"38","uk":"38"}'::jsonb)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO agency_settings (id, name, city, logo_text, accent_color)
VALUES (1, 'MAISON NOVA Management', 'Milano', 'NOVA', '#111111')
ON CONFLICT (id) DO NOTHING;
