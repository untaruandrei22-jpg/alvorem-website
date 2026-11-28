# ALVOREM V4 commercial release plan

This runbook is for owner approval. V4 is built and evaluated only on the existing private DEV Worker. Production, DNS, Access and merge are separate release actions.

## Mailbox and DNS evidence

Read-only DNS observations on 28 November 2026

| Check | Observed | What still needs verification |
| --- | --- | --- |
| Workspace routing | MX points to `smtp.google.com.` | Inspect the `hello@alvorem.ro` object in Google Workspace Admin. Confirm whether it is a licensed active mailbox, group or alias, and which account may send as it. |
| Mailbox | Two historical messages matched `hello@alvorem.ro` in the connected Gmail account. The connected identity is a different account. | Confirm authorised access to the mailbox and receipt of the approved synthetic enquiry. MX and old correspondence do not establish mailbox operation. |
| SPF | No public apex TXT record beginning with `v=spf1` was observed. | Inventory all senders and have the domain owner approve an SPF record outside this DEV phase. Google-only example is `v=spf1 include:_spf.google.com ~all`, subject to the sender inventory. |
| DKIM | A public RSA key is present at `google._domainkey.alvorem.ro`. | Confirm signing is active in Workspace and verify `dkim=pass` and aligned domain on an approved message. |
| DMARC | `_dmarc.alvorem.ro` did not resolve in the public query. | Approve a monitored policy and reporting destination after SPF and DKIM verification. |
| Search Console | A Google verification TXT record exists. Its property and current owner were not verified. | Check the existing property with an authorised account. Do not add DNS or request indexing for DEV. |

[SPF](https://support.google.com/a/answer/10685031) · [DKIM](https://support.google.com/a/answer/174124) · [DMARC](https://support.google.com/a/answer/2466580) · [Search Console verification](https://support.google.com/webmasters/answer/9008080)

## Contact and approved live cutover

V4 uses the same-origin JSON route with a size cap, server validation, a honeypot, and the existing rate-limit binding. The DEV default simulates delivery locally without transmitting or retaining submitted values. Tests cover MIME construction, a fixed sender and recipient, validated client `Reply-To`, provider rejection, missing acknowledgement, and the preservation of form fields by the frontend after failure. The form clears only after the server confirms simulated validation or provider acceptance.

Prefer the existing Workspace tenant's Gmail API with a restricted OAuth client and the `gmail.send` scope for the confirmed sender. Use an organisation-owned, appropriately approved consent configuration rather than a shared password, mail-read scopes or domain-wide delegation. Use the developer console and secret manager to enter credentials securely. The Worker requires `B2B_GMAIL_CLIENT_ID`, `B2B_GMAIL_CLIENT_SECRET`, and `B2B_GMAIL_REFRESH_TOKEN` as server-side secret bindings. Store and revoke them in the owning account. Do not paste credentials into issues, chat, command history, source or logs.

After explicit approval for real sending, confirm which identity owns or is permitted to send as `hello@alvorem.ro`. Verify the licence, restrictions and costs of the existing Workspace configuration before provisioning anything. Authorise that identity, install its dedicated DEV secrets, and set `B2B_CONTACT_MODE=gmail` only on the private Worker. Submit one synthetic request to the approved mailbox. Check that Gmail returns a message ID, the mailbox receives it, reply targets the submitted address, and authentication headers are aligned. Check a controlled provider failure retains the form fields. Keep access private. Provider acceptance alone does not prove inbox delivery. The UI tells visitors when delivery is unconfirmed, and the adapter never retries a potentially accepted send automatically.

[Gmail API sending](https://developers.google.com/workspace/gmail/api/guides/sending) · [Gmail OAuth scopes](https://developers.google.com/workspace/gmail/api/auth/scopes)

## Legal review before public enablement

Review the EN/RO [privacy policy and legal details on DEV](https://alvorem-website-dev.untaruandrei22.workers.dev/privacy). These are drafts. Confirm the final registered PFA name, office, trade-register number, tax identification, effective public contact details, applicable VAT/authorisation/professional-body statements, and an operational email recipient. About remains anonymous. Approve the form data categories and purpose, the Article 6 basis for each audience, processor agreements and transfer safeguards, approved vendor log retention, enquiry retention and deletion handling, and how requests for GDPR rights are verified and answered.

There is no analytics or advertising integration in this candidate. On indexable locale routes, the language is carried by the URL. The private preview may remember a selected language in browser storage and depends on the existing Access authentication session. Review any Cloudflare settings or scripts served in production before applying the terminal-storage exception. If optional analytics or comparable storage is later added, assess opt-in and withdrawal before activation. The site introduces no online checkout, published prices or contractual acceptance workflow.

[GDPR Articles 6 and 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Law 365/2002, Article 5](https://anpc.ro/download/339/comert-electronic/60438/legea-nr-365-2002-privind-comertul-electronic.pdf) · [Law 506/2004, Article 4](https://legislatie.just.ro/Public/DetaliiDocument/56973) · [ANSPDCP](https://www.dataprotection.ro/)

## Runtime and indexability

| Setting | DEV now | Production at an approved release |
| --- | --- | --- |
| `B2B_SHOWROOM_DEV` | `1`, existing Worker | Unset. |
| `B2B_SHOWROOM_PUBLIC` | Unset | Set `1` only after final approval and the verified PFA configuration is in place. Otherwise the original public Coming Soon surface remains active. |
| `B2B_SHOWROOM_INDEX` | Unset | Start unset for smoke verification. Set `1` only at approved public cutover. |
| `B2B_LEGAL_PFA_NAME`, `B2B_LEGAL_ADDRESS`, `B2B_LEGAL_REGISTRATION`, `B2B_LEGAL_CUI`, `B2B_LEGAL_PHONE` | Unset, draft only | Verified publishable PFA details. |
| `B2B_LEGAL_ENQUIRY_RETENTION` | Unset | Approved positive number of days for enquiries that do not lead to contracts. |
| `B2B_CONTACT_MODE` | Unset, simulated | `gmail` only after the approved delivery test. Missing configuration fails closed. |
| Gmail secrets | Unset | Separate production secret bindings from the authorised sender. |
| `SHOWROOM_CONTACT_LIMIT` | Existing binding, 4 per 60 seconds | Dedicated production binding. Keep Cloudflare's verified visitor IP and ensure the route never falls back to a local limiter. |
| `B2B_GOOGLE_SITE_VERIFICATION` | Unset | Optional URL-prefix meta verification if required by the authorised Search Console property. Reuse verified ownership when available. |

English is served on unprefixed paths and Romanian on `/ro` paths. Metadata, canonical, reciprocal hreflang, Open Graph images and social titles are localized. Public structured data identifies the ALVOREM organisation and its consulting service without employer names, reviews or certifications. Robots and sitemap switch to public behavior only with the public host plus the index flag. The analytics-free release candidate keeps the existing design. The approved frontend uses a request nonce for Next and first-party scripts, allows inline CSS required by the existing chart layout, and denies cross-site form actions, object sources and framing.

Architecture assets - The official [Microsoft Power Platform kit](https://learn.microsoft.com/en-us/power-platform/guidance/icons) describes permitted diagram use. Its current ZIP did not contain Power BI, so the unchanged 48 px SVG came from the Microsoft Learn-linked [Fabric icon kit](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). The official [Google Cloud technical icon library](https://cloud.google.com/icons) publishes the unchanged BigQuery core product icon for diagrams. Both marks appear only beside labelled technical stages. Python and dbt retain the permissions noted in [the brand review](b2b-showroom-dev.md#v32-official-technology-marks). The homepage keeps plain names for restricted logo placements.

## Approved release sequence and rollback

1. Record the live production Worker version, deployment settings, bound domains and commit on the existing delivery pipeline. Retain a known-good build and an immutable source reference for the original ALVOREM concept, currently based on `25a5c1e9e8a27194499aedc2d5979f2ee7b38856`. Retain the original homepage, Coming Soon gate and design assets in Git. Confirm whether the existing Cloudflare Git integration deploys automatically on a `main` update.
2. Finish mailbox verification, real-delivery approval and test, data controller approval and operational retention. Obtain explicit founder approval to open and merge draft #86. Run required GitHub CI on the exact approved head, and recheck production host gating before merge. Use a single reviewable squash merge if the protected branch allows it. Do not alter DNS or Access during the merge. Preserve the record of the validated DEV commit in the PR.
3. At the separate production release, use the existing production Worker and its established domains. Stage the approved merge commit with the production bindings above. Leave public indexing off for initial smoke checks. Test both locale versions, assets, current HTTP/security headers, contact errors and a single approved synthetic delivery. Confirm legacy APIs are not exposed when showroom routing is active and confirm the old production concept is recoverable.
4. At approved indexing cutover, set the index flag, confirm self canonicals, bidirectional language links, robots, sitemap and JSON-LD on the actual public host. Verify Search Console ownership, submit the production sitemap and inspect Home, a localized route and a case study. Monitor initial delivery and indexing signals.
5. For functional rollback, turn off public/index flags or restore the known-good production Worker version and approved config. Verify Coming Soon/original concept and the Contact endpoint behavior immediately. If index had become public, confirm noindex/robots behavior on the restored surface and update Search Console as appropriate. Disable live contact if deliverability or privacy is affected, revoke affected credentials only as needed and retain investigation logs without form contents.
6. Keep `dev-b2b-showroom`, the separate DEV Worker, and its existing private Access policy for future changes. Restore original production only from the preserved commit or version. Keep DEV variables and mail credentials separate.
