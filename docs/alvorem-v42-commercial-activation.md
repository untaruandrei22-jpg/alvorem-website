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
| Search Console | Neither the personal Google account nor the Workspace account showed the domain property in the property selector. A Google verification TXT exists. | Identify an existing owner or prepare ownership verification for `alvorem.ro`. Keep the DEV preview out of Search Console. |

## DNS proposal for approval

| Type and name | Proposed value | Precondition |
| --- | --- | --- |
| TXT at `@` | `v=spf1 include:_spf.google.com ~all` | Only if Workspace is the sole authorised sender. Otherwise compose a single record covering the full inventory. Keep the existing verification TXT. |
| TXT at `google._domainkey` | Preserve the existing public key | The selector matches Admin and signing is active. Keep the current key unless there is a verified mismatch or a separately approved rotation. |
| TXT at `_dmarc` | `v=DMARC1; p=none` | Start with `p=none` after SPF and DKIM configuration. Add `rua` only for an approved, monitored destination. Review passing legitimate streams before any enforcement change. |

Leave MX unchanged while verifying the existing Workspace configuration. Record current values before an approved change. Check authoritative DNS and an independent resolver afterwards. For recipient-side authentication, validate aligned SPF or DKIM and `dmarc=pass` after DNS is published and propagated. If a same-mailbox test lacks authentication headers, record receipt and Reply-To separately and defer external deliverability validation until a separate approved destination is available.

[Google Workspace email authentication](https://knowledge.workspace.google.com/admin/security/troubleshoot-spf-issues) · [Email Log Search](https://knowledge.workspace.google.com/admin/support/troubleshooting/find-messages-with-email-log-search) · [Search Console ownership](https://support.google.com/webmasters/answer/9008080)

All 139 local regression tests passed on the V4.2 source before this documentation-only update.

## Separate approvals

1. **Workspace confirmed.** The mailbox is active and accessible. A separate Gmail API sending grant for the Worker is still required. Search Console ownership remains unverified.
2. **DNS changes.** Obtain confirmation of the outbound sender inventory and explicit approval for the exact TXT additions. Preserve MX, DKIM and the existing verification TXT.
3. **Live email in private DEV.** Once the sender and mailbox are verified, obtain approval to enable mail and send one synthetic enquiry. Use OAuth limited to `gmail.send`, dedicated secret bindings and the existing DEV rate limiter. Confirm provider acceptance, mailbox receipt and correct Reply-To. Inspect authentication headers when available. Remove the DEV live flag after the bounded test unless the owner explicitly approves leaving it enabled. Confirm the form returns to simulation. Never send a live test to a real lead.
4. **Legal publication.** Obtain the approved registered PFA name, professional address, trade-register number, CUI, public telephone and any applicable VAT or authorisation disclosures through a private channel. Obtain approved enquiry retention, deletion workflow and owner, processor agreements and safeguards, and the applicable lawful bases. Keep drafts private until sign-off and publish only the approved fields; keep About anonymous. For unconverted enquiries, 90 days from last meaningful contact is a review proposal, not an approved retention rule. Contract and statutory retention must be assessed separately.
5. **Production release.** Authorise merge and production deployment separately. Record known-good version and rollback steps. Verify the approved public release and language alternates. Submit the sitemap and request indexing only after public launch approval.

[Google Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [GDPR, Articles 5, 6 and 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Romanian provider disclosures, Law 365/2002](https://anpc.ro/download/339/comert-electronic/60438/legea-nr-365-2002-privind-comertul-electronic.pdf)
