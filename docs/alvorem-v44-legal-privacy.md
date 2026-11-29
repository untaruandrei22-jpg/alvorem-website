# V4.4 — Legal and privacy release gate

Status: owner approvals recorded 29 November 2026; DEV source review only. No public release, no live contact, no production configuration change. Design freeze remains in effect.

## Approved policies

- Publish only legally necessary provider/controller identification in the legal/privacy pages. The owner supplied the details privately and approved necessary disclosure. About stays anonymous. Do not copy the actual legal values into source, GitHub discussions, screenshots or logs. Configure the approved values via server-side runtime settings at a separately approved release.
- Unconverted business enquiries: maximum 90 calendar days from the last meaningful interaction, except where retention is necessary for a documented legal obligation or defence of legal rights. Contract, accounting and statutory records have separate applicable retention schedules.
- The PFA owner performs a monthly review and deletes expired enquiries. To meet the maximum, during each review also identify upcoming deadlines and arrange deletion by day 90 (rather than extending retention until the next monthly review). No automated deletion or access to the commercial mailbox was authorized or performed.
- GDPR rights contact: hello@alvorem.ro. The owner is responsible for handling requests.

## Operational checklist

1. Keep a restricted register of active enquiry threads, status, last meaningful interaction, retention deadline, and any documented exception. Avoid copying message bodies or unnecessary identifiers. Review the register monthly and schedule upcoming deletion dates privately. Do not use blanket age-based deletion: distinguish active negotiations, unconverted enquiries, contractual records, legal holds and unrelated email.
2. On each deletion deadline, verify no applicable hold, delete the relevant correspondence from inbox/sent/archive and any authorized local copies, and remove the relevant items from Trash where supported. Record only the minimum non-content evidence of deletion and any provider backup/retention limitations. Verify Google Vault or other retention rules before promising erasure.
3. For rights requests, log receipt date and deadline; proportionately verify identity where reasonably necessary, search relevant systems, assess applicable rights and exceptions, respond securely within one month under GDPR Article 12, and notify within that month if a permitted extension is necessary. Retain the minimum evidence of response. No automated decisions or newsletter use of the contact form.
4. For security incidents, contain and document the incident, assess notification obligations under GDPR Articles 33 and 34, including the 72-hour supervisory notification rule where applicable. Keep tokens and form content out of logs.
5. Document legitimate-interest assessment for business representative enquiries and abuse prevention, including necessity, balancing, minimization and right to object; use Article 6(1)(b) only for requested pre-contract steps where the individual is the prospective contracting party. Record the processing activities and access controls.

## Provider evidence and release blockers

Public vendor terms reviewed 29 November 2026: [Google Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum), [Google Workspace privacy compliance and records](https://knowledge.workspace.google.com/admin/compliance/privacy-compliance-and-records-for-google-workspace-and-cloud-identity), [Cloudflare Customer DPA](https://www.cloudflare.com/cloudflare-customer-dpa/), [Cloudflare SCCs](https://www.cloudflare.com/cloudflare-customer-scc/). These public documents establish available contractual terms, not evidence that the owner's particular accounts have accepted the applicable agreement.

- Verify and record applicable Google Workspace and Cloudflare contract/DPA versions, processor scope, subprocessors, international transfer mechanisms and relevant supplementary safeguards. Retain account-specific evidence privately. Verify operational and backup retention, actual Workers/Access logs and cookies on intended public release. The privacy notice must match actual settings; do not claim EU-only processing or automatic deletion.
- Verify current registered PFA details and authorized activities against ONRC documents and applicable tax status, including cross-border B2B obligations. Assess any additional authorization, VAT or pricing disclosures under applicable law. No prices or online orders are offered by the showroom; fees and applicable taxes are agreed in a written offer or contract.
- Verify the runtime legal settings B2B_LEGAL_PFA_NAME, B2B_LEGAL_ADDRESS, B2B_LEGAL_REGISTRATION, B2B_LEGAL_CUI, B2B_LEGAL_PHONE and B2B_LEGAL_ENQUIRY_RETENTION (approved value 90) on a controlled release, without disclosing their values in logs. The private DEV legal pages intentionally withhold actual identity values.
- Confirm the actual public legal/privacy pages, access from the footer and contact form, both language variants, and absence of identifying details from About or marketing pages. Validate content before public enablement. Consider limited search indexing of legal pages only if approved and consistent with access requirements.
- No production release approval, no merge. Confirm production build configuration, branch-control readback, rollback and separately approved production mail validation. External email authentication remains a separate verification. The successful DEV Gmail acceptance does not prove external deliverability.

References: [GDPR, Articles 5, 6, 12, 13, 28, 30, 32–34, 44–49](https://eur-lex.europa.eu/eli/reg/2016/679/oj); [Romanian Law 365/2002](https://www.adr.gov.ro/wp-content/uploads/2024/03/site_PCUe_LEGE-nr.-365-din-7-iunie-2002.pdf); [ANSPDCP](https://www.dataprotection.ro/). This record is a technical and operational preparation checklist, not a certification of legal compliance.
