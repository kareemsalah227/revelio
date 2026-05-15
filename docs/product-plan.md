# Revelio Product Plan

## Goal

Build a lightweight iPhone-first PWA that makes IBS symptom and food logging fast enough to use consistently, then helps surface recent-food context and basic symptom stats.

## Locked Requirements

### Platform

- Installable `PWA`
- Optimized for iPhone Safari and home-screen use

### Storage

- Local-first storage in browser `IndexedDB`
- `CSV export/import` for backup and restore
- No backend in v1

### Home Screen Actions

- `Diarrhea Yes`
- `Diarrhea No`
- `Nausea Yes`
- `Acne Flare Yes`
- `Bad Sleep Yes`
- `Log Food`

### Logging Rules

- Symptom quick actions save immediately with the current timestamp.
- After save, show a lightweight success state with `Undo` and `Edit`.
- `Edit` allows timestamp correction after save.
- Food uses a text area and explicit save for quick dictation plus manual correction.
- Bad sleep immediately saves, then asks for one or more causes.

### Bad Sleep Causes

- `external factors`
- `midnight toilet`
- `nightmares`
- `digestive issues`

### Insights

- Bowel movement counts and diarrhea rate
- Counts for nausea, acne flare, and bad sleep
- Foods logged yesterday
- Foods logged 2 days ago
- Foods linked to recent symptom windows within the previous 72 hours

## Technical Plan

1. Define a stable event schema.
2. Build a mobile-first home screen with compact, obvious action targets.
3. Implement persistent local storage and CSV transport.
4. Add recent history with edit/delete support.
5. Add lightweight insight views for quick lookbacks.
6. Use Vercel Web Analytics for pageview-level audience measurement and document privacy-safe deployment options.

## Out Of Scope For V1

- Custom symptoms
- Accounts and sync
- Clinical advice
- Heavy analytics or ML-based trigger detection
- Native-only device features beyond what a PWA can support

## Credits

Created by [Kareem](https://kareemo.dev/).
