# ALVOREM B2B showroom

## Development and review

The showroom lives on `dev-b2b-showroom` and uses the existing Next.js App Router. The primary destinations are `/`, `/showroom`, `/about` and `/contact`. Home and Showroom link to the same six case studies at `/showroom/[project]`. Each case has an interactive dashboard, source evidence, a business case and a reference architecture. The interface defaults to English and stores the chosen language in the browser.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `B2B_SHOWROOM_DEV=0` in the local environment and restart to review the original ALVOREM homepage on the same branch. A release-mode server requires `B2B_SHOWROOM_DEV=1` for the showroom. Both public domain names are explicitly denied by the showroom route guard. The original public-host handling remains in the root layout. Showroom pages set `noindex, nofollow`; use authenticated hosting for access control.

## DEV hosting and contact

The showroom uses a dedicated Cloudflare Worker, `alvorem-website-dev`, under the existing hostname `alvorem-website-dev.untaruandrei22.workers.dev`. Cloudflare Access covers all traffic to that Worker. Version URLs are disabled. The DEV Wrangler config lives in `infra/showroom-dev`, outside the checked-in defaults used by other hosts. A guarded, explicit deployment is required to update the DEV Worker.

The DEV Worker routes the four pages, six case studies and `POST /api/showroom-contact`. The submit endpoint requires a same-origin JSON request and caps the request body at 16 KiB. It checks required fields, allowed service and workload choices, and a honeypot. Cloudflare's Worker rate limiting binding allows four attempts per 60 seconds per connecting IP and Cloudflare location. Local Next.js runs use an in-memory substitute. A successful DEV validation does not store form content, send mail or enqueue delivery.

On 28 November 2026, the domain MX pointed to Google and historical Gmail metadata showed correspondence to and from the designated commercial address. This evidence does not verify current mailbox access or a server-side sending credential. Delivery remains disabled in DEV.

## Technology references

The carousel identifies technologies used in the data stack. It has a pause control, pauses on hover and displays a stationary list with reduced motion. The official [Python symbol](https://www.python.org/community/logos/) and [dbt symbol](https://www.getdbt.com/brand-guidelines) are sourced from the providers. The dbt trademark policy permits accurate data-stack graphics under its stated conditions. Other names use regular text until an applicable logo authorization is verified. The site attributes the trademarks and states ALVOREM's independence.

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

Dashboards run in the browser. They simulate selected Power BI, Tableau and Dataiku workflows and display their synthetic provenance next to the controls. The reference architectures show a possible delivery pattern. The demos use no live integrations, credentials, APIs, analytics trackers or customer data. The Contact page is a protected DEV validation form.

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

## V3 technology references

The marquee represents technologies used in the independent consultancy's work. The assets are served locally, and the display includes attribution and a statement of independence.

| Technology | Display | Official basis |
| --- | --- | --- |
| Microsoft Power BI | Name | [Microsoft brand guidelines](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks) and the [Power Platform icon terms](https://learn.microsoft.com/en-us/power-platform/guidance/icons). The latter permits architecture diagrams, documentation and training within its scope. |
| Microsoft SQL Server | Name | [Microsoft brand guidelines](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks). A logo grant for this use has not been verified. |
| Microsoft Excel | Name | [Microsoft 365 trademark guidelines](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/mscle/documents/presentations/Microsoft_365_trademark_guidelines_2024_.pdf) and [Microsoft permissions](https://www.microsoft.com/en-us/legal/intellectualproperty/copyright/permissions). |
| Tableau, Tableau Server | Names | [Salesforce trademark guidelines](https://www.salesforce.com/company/legal/tmcusageguidelines/) and [Tableau terms](https://www.tableau.com/tos). |
| Talend | Name | [Qlik trademarks](https://www.qlik.com/us/legal/trademarks) and [Qlik logo policy](https://assets.qlik.com/image/upload/v1718726024/qlik/docs/Legal/Policies/qlik-logo-and-trademark-policy_qkhsg5.pdf). |
| Google BigQuery, Google Cloud | Names | [Google brand guidance](https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/) and the [Cloud diagram icon library](https://cloud.google.com/icons). Commercial marquee use of the icons requires permission. |
| Oracle | Name | [Oracle third-party logo guidelines](https://www.oracle.com/legal/logos/) require written authorization for the logo. |
| Python | Official standalone mark, unaltered | [Python trademark policy](https://www.python.org/psf/trademarks/) and [official mark assets](https://www.python.org/community/logos/). The marque identifies the Python language. |
| Dataiku | Name | [Dataiku media kit](https://www.dataiku.com/company/media-kit) and [Dataiku terms](https://www.dataiku.com/legal/dataiku-website/terms-of-service). Promotion rights for this use were not verified. |
| dbt | Official mark | [dbt Labs trademark policy](https://www.getdbt.com/dbt-assets/dbt-trademark-guidelines), data-stack graphic exception. Display the authentic product role, same-sized logo frames and the non-affiliation statement together. |

## Commercial email readiness

The domain's MX resolves to Google's `smtp.google.com`. Prior correspondence references `hello@alvorem.ro`. The connected mailbox is a different account, and a search for recent inbound delivery to the commercial address found no matches. Domain-level routing and historical correspondence do not establish current delivery to that mailbox or permission to send from it. Keep the address out of the lead UI until a mailbox owner or administrator verifies it.

The six demo CTAs preselect an allowlisted lead category, and Contact accepts the same validated inputs in both languages. The DEV handler validates, rate-limits and acknowledges test submissions without retaining the contents. Real delivery is an independent, approval-gated change.

Once the address is verified and delivery approved, use existing Google Workspace infrastructure if mailbox authorization and API access are available. Attach the delivery adapter only after same-origin, rate-limit, honeypot and schema validation. Use a vendor-authorized sender, the verified commercial mailbox as the sole recipient, and the validated lead email as Reply-To. Format the body as plain text, keep sensitive fields out of logs, and keep credentials in runtime secrets. Return success only after acceptance by the provider and retain the form entries when delivery fails. Test the adapter with a fake transport and confirm delivery to an owner-controlled mailbox on explicit approval. [Gmail API scope reference](https://developers.google.com/workspace/gmail/api/auth/scopes)
