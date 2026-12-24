# Project memory

## Product intent & audience

- MVP of a cloud SaaS agency-management tool for fashion/modeling agencies (B2B, high fashion), positioned as a modern replacement for legacy systems like Netwalk (better editorial aesthetics + speed of use).
- Core users: bookers/agents; secondary: casting directors via shareable client-facing views.
- Implemented MVP scope: Models Browser (grid + advanced filters), model detail slide-over, Smart Packages with Casting View, AI WhatsApp parser (simulated), Settings for agency branding, Booking & Calendar as clickable placeholder for next sprint.
- Mock dataset of 12 models with realistic names and fashion placeholder photos (sourced from Pexels).
- Persistence via Supabase: packages, client votes/notes, and agency settings are saved; AI parsing is client-side simulation, not a real AI backend.

## Brand personality & voice

- Sophisticated, editorial, fast; deliberately avoids any "legacy accounting software" feel.
- Talent photography is the visual protagonist; UI stays quiet and supportive.
- Italian-language product copy (user communicates in Italian; UI labels in Italian).

## Visual design & UX direction

- Aesthetic inspired by Linear, Notion, Frame.io: minimalist, editorial, whitespace-driven.
- Palette: pure white background #FFFFFF, warm light-gray surfaces #F8F8F7, charcoal text #111111, thin borders #E5E5E5; dark floating action bar; accent color configurable per agency in Settings.
- Typography: Inter or Plus Jakarta Sans, clear hierarchy for names and measurements.
- Model photos in 3:4 composit ratio everywhere in grids/detail.
- Status badges color-coded: green = In Town (with city, e.g. "In Town - Milano"), amber = options ("Opzione 1").
- Left collapsible sidebar navigation: Models Browser, Smart Packages, Booking & Calendar, Settings; AI Co-Pilot as a quick dark button in the top bar.
- Interactions: hover reveals measurements on cards; multi-select checkboxes; floating bottom action bar ("Crea Smart Package", "Aggiungi Opzione", "Esporta Composit PDF" — printable composit); detail as slide-over with internal tabs (Portfolio & Media / Misure & Dettagli / Storico & Opzioni).
- Casting View: clean external layout with agency logo; voting actions Shortlist/Opzione, Forse, Scarta plus notes.
- AI Co-Pilot modal: paste WhatsApp text → simulated extraction of city, min height, tags → instantly filters the Models Browser.

## Decisions, constraints & rationale

- Framework: Vite + React, Tailwind, lucide-react icons only (per `.bolt/prompt` global instructions); `@/` path alias used for imports.
- Supabase chosen for persistence of packages, votes, and agency branding settings.
- No real composit PDF library — export implemented as a printable composit view.
- Icon substitution: lucide-react has no "Hair" icon; Scissors used instead.
- Document expiry (passport/visa) shown with alerts in model detail.
- Build and typecheck verified passing.

## Open questions & assumptions

- AI parsing is a simulation; real LLM/NLP integration is unaddressed.
- Booking & Calendar is a placeholder — full implementation is the next sprint.
- Auth/roles (booker vs casting director) not yet defined; Casting View currently assumes shareable link access. No authentication is in place yet; if added, keep credentials in secure storage (never in code or memory).
- Package link sharing mechanism (real public URLs vs copied internal links) needs validation.
- Photo placeholders from Pexels will need replacement with real agency assets in production.