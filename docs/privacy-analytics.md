# Privacy-Friendly Analytics Notes

This app is intended to be deployable in the EU and Germany with a privacy-first posture. That means analytics must remain optional, minimal, transparent, and separately reviewable from the core product.

## Current Recommendation

Use Vercel Web Analytics if the app is hosted on Vercel, but keep the integration narrow:

- page views only
- no symptom or food data sent as analytics events
- query strings redacted before send
- clear disclosure in the privacy policy

## Recommended Deployment Shape

- Prefer a provider with no cookies and no cross-site profiling.
- Keep analytics limited to audience measurement and product improvement.
- Avoid ad-tech stacks and any analytics that build user profiles.
- Prefer country-level reporting over fine-grained geolocation.
- Disclose analytics in a privacy notice even if no cookie banner is used.

## Practical Options

### Chosen Option: Vercel Web Analytics

Pros:

- Native fit if the app is deployed on Vercel
- Cookie-free according to Vercel's docs
- Country, device, browser, and referrer reporting
- Minimal setup for a static Vite app

Tradeoff:

- Vercel still derives a daily visitor hash from the incoming request and may process geolocation and filtered URL data for aggregated reporting, so this still belongs in the privacy notice and should be reviewed for your exact deployment.

## Compliance Caveat

There is no blanket “privacy-safe analytics means no legal review needed” rule. Germany and the EU care about more than just cookies, and tracking technologies can still trigger privacy obligations even when no cookie banner is shown.

## Sources Reviewed On May 15, 2026

- BfDI states that information obtained through tracking technologies will regularly be relatable to individual users and that the processing of personal data must meet GDPR requirements: [BfDI cookies and tracking overview](https://www.bfdi.bund.de/DE/Buerger/Inhalte/Telemedien/Cookies.html)
- CNIL says audience-measurement tools may fall within a consent exemption only if the published conditions are met, and providers/site owners must document that analysis themselves: [CNIL audience measurement guidance](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)
- Vercel says Web Analytics stores anonymized data, does not use cookies, and identifies visitors with a request-derived hash that resets daily: [Vercel Web Analytics docs](https://vercel.com/docs/analytics)
- Vercel says recorded data points may include timestamp, URL, referrer, filtered query params, geolocation, OS, browser, and device type: [Vercel analytics privacy and compliance docs](https://vercel.com/docs/analytics/privacy-policy)
- Vercel documents official React and generic integration paths for `@vercel/analytics`, including `beforeSend` redaction hooks: [Vercel analytics package docs](https://vercel.com/docs/analytics/package)

## Recommendation For This Repo

For this repo, Vercel Analytics is the best operational fit if you deploy on Vercel. Keep it limited to anonymous audience measurement, redact query strings before sending, and do not send symptom or food data as custom analytics events.

This note is a product and engineering recommendation, not legal advice.

## Credits

Created by [Kareem](https://kareemo.dev/).
