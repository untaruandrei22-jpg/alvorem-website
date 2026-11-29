# ALVOREM V4.2 commercial activation

V4.1 passed Founder Acceptance and its design is frozen. This record covers operational preparation. The prevailing [production and rollback plan](alvorem-v4-launch.md) applies after the approvals below. The private Worker serves V4.1 and the form simulates delivery.

## Read-only evidence

| Check | Observation | Outstanding confirmation |
| --- | --- | --- |
| Workspace routing | Public MX is `1 smtp.google.com.`. Google Admin shows Gmail ON for everyone in the ALVOREM Workspace tenant. | Inventory any non-Google outbound senders before approving SPF. |
| Mailbox | Directory shows `hello@alvorem.ro` as an active Workspace user with email usage. Its authenticated Gmail Inbox opens and contains existing messages. | Verify a synthetic Contact submission reaches this inbox after explicit approval. |
| SPF | Apex TXT contained a Google verification value and no SPF record. | Confirm whether Workspace is the sole legitimate sender. |
| DKIM | Workspace Admin reports “Authenticating email with DKIM” for `alvorem.ro`, using `google._domainkey`. DNS publishes a key at that selector. | Check the actual signature on an approved message if the recipient exposes authentication headers. |
| DMARC | `_dmarc.alvorem.ro` returned NXDOMAIN. | Choose and approve a reporting mailbox or omit aggregate reports until one is approved. |
| Search Console | The `alvorem.ro` Domain property is visible under `hello@alvorem.ro`. Search Console auto-verified ownership using the existing DNS record. | Submit the sitemap or request indexing only after approval for GO LIVE. |

## Outbound sender inventory

Google Workspace is the only mail sender identified so far. The ALVOREM organisation's Gmail routing settings show no configured outbound gateway or SMTP relay and no enabled outbound routing rule. The original website uses visitor-side `mailto:` links. Its Contact API sends HTTPS lead events to a configurable `CONTACT_WEBHOOK_URL`. The source does not reveal the live destination or whether it relays email. The ALVO backend repository has no indexed matches for that lead event or the SMTP and Resend terms checked. The live webhook and any external account-level integrations still need confirmation before claiming Workspace is the only authorised sender. Keep the SPF and DMARC proposals pending and preserve MX, DKIM and verification records.

## DNS proposal for approval

| Type and name | Proposed value | Precondition |
| --- | --- | --- |
| TXT at `@` | `v=spf1 include:_spf.google.com ~all` | Only if Workspace is the sole authorised sender. Otherwise compose a single record covering the full inventory. Keep the existing verification TXT. |
| TXT at `google._domainkey` | Preserve the existing public key | The selector matches Admin and signing is active. Keep the current key unless there is a verified mismatch or a separately approved rotation. |
| TXT at `_dmarc` | `v=DMARC1; p=none` | Start with `p=none` after SPF and DKIM configuration. Add `rua` only for an approved, monitored destination. Review passing legitimate streams before any enforcement change. |

Leave MX unchanged while verifying the existing Workspace configuration. Record current values before an approved change. Check authoritative DNS and an independent resolver afterwards. For recipient-side authentication, validate aligned SPF or DKIM and `dmarc=pass` after DNS is published and propagated. If a same-mailbox test lacks authentication headers, record receipt and Reply-To separately and defer external deliverability validation until a separate approved destination is available.

[Google Workspace email authentication](https://knowledge.workspace.google.com/admin/security/troubleshoot-spf-issues) · [Email Log Search](https://knowledge.workspace.google.com/admin/support/troubleshooting/find-messages-with-email-log-search) · [Search Console ownership](https://support.google.com/webmasters/answer/9008080)

## DEV mail incident and diagnostics

The owner's single approved synthetic submission returned the existing “We could not confirm delivery” message and retained the form values. A scoped search in the commercial Gmail inbox found no matching message. That search does not establish whether Gmail accepted the request. The old form uses the same message for several failures, and the old server code discards exception details and upstream results. The original OAuth/Gmail outcome and the exact cause cannot be reconstructed from that evidence.

Cloudflare settings confirmed that the DEV Worker had live mode enabled, three Gmail secret bindings and a rate limiter. This proves the configured binding names and types, but it does not prove their values were accepted by Google or available to the request handler. The DEV setting `B2B_CONTACT_MODE=gmail` was removed. A Cloudflare settings readback confirmed simulation, and checked that the secrets, rate limiter, DEV flag and disabled preview URLs were preserved. No new email was sent.

The diagnostic code reads the mode and Gmail secrets from the Cloudflare runtime context. In DEV, the `showroom_contact_diagnostic` event contains only stage, category, fixed reason and numeric upstream HTTP status when available. It distinguishes missing runtime configuration, local rate limiting, OAuth and Gmail quota errors, authorization failures, timeouts, failed delivery and invalid provider responses. Browser feedback remains unchanged. The code never writes provider bodies, contact fields, credentials, tokens or message IDs to its logs.

After deploying the diagnostic build to the protected Worker, temporarily set `B2B_CONTACT_MODE=oauth-check` in DEV only. A valid synthetic submission then exchanges the refresh token using the Worker bindings and uses simulated confirmation without calling Gmail Send. On failure, inspect the fixed server-side event. Remove the flag after the check. A successful token exchange confirms the grant works but cannot establish whether the earlier Gmail Send call succeeded. Further live sends require explicit approval.

Local verification passed 158 tests, including 19 new cases using stubbed provider responses or local handler diagnostics. Lint, TypeScript through the Next.js build, OpenNext and the Wrangler dry-run passed. The diagnostic build is pending deployment to the DEV Worker.

[Google server-side authorization](https://developers.google.com/workspace/gmail/api/auth/web-server) · [Gmail API error handling](https://developers.google.com/workspace/gmail/api/guides/handle-errors) · [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

## Approval status

1. **Workspace confirmed.** The mailbox is active and accessible. The owner configured the Gmail sending grant and DEV secrets. A runtime OAuth check is pending. Search Console ownership is verified.
2. **DNS changes.** Obtain confirmation of the outbound sender inventory and explicit approval for the exact TXT additions. Preserve MX, DKIM and the existing verification TXT.
3. **Live email in private DEV.** The owner used the one approved synthetic submission. Delivery was not confirmed. Further sends require separate approval.
4. **Legal publication.** Obtain the approved registered PFA name, professional address, trade-register number, CUI, public telephone and any applicable VAT or authorisation disclosures through a private channel. Obtain approved enquiry retention, deletion workflow and owner, processor agreements and safeguards, and the applicable lawful bases. Keep drafts private until sign-off and publish only the approved fields; keep About anonymous. For unconverted enquiries, 90 days from last meaningful contact is a review proposal, not an approved retention rule. Contract and statutory retention must be assessed separately.
5. **Production release.** Authorise merge and production deployment separately. Record known-good version and rollback steps. Verify the approved public release and language alternates. Submit the sitemap and request indexing only after public launch approval.

[Google Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [GDPR, Articles 5, 6 and 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Romanian provider disclosures, Law 365/2002](https://anpc.ro/download/339/comert-electronic/60438/legea-nr-365-2002-privind-comertul-electronic.pdf)
