# ALVOREM Phase 5 native review

The primary English and Romanian routes are Home, Solutions, Showroom, About and Contact. The existing audit, distribution, partnership, privacy and legal routes remain available. All seven demonstrations use the existing synthetic datasets.

## Artwork

`public/brand/phase5` contains standalone responsive WebP files and vector lockups. The four photographic scenes are original generated illustrations for this project. The Home and Solutions films are offline Blender renders of editable geometry in `scripts/render-phase5-flows.py`. The transparent flow illustrations sit over themed CSS studio lighting. Captions, controls, charts and call-to-action elements are native HTML and SVG.

The identical approved open-A path is used in each color variant. `scripts/phase5-brand.py` reproduces the SVG lockups with outlined lettering from Montserrat 500. The live inline logo uses the same path.

## Isolated review

Use Next.js with Node 24, `npm ci`, and the following environment values for build and runtime on the review project.

| Variable | Review value |
| --- | --- |
| B2B_SHOWROOM_DEV | 1 |
| B2B_SHOWROOM_UAT | 1 |
| B2B_SHOWROOM_INDEX | 0 |
| B2B_SHOWROOM_PUBLIC | 0 |
| B2B_PUBLIC_AUDIT_PRICE | 0 |
| B2B_CONTACT_MODE | preview |

The contact form validates fictional requests without email delivery. The ordinary call-request flow asks for a timezone and suitable intervals. No appointment is confirmed until the business replies. Cloudflare’s production configuration and the private UAT and external-invitation packages are managed separately.

Run `npm test` before deployment. The browser test is `tests/browser/phase5.mjs`, which uses Playwright and optional axe-core. Set `ALVOREM_PREVIEW_URL` to an isolated loopback or protected Vercel review URL. Browser screenshots cover each primary page, theme, language and viewport.

Production promotion requires explicit separate approval.
