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

## V3.2 official technology marks

The marquee identifies technologies used by ALVOREM. The permission decision applies to this independent consultancy portfolio, including its private preview. A downloadable file or the ability to mention a product in plain text does not establish a right to use its logo. The two displayed marks are unmodified, stored locally and served in equal 34 × 34 frames with their aspect ratios preserved. Other entries use the product name alone. No affiliation or certification is claimed.

Article 14 of the [EU Trade Mark Regulation](https://eur-lex.europa.eu/eli/reg/2017/1001/oj/eng) recognizes honest referential use to identify the proprietor's goods or services. The marquee uses accurate plain product names for that purpose. Artwork is included only where the relevant published policy supports the specific display.

| Technology | Official source and specific restriction | Official alternative or asset | Permission for the marquee |
| --- | --- | --- | --- |
| Microsoft Power BI | [Power Platform icon terms](https://learn.microsoft.com/en-us/power-platform/guidance/icons) limit the default grant to architecture diagrams, training materials and documentation. | Official Power BI SVG from that kit for the specified contexts. Product name in our marquee. | Request express Microsoft permission for the icon in this placement. |
| Tableau | [Salesforce trademark guidance](https://www.salesforce.com/company/legal/tmcusageguidelines/) generally requires specific written permission, and [Tableau site terms](https://www.tableau.com/tos) reserve the rights to its marks. | Ask Salesforce for the approved Tableau logo and dark-background variant. Product name in our marquee. | Written Salesforce permission or an applicable existing license. |
| Tableau Server | [Tableau site terms](https://www.tableau.com/tos) cover product marks too. No separate approved Tableau Server mark or portfolio license was verified. | Official [Tableau Server product name](https://www.tableau.com/products/server). Ask Salesforce to confirm which artwork, if any, it authorizes for this product. | Written Salesforce permission for the specific asset and placement. |
| Talend | [Qlik lists Talend](https://www.qlik.com/us/legal/trademarks), and its [logo policy](https://assets.qlik.com/image/upload/v1718726024/qlik/docs/Legal/Policies/qlik-logo-and-trademark-policy_qkhsg5.pdf) limits third-party logo use to authorized users. | Official [Talend product naming](https://www.qlik.com/us/products/qlik-talend-cloud). Ask Qlik for the correct legacy Talend artwork if the portfolio references the legacy product. | Written Qlik permission for commercial logo display. |
| Google BigQuery | [Google's brand guidance](https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/) requires a request to use product icons. The Cloud diagram library does not supply a general commercial-logo grant. | Official BigQuery icon in the [Cloud diagram library](https://cloud.google.com/icons) for technical depictions. Product name in our marquee. | Request asset approval through Google Partner Marketing Hub. |
| Google Cloud | [Google's service-provider guidance](https://partnermarketinghub.withgoogle.com/brands/google/use-cases/product-co-branding/) directs independent service providers to use factual plain text. | Official Google Cloud name in plain text. Google can supply approved artwork for a specifically authorized placement. | Request Google approval before adding its logo. |
| Microsoft SQL Server | [Microsoft brand guidelines](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks) require an express license for logos or product icons. | Official SQL Server imagery is shown on [Microsoft's SQL Server downloads page](https://www.microsoft.com/en-us/sql-server/sql-server-downloads). Product name in our marquee. | Request a Microsoft license for the chosen mark and placement. |
| Oracle | [Oracle's third-party logo rules](https://www.oracle.com/legal/logos/) require written authorization for the Oracle logo or O Tag. | Oracle provides approved logo artwork once authorized. Product name in our marquee. | Obtain Oracle's written authorization. |
| Python | The [Python Software Foundation FAQ](https://www.python.org/psf/trademarks-faq/) permits promotional reference to the language with its original mark and no implied affiliation. | Official standalone two-snakes [SVG](https://www.python.org/community/logos/). The local file matches the official download byte for byte. | No separate permission needed for this nominative use under the published terms. |
| Dataiku | The [Dataiku media kit](https://www.dataiku.com/company/media-kit) points to brand assets. The [website terms](https://www.dataiku.com/legal/dataiku-website/terms-of-service) reserve logo rights. Portfolio permission was not verified. | Dataiku's official media-kit assets after permission is confirmed. Product name in our marquee. | Confirm this specific commercial use with Dataiku before displaying its logo. |
| dbt | The [dbt trademark policy](https://www.getdbt.com/dbt-assets/dbt-trademark-guidelines) provides a commercial exception for authentic data-stack graphics with an equal-sized unaltered mark, another official logo, an accurate technical role and a non-affiliation statement. | Official standalone dbt symbol from the [brand kit](https://www.getdbt.com/brand-guidelines). The kit provides this symbol as PNG, and the local file matches byte for byte. | No separate permission under the data-stack exception while its published conditions are met. |
| Microsoft Excel | [Microsoft 365 trademark guidance](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/mscle/documents/presentations/FY26_Microsoft_365_trademark_guidelines.pdf) and [Microsoft permissions](https://www.microsoft.com/en-us/legal/intellectualproperty/copyright/permissions) distinguish the app icon from product name references. | Official Excel app icon from Microsoft product materials, subject to its license. Product name in our marquee. | Request express Microsoft permission for the app icon here. |

## Commercial email readiness

The domain's MX resolves to Google's `smtp.google.com`. Prior correspondence references `hello@alvorem.ro`. The connected mailbox is a different account, and a search for recent inbound delivery to the commercial address found no matches. Domain-level routing and historical correspondence do not establish current delivery to that mailbox or permission to send from it. Keep the address out of the lead UI until a mailbox owner or administrator verifies it.

The six demo CTAs preselect an allowlisted lead category, and Contact accepts the same validated inputs in both languages. The DEV handler validates, rate-limits and acknowledges test submissions without retaining the contents. Real delivery is an independent, approval-gated change.

Once the address is verified and delivery approved, use existing Google Workspace infrastructure if mailbox authorization and API access are available. Attach the delivery adapter only after same-origin, rate-limit, honeypot and schema validation. Use a vendor-authorized sender, the verified commercial mailbox as the sole recipient, and the validated lead email as Reply-To. Format the body as plain text, keep sensitive fields out of logs, and keep credentials in runtime secrets. Return success only after acceptance by the provider and retain the form entries when delivery fails. Test the adapter with a fake transport and confirm delivery to an owner-controlled mailbox on explicit approval. [Gmail API scope reference](https://developers.google.com/workspace/gmail/api/auth/scopes)
