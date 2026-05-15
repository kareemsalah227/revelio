# Revelio

Revelio is an iPhone-first PWA for fast IBS-related symptom and food logging. The app is designed to make symptom capture nearly frictionless so Kareem can spot patterns between foods and symptoms.

Production URL: [https://revelio.kareemo.dev/](https://revelio.kareemo.dev/)

## Core Product Rules

- Diarrhea is logged on every bowel movement as either `yes` or `no`.
- Nausea is logged only when it happens.
- Acne flare is logged only when it happens.
- Bad sleep is logged only when it happens and can include multiple causes.
- Food is free-text and optimized for iPhone dictation.
- Every quick action saves immediately with an automatic timestamp.
- Every saved log can be edited later, especially its timestamp.

## Stack

- `React`
- `TypeScript`
- `Vite`
- `Tailwind CSS`
- `vite-plugin-pwa`
- `IndexedDB` for local-first storage
- `CSV export/import` for backup and restore

## Local Development

```bash
npm install
npm run dev
```

## Production Analytics

Vercel Web Analytics is the recommended deployment default for this app when hosted on Vercel.

- See [docs/privacy-analytics.md](/Users/kareem/code/revelio/docs/privacy-analytics.md) before enabling tracking.
- The integration is intentionally limited to pageview-level analytics with URL redaction and no symptom or food data sent as analytics events.

## Credits

Created by [Kareem](https://kareemo.dev/).
