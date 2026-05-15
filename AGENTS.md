# Agent Guide

## Product Intent

Revelio is a private, local-first symptom and food logger focused on IBS trigger discovery. The app must always prefer lower friction over richer data entry.

## Non-Negotiable UX Rules

- The home screen is optimized for one-tap logging.
- Keep the first screen focused on the actual logging controls.
- Quick actions save immediately with the current timestamp.
- Post-save actions must be lightweight: `Undo` and `Edit`.
- Food entry is the only multi-step flow.
- Editing happens after save, not before, except for food text confirmation.
- iPhone use is the primary target.

## Event Semantics

- `bowelMovement`: saved with `yes` or `no` to indicate diarrhea status for a specific bowel movement.
- `nausea`: occurrence only.
- `acneFlare`: occurrence only.
- `badSleep`: occurrence only, with optional multiple causes from:
  - `external factors`
  - `midnight toilet`
  - `nightmares`
  - `digestive issues`
- `food`: free-text note captured as close to the meal as possible.

## Architecture

- Keep the app static-host friendly.
- Keep storage local-first in `IndexedDB`.
- Avoid introducing a backend unless explicitly requested.
- CSV import/export must preserve food free text safely.
- Analytics must remain privacy-reviewed and limited to audience measurement only.
- PWA behavior is configured through `vite-plugin-pwa` in `vite.config.ts`.

## Files To Read First

- [docs/product-plan.md](/Users/kareem/code/revelio/docs/product-plan.md)
- [docs/privacy-analytics.md](/Users/kareem/code/revelio/docs/privacy-analytics.md)
- [public/privacy.html](/Users/kareem/code/revelio/public/privacy.html)
- [src/lib/types.ts](/Users/kareem/code/revelio/src/lib/types.ts)

## Delivery Priorities

1. Fast symptom logging.
2. Reliable local data.
3. Clear recent-food lookbacks.
4. Easy correction of mistakes.
5. Privacy-respectful deployment defaults.
