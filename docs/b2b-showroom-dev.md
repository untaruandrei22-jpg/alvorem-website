# ALVOREM B2B showroom

## Development and review

The showroom lives on `dev-b2b-showroom` and uses the existing Next.js App Router. The development homepage links to six project routes under `/showroom/`. Each project has an interactive dashboard, source evidence, a business case and a reference architecture. The interface defaults to English and stores the chosen language in the browser.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `B2B_SHOWROOM_DEV=0` in the local environment and restart to review the original ALVOREM homepage on the same branch. A release-mode server requires `B2B_SHOWROOM_DEV=1` for the showroom. Both public domain names are explicitly denied by the showroom route guard. The original public-host handling remains in the root layout. Showroom pages set `noindex, nofollow`; use authenticated hosting for access control.

## Existing infrastructure

- The live response identifies Next.js and OpenNext, with Cloudflare in the HTTP path. The repository pins Next.js, React and the OpenNext Cloudflare adapter through its lockfile.
- Prior GitHub PRs show Cloudflare Worker Builds delivering branch and commit previews for the Worker `alvorem-website`. The repository tracks a PR validation workflow which runs lint, tests and a Next.js build. It has no tracked Wrangler configuration or GitHub production deployment step.
- Live Worker environment variables, branch control, route bindings and Access policy require Cloudflare dashboard access. These settings were unavailable in the review session. No DNS, Worker settings, secrets or production refs were changed.
- Review uses the isolated session preview. If a persistent Cloudflare preview is later authorized, use an access-protected Worker Preview with isolated bindings and set `B2B_SHOWROOM_DEV=1` there only. Verify the Access challenge before sharing a URL. A legacy Worker Version URL can share production bindings, and is unsuitable for this review.
- The branch uses a skip-build commit marker to avoid relying on the existing Cloudflare preview settings. Validate locally until the dedicated preview configuration is verified. `main` remains the base for evaluation.

## Demo contents and calculations

All six datasets are generated deterministically in `src/components/showroom/model.ts`. Each covers January to December 2025. The dashboard computes ratios from aggregates, keeps counts on the selected population, and distinguishes empty selections from measured zero values. The monthly trend follows all filters. The breakdown holds the period, status and matching threshold fixed while exposing the available segments for drill-down. Evidence tables display the same filtered records.

| Demo | Evidence grain | Chart measure |
| --- | --- | --- |
| Executive BI | Monthly market, channel and business-line sample | Net revenue |
| Procurement | Purchase order with supplier and receipt flag | Spend |
| Migration QA | Validation check, result and row counts | Row differences |
| Tableau and Talend monitoring | Job run with runtime and SLA | Failed runs |
| Supplier matching | Candidate pair with score and synthetic class label | Review workload |
| Financial reporting | Signed actual and budget line by cost centre | Budget variance |

Supplier matching normalises case, diacritics, legal suffixes and token order, then compares character bigrams. Candidates are supplied by the synthetic dataset. The demo evaluates a decision threshold and an illustrative review floor of 68. A real deployment would require candidate generation, calibrated rules and independent validation on approved data.

Dashboards run in the browser. They simulate selected Power BI, Tableau and Dataiku workflows and display their synthetic provenance next to the controls. The reference architectures show a possible delivery pattern. The demos use no live integrations, credentials, APIs, analytics trackers or customer data. The contact link opens a draft in the visitor's email client using the published ALVOREM address.

## Verification

```sh
npm run lint
npm test
npm run build
npm audit
```

The project tests cover dataset integrity, filter intersection, weighted margins, missing months, matching thresholds and signed budget variance. Browser review covers English and Romanian navigation, locale persistence, period/segment/status filters, drill-down, reset, evidence pagination and the matching threshold.

Next.js 16.4.6 and OpenNext Cloudflare 1.20.19 remediate inherited audit findings on this branch. The dependency audit found zero reported vulnerabilities at the time of review. The optimized client-reference manifests account for roughly 53 KB of gzip JS and 36 KB of gzip CSS for the home route, before shared framework/runtime chunks and fonts. This is a bundle inspection on the local build.

## Rollback and publication boundary

The existing homepage components, brand assets, legacy routes and APIs remain in the repository. Unset the showroom flag on a release-mode preview, or set it to zero and restart local development, to return to the original concept. The draft PR stays open for evaluation. Any future production switch requires a separate explicit decision about the public host gate, preview access, deployment and DNS.
