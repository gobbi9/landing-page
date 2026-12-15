# Landing page infrastructure

Terraform manages the `gobbi-landing-page` [Worker metadata](https://developers.cloudflare.com/workers/platform/infrastructure-as-code/#terraform), two exact Custom Domains, an HTTPS redirect and a URL rewrite. It looks up the existing active, unpaused `gobbi.info` zone in the selected account. It does not manage the zone, individual DNS records, mail, Worker code, assets, versions or deployments.

Wrangler publishes **only `dist/`** to that existing Worker, without a script entry point. Keep `workers_dev` and `preview_urls` false and omit `route`/`routes` (including empty lists). No release should create a Worker or reconcile Terraform's bindings.

## Routing

The [Single Redirect](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-api/) sends HTTP requests for `gobbi.info` and `cv.gobbi.info` to HTTPS with status 301. It preserves the host, path and query string. Cloudflare [runs the redirect before the language rewrite](https://developers.cloudflare.com/ruleset-engine/reference/phases-list/), so `http://cv.gobbi.info/cv/?lang=de` redirects to `https://cv.gobbi.info/cv/?lang=de`. The rule leaves other subdomains and HTTPS requests alone.

On both `gobbi.info` and `cv.gobbi.info`, only the first [raw `lang` value](https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/http.request.uri.args/) counts. `?x=1&lang=de&lang=en` selects German; missing, empty, `DE`, `en` or `?lang=en&lang=de` selects English. The rule rewrites the path internally, preserving the browser URL and query. Assets and all other paths, including `/de/…`, are untouched.

| Public path | English asset | German asset |
| --- | --- | --- |
| `/` | `index.html` | `de/index.html` |
| `/cv/` | `cv/index.html` | `de/cv/index.html` |
| `/stack/` | `stack/index.html` | `de/stack/index.html` |

## Before any live operation

- Use this root's local state, never the email project's state. Keep `.terraform.lock.hcl` under version control; exclude `.terraform/`, state, backups and saved plans from Git and `dist/`.
- Supply `TF_VAR_account_id` and provider-only `CLOUDFLARE_API_TOKEN` through the approved wrapper with fresh 1Password authorization. Do not pass them to the build, write them to files or log them. **Terraform records the account ID in state and saved plans.** `sensitive` redacts normal CLI output, not storage. Protect these files with restricted access and disk encryption. If the ID must never persist, stop before provisioning: Terraform 1.9.8 and these provider resources cannot meet that requirement.
- Use a dedicated account/zone token for this site, not another service’s token. Verify Workers Admin, zone Workers Routes Write, Zone Transform Rules Write, Zone Read and DNS Read. Cloudflare's [Terraform guide](https://developers.cloudflare.com/terraform/additional-configurations/transform-rules/) also lists Account Rulesets Read. Stop on a permission gap and seek approval before widening access. No DNS Write or certificate-management grant is intended.
- Require read-only preflight before planning and again before applying. Verify account, zone, available rule capacity, Worker identity, both domain bindings, overlapping Worker routes and conflicting A/AAAA/CNAME records. Stop on unknown ownership, unexpected changes or failed reads. Never replace web records to resolve conflicts.

**Each phase has one zone entry point.** Terraform manages the entire ruleset for that phase. Verify Single Redirect Edit for the zone before adding the redirect. With the domains and language rewrite already deployed, expect only one addition, `cloudflare_ruleset.https`, and no changes or deletions. Leave zone-wide HTTPS settings alone.

| Phase | Sole expected rule |
| --- | --- |
| `http_request_transform` | `gobbi_landing_page_lang_de` |
| `http_request_dynamic_redirect` | `gobbi_landing_page_https` |

Each entry point must be absent from both state and Cloudflare or owned by this state with only the expected rule. Compare live IDs with state. `prevent_destroy` does not stop in-place rule removal. If another owner or unrelated rules exist, stop and coordinate with that owner. Content-only releases can proceed before the first redirect apply if the redirect ruleset is absent from both places.

For explicitly approved adoption of matching resources, back up state, verify immutable IDs and review imports before making changes. Provider v5 import identities:

| Terraform address | Import ID format |
| --- | --- |
| `cloudflare_worker.site` | `<account_id>/<worker_id>` (not the name) |
| `cloudflare_workers_custom_domain.site["gobbi.info"]` | `<account_id>/<domain_id>` |
| `cloudflare_workers_custom_domain.site["cv.gobbi.info"]` | `<account_id>/<domain_id>` for `cv` |
| `cloudflare_ruleset.language` | `zones/<zone_id>/<ruleset_id>` |
| `cloudflare_ruleset.https` | `zones/<zone_id>/<ruleset_id>` |

## Local checks and authorization boundary

Inspect and trust the project `mise.toml` before running `mise install`. Use the checked-in Terraform provider lock file. Activate the Nushell overlay manually, from the repository root:

```nu
overlay use ./overlay.nu as landing
tf init -backend=false -lockfile=readonly
tf fmt -check
tf validate
mise exec -- npm run test:release
deploy --dry-run
```

The dry run builds and tests the six current pages, three archived CV translations and allowlisted public files, then runs the pinned Wrangler in local dry-run mode. The release tests use a disposable PATH of test doubles. None of these checks verifies live Cloudflare access or the actual 1Password prompt behavior.

For authorized cloud operations only, supply `LANDING_OP_ACCOUNT` (the intended 1Password account), `LANDING_TOKEN_REF` and `LANDING_ACCOUNT_REF` (secret references, never values) outside Git. The wrappers clear inherited provider credentials, sign out before and after authorization, and stop on denial. Confirm that **two consecutive** authorized `tf plan` runs each require fresh user approval. If the desktop integration silently reuses a session, stop. Leave `LANDING_FRESH_AUTH_CONFIRMED` unset until this has been verified. Its value `yes` is an explicit operator attestation, not a technical test of biometrics.

Each plan replaces `.release/site.tfplan`. Check the summary, state ownership, rule capacity, HTTPS and the printed SHA-256. Only after approval, `tf apply <reviewed-sha256>` uses that specific plan. An explicit `--release` after the hash starts a separate, freshly authorized publish only after a successful apply. For later content-only releases, `deploy --publish` requires a clean checkout and rechecks the static build before upload. Version receipts stay under `.release/` and must not be committed. A deployment with no receipt is **not** safe to retry blindly.

The preflight fails closed on incomplete lists. A read does not establish write privileges, and it cannot prevent another administrator changing the target during a release. Run only from a protected, single-operator checkout with the default Terraform workspace. The wrapper does not permit destroy or import. Use a separately reviewed recovery process if reconciliation is needed.

## Checking the deployed revision

`/version.json` contains the full Git `commit`, the highest version-sorted exact `tag` at HEAD (or `null`), and `dirty`. The same values are available as `git-commit`, `git-tag` (empty when untagged), and `git-dirty` meta elements on every page. No branch names, commit messages, usernames or credentials are embedded. After an authorized publish, check **both** hosts against the release receipt and all localized page tags, not just the manifest, to detect stale HTML.

## Provision, verify and roll back

1. Check the six assets locally without credentials. Review the infrastructure plan and obtain approval before applying. Terraform creates the empty Worker, then both rulesets, then the domains. [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) cause Cloudflare to create web DNS records and issue TLS certificates. Hosts may not serve content until publication.
2. Only after a successful apply, explicitly authorize the first release. Verify the Worker ID and name via metadata; `deployed_on` may be null before the first upload. If Cloudflare rejects an undeployed Worker or a domain attachment, stop and reconcile partial state. Seek separate approval for a staged bootstrap; do not upload a placeholder script, publish after a failed apply or let Wrangler create infrastructure.
3. Check certificate readiness on both hosts. Verify HTTP returns a single 301 with the same hostname, path and query, followed by HTTPS 200 on all three public paths. Alternate English and German requests without JavaScript, including duplicate `lang` values, and check for cache mix-ups.
4. Record the previous and new version IDs. Content-only releases need no Terraform run. For a bad release, use an approved [Wrangler rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) to the last known-good version and repeat the checks. For infrastructure issues, restore the prior configuration and review a fresh plan with the same ownership checks. Do not destroy the Worker or restore an old state file as a rollback.
