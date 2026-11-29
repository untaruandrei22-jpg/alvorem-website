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

All 139 local regression tests passed on the V4.2 source before this documentation-only update.

## Approved single DEV mail test

The owner approved one synthetic form submission to `hello@alvorem.ro`. No send or DEV deployment occurred in this pass. The Cloud Browser returned HTTP 403 with “Site Unavailable” before Google Cloud sign-in. Google's API Console entry point redirected to the same unavailable host. The owner confirmed Google Cloud Console works in the personal browser with the Workspace account. Resource Manager and Service Usage support CLI/API project creation and API enablement, but no authenticated Google Cloud CLI session is available and the IAP OAuth Admin API has been retired. Google's documented route for creating the Gmail OAuth web client is Google Auth Platform in Cloud Console. The project, OAuth client and refresh token could not be provisioned from this session. The owner subsequently completed Google Cloud setup and consent. An authenticated Wrangler metadata check confirmed `B2B_GMAIL_CLIENT_ID`, `B2B_GMAIL_CLIENT_SECRET` and `B2B_GMAIL_REFRESH_TOKEN` as `secret_text` on `alvorem-website-dev`. The session was denied access to Worker versions and deployments. An automatic approval review blocked a broader script-write OAuth scope. Use a dashboard session with existing permissions or an Editor credential scoped to this Worker. The DEV contact form remains in simulation. Gmail API acceptance and receipt are still pending.

- Configure a Workspace-owned internal OAuth web client with Gmail API enabled. If using Google's OAuth 2.0 Playground with the project's own credentials, register `https://developers.google.com/oauthplayground` as the redirect URI, use offline access, and consent as `hello@alvorem.ro` with only `https://www.googleapis.com/auth/gmail.send`. Exchange the authorization code for a refresh token. Keep the credentials in authenticated provider interfaces and use Cloudflare’s Secret type for `B2B_GMAIL_CLIENT_ID`, `B2B_GMAIL_CLIENT_SECRET` and `B2B_GMAIL_REFRESH_TOKEN`. Keep the live mode disabled during secret setup.
- Record the DEV deployment serving traffic after secret setup and verify Access. Use a temporary Worker version with `B2B_CONTACT_MODE=gmail` and the existing DEV-only flags and rate limiter. Submit the form once with synthetic data and a unique marker. The endpoint returns live success only after Gmail API returns a message ID. Verify the inbox, message layout, Reply-To and, if present, the matching DKIM signature or authentication result. If the outcome is ambiguous, check the inbox and delivery logs before taking further action.
- Restore simulation by rolling back to the recorded DEV version or removing the live mode setting. Confirm the active Worker version and simulated response without generating any further email. A same-mailbox delivery may omit external authentication results.

[Google server-side authorization](https://developers.google.com/workspace/gmail/api/auth/web-server) · [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) · [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

## Approval status

1. **Workspace confirmed.** The mailbox is active and accessible. A separate Gmail API sending grant for the Worker is still required. Search Console ownership is verified.
2. **DNS changes.** Obtain confirmation of the outbound sender inventory and explicit approval for the exact TXT additions. Preserve MX, DKIM and the existing verification TXT.
3. **Live email in private DEV.** The single synthetic test is approved. Credential setup and test execution are pending. Continued live delivery or further sends require separate approval.
4. **Legal publication.** Obtain the approved registered PFA name, professional address, trade-register number, CUI, public telephone and any applicable VAT or authorisation disclosures through a private channel. Obtain approved enquiry retention, deletion workflow and owner, processor agreements and safeguards, and the applicable lawful bases. Keep drafts private until sign-off and publish only the approved fields; keep About anonymous. For unconverted enquiries, 90 days from last meaningful contact is a review proposal, not an approved retention rule. Contract and statutory retention must be assessed separately.
5. **Production release.** Authorise merge and production deployment separately. Record known-good version and rollback steps. Verify the approved public release and language alternates. Submit the sitemap and request indexing only after public launch approval.

[Google Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [GDPR, Articles 5, 6 and 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Romanian provider disclosures, Law 365/2002](https://anpc.ro/download/339/comert-electronic/60438/legea-nr-365-2002-privind-comertul-electronic.pdf)
