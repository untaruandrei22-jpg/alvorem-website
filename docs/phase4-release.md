# ALVOREM Phase 4 release and rollback

## Baseline and release isolation

The branch starts from V4.9 source `cd751f8cc3767114248e401df6d82cde980237ad` from PR #89. The default `main` ref `25a5c1e9e8a27194499aedc2d5979f2ee7b38856` is an earlier line and is not the deployment baseline. PR #89 records owner acceptance of receipt of one real production enquiry, with V4.9 candidate Worker version `2c2b41ab-8243-4c75-be5c-10963f2c8c93` and V4.8.1 previous rollback reference `5c363102-2056-4834-93af-95d358cc6f91`. These IDs are historical references until authenticated Cloudflare readback establishes actual current traffic and rollback availability. Public HTTP independently showed the V4.9 experience and the expected HSTS, noindex, no-store, nonce-based CSP and Cloudflare/OpenNext headers. There is no public source commit marker.

The code uses the current Next.js/OpenNext architecture and the Phase 3 historical wordmark, market copy and synthetic reconciliation implementation. The Romanian entry uses `/ro`. Existing English URLs remain stable. The source does not introduce new deployment jobs, providers, environment secrets or data retention. The server-only `B2B_PUBLIC_AUDIT_PRICE` flag defaults off and must remain off at launch. Public contact uses the existing Gmail OAuth path and production limiter, and local preview uses the existing simulated transport. Production indexing remains off under its separate existing flag. Existing build and preview settings must be confirmed before updating any remote ref. Current GitHub CI only tests PRs targeting main, and the DEV deployment workflow requires an exact owner review on PR #86. Creating an unattached Git object does not update a branch.

## Reproduce the isolated preview

Use Node.js 24 and Python 3 (for the independent SQLite oracle). Build from the exact candidate commit.

```sh
npm ci
npm test
npm run lint
npm run build
B2B_SHOWROOM_DEV=1 B2B_SHOWROOM_PUBLIC=0 B2B_SHOWROOM_INDEX=0 B2B_CONTACT_MODE=preview B2B_PUBLIC_AUDIT_PRICE=0 npm start -- --hostname 127.0.0.1 --port 3084
```

Open `http://127.0.0.1:3084/ro` or `http://127.0.0.1:3084/`. Set the same five values in PowerShell with `$env:NAME='value'` before launching if using Windows. Do not copy production credentials or configuration to the preview.

For Chromium browser regression, install Playwright and axe-core in a separate QA directory, then run `node tests/browser/phase4.mjs` with `NODE_PATH` pointing to its node_modules, `ALVOREM_AXE` pointing at axe.min.js and optional `ALVOREM_BROWSER` and `ALVOREM_SCREENSHOTS`. Run against loopback only. To reproduce the cloud adapter build without publishing:

```sh
npx --no-install opennextjs-cloudflare build --config infra/showroom-production/wrangler.jsonc
```

## After explicit CEO approval

1. Read the actual deployed version and live traffic from Cloudflare Workers Deployments and compare the latest known good source with the V4.9 baseline. Record the authenticated 100% rollback version UUID and confirm it is retained and selectable. Check automatic Builds, the production branch, deploy hooks and Preview URLs. Confirm the production provider details and the privacy/processor and retention arrangements already required by the release gate.
2. Build the exact candidate and upload a version only under the approved change window. Use the existing Worker name, account and reviewed production configuration. Read back the candidate UUID, compatibility flags, complete binding name/type inventory, operational flags and prior active version. Keep price off, indexing off and Gmail delivery on only with the existing validated production configuration. Stop on any mismatch or unavailable rollback version.
3. Only after the CEO issues production GO for that exact Worker version, deploy the approved version at 100% using the Workers Deployments tab, or `wrangler versions deploy <approved-candidate-uuid>@100% --name alvorem-website`. Check apex, www redirect, RO/EN conversion path, seven demos, legal/privacy, headers, noindex, and contact form by non-sending checks. A historical inbox receipt is evidence of prior delivery and does not verify candidate DKIM/SPF alignment for a specific message. A live test email needs separate authorization. The P01 campaign is independently scheduled.
4. If there is a routing, contact, legal/identity, security, or material visual regression, use Cloudflare rollback against the preverified version UUID: `wrangler rollback <verified-baseline-uuid> --name alvorem-website`. Confirm that version is active at 100%, reload the legacy pages and confirm no index or routing drift. Record timing and why rollback was invoked. Rollback restores a Worker version and does not change DNS, access or external data.

References: [PR #89](https://github.com/untaruandrei22-jpg/alvorem-website/pull/89), [Workers Builds branch controls](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/), [Cloudflare rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
