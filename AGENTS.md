# Collaboration Notes

## Product

DNS Rollout Cockpit is a bilingual, local-first browser workbench for validating DNS changes against real public DNS-over-HTTPS resolvers before and during a cutover.

## Frontend design pass

- Target user: developers and small-team operators changing DNS without a paid observability suite.
- Aesthetic: daylight network operations blueprint with fluorescent status ink.
- Typography: Syne for product identity, DM Mono for records and controls.
- Tokens: paper `#f2f5ef`, ink `#15231f`, blue `#2563eb`, acid `#b9f23b`, green `#12b76a`.
- Layout: change rail + resolution matrix + gate inspector; no hero and no repeated card grid.
- Motion: restrained radar sweep, query spinner, and state transitions only.
- Accessibility: AA-oriented contrast, visible focus rings, native form controls, responsive table containment.

## Structure

- `src/main.tsx`: UI, persisted state, and DoH query orchestration.
- `src/dns.ts`: pure DNS normalization, comparison, and report helpers.
- `src/styles.css`: tokenized responsive visual system.
- `docs/`: beginner guide, preview, and demo assets.

Do not claim global coverage: the shipped app currently queries Cloudflare and Google. Preserve the honest error states and client-only data path.
