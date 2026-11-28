# ALVOREM V4.2 commercial activation

V4.1 passed Founder Acceptance and its design is frozen. This record covers operational preparation. The prevailing [production and rollback plan](alvorem-v4-launch.md) applies after the approvals below. The private Worker serves V4.1 and the form simulates delivery.

## Read-only evidence

| Check | Observation | Outstanding confirmation |
| --- | --- | --- |
| Workspace routing | Public MX is `1 smtp.google.com.`. | In the correct Workspace organisation, check Gmail service, tenant domain and the directory object `hello@alvorem.ro`. Classify it as a mailbox, alias or group and verify the authorised sender and destination. |
| Mailbox | The connected Gmail identity is different. | An authorised Workspace session is required. Review directory evidence and, if already available, existing Email Log Search results, without creating a test message. |
| SPF | Apex TXT contained a Google verification value and no SPF record. | Inventory all legitimate outbound senders before approving a record. |
| DKIM | `google._domainkey.alvorem.ro` publishes a DKIM key. | Confirm the active selector and signing state in Admin. Confirm an aligned passing signature on an approved outgoing message. |
| DMARC | `_dmarc.alvorem.ro` returned NXDOMAIN. | Choose and approve a reporting mailbox or omit aggregate reports until one is approved. |
| Search Console | A Google site verification TXT exists. | Confirm actual ownership of the `alvorem.ro` Domain property and list users with access. TXT alone does not identify the property or its verified owner. |

## DNS proposal for approval

| Type and name | Proposed value | Precondition |
| --- | --- | --- |
| TXT at `@` | `v=spf1 include:_spf.google.com ~all` | Only if Workspace is the sole authorised sender. Otherwise compose a single record covering the full inventory. Keep the existing verification TXT. |
| TXT at `google._domainkey` | Preserve the existing public key | Compare Admin's active selector and key first. Rotate or replace only with separately approved instructions if the workspace record differs. |
| TXT at `_dmarc` | `v=DMARC1; p=none` | Start with monitoring, after SPF and DKIM configuration. Add `rua` only for an approved, monitored destination. Review passing legitimate streams before any enforcement change. |

Leave MX unchanged while verifying the existing Workspace configuration. Record current values before an approved change. Check authoritative DNS and an independent resolver afterwards. Validate aligned SPF or DKIM and `dmarc=pass` on the approved test. A DKIM TXT record by itself proves neither that Google is signing nor that the configured sender is aligned.

[Google Workspace email authentication](https://knowledge.workspace.google.com/admin/security/troubleshoot-spf-issues) · [Email Log Search](https://knowledge.workspace.google.com/admin/support/troubleshooting/find-messages-with-email-log-search) · [Search Console ownership](https://support.google.com/webmasters/answer/9008080)

## Separate approvals

1. **Read-only Workspace and Search Console access.** Use the owner's authenticated Admin account to confirm mailbox or alias, sender rights, Gmail service, active DKIM setting and the existing Search Console property. Review available roles and existing configuration. Preserve existing accounts and subscription.
2. **DNS and mailbox changes.** Show the exact values and effects for approval. If the object is missing, determine whether an existing authorised Workspace account supports an alias without incremental cost before requesting approval. A group alone does not provide a Gmail API sending identity.
3. **Live email in private DEV.** Once the sender and mailbox are verified, obtain approval to enable mail and send one synthetic enquiry. Use OAuth limited to `gmail.send`, dedicated secret bindings and the existing DEV rate limiter. Confirm API message ID, mailbox receipt, correct Reply-To and delivered authentication results. Remove the DEV live flag after the bounded test unless the owner explicitly approves leaving it enabled. Confirm the form returns to simulation. Never send a live test to a real lead.
4. **Legal publication.** Obtain the approved registered PFA name, professional address, trade-register number, CUI, public telephone and any applicable VAT or authorisation disclosures through a private channel. Obtain approved enquiry retention, deletion workflow and owner, processor agreements and safeguards, and the applicable lawful bases. Keep drafts private until sign-off and publish only the approved fields; keep About anonymous. For unconverted enquiries, 90 days from last meaningful contact is a review proposal, not an approved retention rule. Contract and statutory retention must be assessed separately.
5. **Production release.** Authorise merge and production deployment separately. Record known-good version and rollback steps. Verify the approved public release and language alternates. Submit the sitemap and request indexing only after public launch approval.

[Google Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [GDPR, Articles 5, 6 and 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Romanian provider disclosures, Law 365/2002](https://anpc.ro/download/339/comert-electronic/60438/legea-nr-365-2002-privind-comertul-electronic.pdf)
