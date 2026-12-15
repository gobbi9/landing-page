import { existsSync, readFileSync } from 'node:fs';

const worker = 'gobbi-landing-page';
const zone = 'gobbi.info';
const hosts = [zone, `cv.${zone}`];
const entryPoints = [
  { address: 'cloudflare_ruleset.language', phase: 'http_request_transform', ref: 'gobbi_landing_page_lang_de', action: 'rewrite' },
  { address: 'cloudflare_ruleset.https', phase: 'http_request_dynamic_redirect', ref: 'gobbi_landing_page_https', action: 'redirect' },
];
type Item = Record<string, unknown>;
type Read = (path: string) => Promise<unknown>;
export type Operation = 'plan' | 'apply' | 'publish';

function requireThat(condition: unknown, reason: string): asserts condition {
  if (!condition) throw new Error(reason);
}
function item(value: unknown): Item {
  requireThat(value !== null && typeof value === 'object' && !Array.isArray(value), 'Expected an object');
  return value as Item;
}
function list(value: unknown): Item[] {
  requireThat(Array.isArray(value), 'Expected a list');
  return value.map(item);
}
function id(value: unknown): string {
  requireThat(typeof value === 'string' && /^[a-f0-9-]{32,36}$/i.test(value), 'Missing or invalid identifier');
  return value;
}
function domainId(value: unknown): string {
  // Workers Custom Domains can use 40 hex digits, unlike zone and account IDs.
  return typeof value === 'string' && /^[a-f0-9]{40}$/i.test(value) ? value : id(value);
}

// Inspect only the default workspace in this root. No state or API response is logged.
function localIds(state: unknown, account: string, zoneId: string): Map<string, string> {
  const ids = new Map<string, string>();
  if (state === null) return ids;
  const tf = item(state);
  requireThat(tf.version === 4, 'Unsupported state format');
  for (const resource of list(tf.resources)) {
    if (resource.mode === 'data') continue;
    requireThat(resource.mode === 'managed' && !resource.module, 'Unexpected state resource');
    const address = `${resource.type}.${resource.name}`;
    const entry = entryPoints.find(e => e.address === address);
    for (const instance of list(resource.instances)) {
      requireThat(!instance.deposed && !instance.status, 'Reconcile deposed or tainted resources first');
      const attrs = item(instance.attributes);
      if (!entry) requireThat(attrs.account_id === account, 'Account differs from state');
      if (address !== 'cloudflare_worker.site') requireThat(attrs.zone_id === zoneId, 'Zone differs from state');
      if (address === 'cloudflare_worker.site') {
        requireThat(attrs.name === worker, 'Unexpected Worker name');
        ids.set('worker', id(attrs.id));
      } else if (entry) {
        requireThat(attrs.phase === entry.phase, 'Unexpected ruleset phase');
        ids.set(entry.phase, id(attrs.id));
      } else {
        requireThat(address === 'cloudflare_workers_custom_domain.site' && typeof attrs.hostname === 'string' && hosts.includes(attrs.hostname) && instance.index_key === attrs.hostname && attrs.service === worker, 'Unexpected custom domain in state');
        ids.set(attrs.hostname, domainId(attrs.id));
      }
    }
  }
  return ids;
}

function overlaps(route: Item): boolean {
  requireThat(typeof route.pattern === 'string', 'Unrecognized Workers route');
  const host = route.pattern.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
  return hosts.some(h => host.startsWith('*') ? h.endsWith(host.slice(1)) : h === host);
}

export async function preflight(operation: Operation, account: string, state: unknown, read: Read): Promise<string[]> {
  id(account);
  const zones = list(await read(`/zones?name=${zone}&account.id=${account}`));
  const site = zones[0];
  requireThat(zones.length === 1 && site.name === zone && site.status === 'active' && site.paused === false && item(site.account).id === account, 'Expected one active, unpaused zone in the selected account');
  const zoneId = id(site.id), z = `/zones/${zoneId}`, a = `/accounts/${account}/workers`;
  const ids = localIds(state, account, zoneId);
  const owned = (key: string, matches: Item[]): Item | undefined => {
    if (matches.length === 0 && !ids.has(key) && operation !== 'publish') return undefined;
    requireThat(matches.length === 1 && ids.has(key) && matches[0].id === ids.get(key), `Missing or unowned ${key}`);
    return matches[0];
  };
  const target = owned('worker', list(await read(`${a}/workers`)).filter(w => w.name === worker));
  requireThat(!list(await read(`${z}/workers/routes`)).some(overlaps), 'An existing Workers route covers a site hostname');
  const domains = list(await read(`${a}/domains`));
  requireThat(!domains.some(d => d.service === worker && !hosts.includes(String(d.hostname))), 'Unexpected domain bound to this Worker');
  for (const host of hosts) {
    const domain = owned(host, domains.filter(d => d.hostname === host));
    if (domain) requireThat(domain.service === worker && domain.zone_id === zoneId && domain.environment === 'production', 'Unexpected domain target');
    const records = list(await read(`${z}/dns_records?name=${host}`));
    for (const record of records) {
      requireThat(typeof record.type === 'string', 'Unrecognized DNS record');
      if (['A', 'AAAA', 'CNAME'].includes(record.type)) {
        // Cloudflare links managed DNS records to the Custom Domain binding.
        const meta = item(record.meta);
        requireThat(domain && target && meta.read_only === true && meta.origin_worker_id === domain.id, `Conflicting web DNS record at ${host}`);
      }
    }
  }
  const rulesets = list(await read(`${z}/rulesets`));
  for (const { phase, ref, action } of entryPoints) {
    const matches = rulesets.filter(r => r.phase === phase);
    // Content-only releases can precede the first approved redirect apply.
    if (operation === 'publish' && action === 'redirect' && !ids.has(phase) && !matches.length) continue;
    const entry = owned(phase, matches);
    if (!entry) continue;
    requireThat(entry.kind === 'zone', 'Unexpected ruleset owner');
    const live = item(await read(`${z}/rulesets/${id(entry.id)}`));
    const rules = list(live.rules);
    requireThat(live.id === entry.id && live.phase === phase && rules.length === 1 && rules[0].ref === ref && rules[0].action === action, `Refusing to replace unrelated ${action} rules`);
    if (operation === 'publish') requireThat(rules[0].enabled === true, `Disabled ${action} rule`);
  }
  if (operation !== 'publish' || !target?.deployed_on) return [];
  const info = item(await read(`${a}/scripts/${worker}/deployments`));
  const deployments = list(info.deployments);
  requireThat(deployments.length > 0, 'Cannot establish the current deployment');
  const versions = list(deployments[0].versions).map(v => id(v.version_id));
  requireThat(versions.length > 0, 'No deployed version found');
  return versions;
}

async function run(): Promise<void> {
  const [operation] = process.argv.slice(2);
  requireThat(operation === 'plan' || operation === 'apply' || operation === 'publish', 'Unknown operation');
  const token = process.env.CLOUDFLARE_API_TOKEN, account = process.env.CLOUDFLARE_ACCOUNT_ID;
  requireThat(token && account, 'Missing credentials');
  const state: unknown = existsSync('terraform.tfstate') ? JSON.parse(readFileSync('terraform.tfstate', 'utf8')) : null;
  const read: Read = async path => {
    const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
      headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000), redirect: 'error',
    });
    requireThat(response.ok, `Cloudflare read failed (${response.status}); verify token permissions`);
    const data = item(await response.json());
    requireThat(data.success === true, 'API rejected a preflight read');
    if (data.result_info) {
      const info = item(data.result_info);
      // Never certify absence or uniqueness from only the first page of a list.
      requireThat(Number(info.total_pages ?? 1) <= 1 && !info.cursor && Number(info.total_count ?? 0) <= Number(info.count ?? 0), 'Incomplete Cloudflare list; review pagination before proceeding');
    }
    return data.result;
  };
  const previous = await preflight(operation, account, state, read);
  process.stdout.write(JSON.stringify(previous));
}

if (import.meta.main) {
  try { await run(); } catch {
    console.error('Cloudflare ownership or access verification failed; no write authorized.');
    process.exitCode = 1;
  }
}
