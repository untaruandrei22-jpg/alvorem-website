# ALVOREM V4.5 commercial release gate

29 November 2026. Status: HOLD. Founder acceptance of design stands. A separate approval is required to activate the commercial site. Keep the public, indexing, DEV and live-mail settings disabled on the inactive production candidate.

## Release evidence

| Control | Evidence | Status |
| --- | --- | --- |
| Source | Draft PR #86 uses application/configuration baseline `05ed2105420c577e36875643ac822dc1f658f86b`. CI #116 and the earlier regression record support 160/160 passing. | Passed at baseline |
| Build | The clean baseline builds with OpenNext, including Next.js TypeScript checks. Production Wrangler dry-run completed with the self-reference, Images, ASSETS and limiter. It did not upload anything. | Passed |
| Active deployment | Authenticated pre/post readback confirmed the same deployment ID and `95b5a13c-47e3-477c-b109-6fc7d49285af` at 100%. Original version remains retrievable. | Passed. Rollback was not executed |
| Corrected inactive candidate | `edb112cf-cb0e-4cd1-bd85-0c250757a17f` was created from verified latest inactive source `995377a4-442a-4342-9ed6-fa38a0d2ff99`. Three ONRC-backed bindings were corrected. All 14 encrypted names/types and other bindings were retained. No candidate URL or traffic assignment. | Passed |
| Production mail | Owner's production OAuth probe passed token exchange with send-only scope using the local credentials. An external email from Workspace passed aligned SPF, DKIM and DMARC. | Credential exchange and domain authentication passed. Production Worker delivery is unverified |
| DEV contact | Hosted DEV served English and Romanian Contact through authenticated Access in simulation mode. Signed-out contact returned an Access 302. One authenticated synthetic submission returned HTTP 200 `preview_accepted` with `no-store` and `noindex`. | Passed. No email sent |
| Limiter | Authenticated inventory listed only the production and DEV Workers. DEV uses `86112802` and the inactive production candidate `86112803`, both 4/60 seconds. The active legacy production version has no rate-limit binding. | Passed for the observed account Worker inventory |
| Builds and Version URLs | Production Version URLs disabled by authenticated readback before and after the correction. The candidate has no routable version URL. Builds disabled per owner evidence; the build-trigger API denied this session access. | Version URLs verified. Independent Builds readback pending before merge or activation |
| Search | Search Console ownership verified earlier. Indexing and sitemap submission remain separate approval steps. | Verified ownership |

## Inactive-candidate correction procedure and evidence

1. In the authenticated Cloudflare account, read the deployment and both version records. Require the original version at 100%, production Version URLs off, and no alternate routable URLs for the inactive version. Confirm automatic Builds disabled. Verify the inactive source ID, application commit, resource bindings and all 14 secret **names and types**. Do not retrieve credentials or secret values.
2. Map the registered firm name, professional address and trade-register number directly from the ONRC resolution. The founder confirmed the address has not changed. Use the registration CUI for the tax identity comparison. Use private runtime inputs for corrected fields. Preserve the approved phone, retention, all credentials, legacy canary and control values. Leave the PDF itself outside Cloudflare and all identifying values outside GitHub and Notion.
3. Stage the correction as an upload-only version. Pin inherited bindings to the immutable inactive source via Cloudflare's Worker Version API where supported. If using Wrangler's `versions secret bulk`, first verify its actual source `versions/latest` is exactly `995377a4-442a-4342-9ed6-fa38a0d2ff99` and coordinate an exclusive change window. That command uses the latest **uploaded** version. Stop on a different source or any competing upload. Supply only the corrected legal fields through protected local input. Do not use the immediate-deploy secret or script-settings commands.
4. Read the new version by ID and compare all 14 encrypted binding names and types, the rate limiter, assets, compatibility settings and retained resources to the verified source. Verify zero assigned traffic, disabled Version URLs and no routable candidate URLs. Re-read deployments and confirm the original continues at 100%. Record version IDs and pass/fail only.
5. In the authenticated Cloudflare inventory, verify the distinct limiter namespaces. Confirm DEV simulation and run one synthetic submission through Access. The current DEV version remained at 100%, with no contact mode override before and after the test.

**Executed 29 November 2026.** Verified the immutable inactive version and checked `versions/latest` immediately before the version-only patch. The patch supplied three ONRC fields as encrypted bindings and left the other 11 secret entries untouched. Readback confirmed all 14 names/types, matching nonsecret bindings, assets and compatibility configuration, disabled production Version URLs, and unchanged active production deployment. No secret value was retrieved.

[Cloudflare version upload](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/subresources/versions/methods/create/) · [Cloudflare Worker Version API](https://developers.cloudflare.com/api/typescript/resources/workers/subresources/beta/subresources/workers/subresources/versions/methods/create/) · [Version URLs](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/) · [Rate limiting namespaces](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)

## CAEN Rev.3

The historical resolution records data processing as the principal activity. Apply the official ONRC conversion to the services actually offered and check the current ONRC certificate for registered and authorized scope before accepting paid work.

| Rev.2 from the resolution | Rev.3 relationship | Application to the offer |
| --- | --- | --- |
| 6311, principal | 6310 for the ordinary data processing/hosting activity. ONRC lists separate branches of 6311 with different codes for certain streaming or online distribution activities. | Data processing, reconciliation and reporting pipelines are plausible technical fits subject to the actual contract. |
| 6201 | 6210 | Bespoke development, dashboards with custom software and automation implementation. |
| 6203 | 6220 | IT administration and operations, such as maintaining BI infrastructure. The historical resolution did not separately list 6202, so standalone consultancy needs confirmation from the current authorized scope. |
| 6209 | 6290 | Other IT services where the delivered work fits the class. |
| 4791 | Split by actual retail goods and intermediation activity. | The retail activity is outside the showroom offer and should be mapped separately if retained. |

HG 788/2026, published in Monitorul Oficial I no. 835 on 1 October 2026, establishes a new six-month transition from entry into force. ONRC's older 18-month notice is historical. Use the current certificate or ONRC confirmation for actual authorization and update status. The conversion is a classification assessment and does not establish current registration, authorization, VAT treatment or eligibility for every European contract.

[ONRC correspondence table](https://www.onrc.ro/documente/anunturi/Corespondenta-CAEN-Rev.2-CAEN-Rev.3.pdf) · [ONRC Rev.3 classification](https://www.onrc.ro/documente/caen/Monitorul_Oficial_385_CAEN_Rev.3.pdf) · [HG 788/2026](https://legislatie.just.ro/Public/DetaliiDocument/314970)

## GDPR operating procedure

- The PFA owns the enquiry processing register and rights channel at `hello@alvorem.ro`. Record only thread reference, case status, legal basis, last meaningful contact, deadline and any documented exception. Weekly deadline reminders can support the monthly review. Delete unconverted enquiries by day 90 from last meaningful contact, including mailbox folders and authorized copies, subject to a documented legal hold or obligation. Keep business contracts and accounting records on their applicable schedules. No mailbox deletion was performed.
- Use the precontractual basis for necessary steps requested by an individual who would be the contracting party. Document legitimate-interest balancing for company representatives, abuse prevention and relevant security logs. Provide the applicable Article 13 information and a secure rights workflow. Log rights requests separately with restricted access, proportionate identity checks, one-month response deadline and minimal evidence. Maintain incident response and assess the 72-hour supervisory notice where applicable.
- Before release, keep private evidence of the owner-confirmed Workspace CDPA acceptance, the applicable Workspace plan, retention/holds including Vault if applicable, backups/deletion behavior, and restricted mailbox/OAuth access. The owner-confirmed Cloudflare self-service arrangement incorporates the vendor DPA. Record the applicable versions, processor/subprocessor list and transfer safeguards, and inspect actual Workers/Access logging, retention, exports, permissions and cookie behavior. Authenticated Cloudflare readback shows production Workers Logs and invocation logs are enabled with full sampling and persistence; traces are disabled. DEV Worker observability is disabled. Confirm effective retention, any exports, reviewer permissions and Access cookie behavior against account-specific settings. Vendor limits are not proof of account settings. Do not claim EU-only hosting or immediate deletion from vendor backups. Limit logs to fixed outcomes and statuses, without enquiry content or credentials.
- Review cross-border VAT/invoicing with the accountant. Obtain current ONRC evidence of authorized services. Keep the legal/privacy notice synchronized with actual retention, providers and safeguards. The commercial offer does not include online purchase or payment.

[GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Workspace CDPA](https://knowledge.workspace.google.com/admin/compliance/privacy-compliance-and-records-for-google-workspace-and-cloud-identity) · [Cloudflare GDPR and transfers](https://www.cloudflare.com/trust-hub/gdpr/) · [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) · [Access logs](https://developers.cloudflare.com/cloudflare-one/insights/logs/)

## Founder GO LIVE and rollback

**Approval required before executing any step in this section.**

1. Close the legal, GDPR account evidence, authenticated DEV smoke, and Cloudflare readback gates above. Record the corrected inactive version ID and exact source SHA. Confirm both the rollback version and original Git baseline remain retrievable. Reserve a launch window and capture the deployment ID, version percentages, existing routes and settings. Keep builds/Version URLs disabled and keep the private DEV separate.
2. Prepare an inactive release version with the approved identity and preserved secrets, `B2B_SHOWROOM_PUBLIC=1`, indexing unset or 0, DEV unset or 0, and the independently approved production contact setting. Public Contact requires real transport and fails closed without it. Do not activate until that configuration is authorized and checked. Preserve the existing production routes and host behavior. Approve any merge to `main` separately with auto-builds verified off.
3. From the confirmed `alvorem-website` Worker Deployments tab, execute the approved explicit version deployment at 100% using the exact release UUID. The equivalent CLI is `wrangler versions deploy <approved-release-uuid>@100% --name alvorem-website`. Do not use a general deploy command or “latest”. Verify the new version receives 100%. Smoke apex and www behavior, EN/RO Home / Showroom / About / Contact, six demo pages, legal/privacy, headers, robots, sitemap and legacy paths. Verify Contact by non-sending checks unless an additional real email is explicitly authorized.
4. After explicit indexing approval, upload and deploy an exact separately verified version enabling indexing. Verify reciprocal language alternates, canonical URLs, robots and public sitemap, then submit the sitemap in Search Console. Monitor errors and respect the separately approved email policy.
5. Roll back if traffic, identity, privacy, contact readiness, access or index controls differ from approval. For a live incident, select the known-good original version and roll back at 100%. CLI: `wrangler rollback 95b5a13c-47e3-477c-b109-6fc7d49285af --name alvorem-website`. Confirm the deployment list and old public content. Record the reason and time. Version rollback does not revert DNS, routes, builds, preview settings, search submissions or external data. If indexing already occurred, recheck robots/sitemap and address Search Console separately.

[Cloudflare rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
