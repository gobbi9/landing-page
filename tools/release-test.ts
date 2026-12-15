import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { preflight } from './preflight.ts';

const account = '1'.repeat(32), zone = '2'.repeat(32), worker = '3'.repeat(32);
const name = 'gobbi-landing-page';
const rules = { id: '4'.repeat(32), kind: 'zone', phase: 'http_request_transform', zone_id: zone };
const https = { id: '7'.repeat(32), kind: 'zone', phase: 'http_request_dynamic_redirect', zone_id: zone };
const domains = ['gobbi.info', 'cv.gobbi.info'].map((hostname, i) => ({
  id: String(i+5).repeat(40), service: name, environment: 'production', hostname, zone_id: zone, account_id: account,
}));
const state = { version: 4, resources: [
  {mode: 'managed', type: 'cloudflare_worker', name: 'site', instances: [{attributes: {id: worker, account_id: account, name}}]},
  {mode: 'managed', type: 'cloudflare_ruleset', name: 'language', instances: [{attributes: rules}]},
  {mode: 'managed', type: 'cloudflare_workers_custom_domain', name: 'site', instances: domains.map(attributes => ({attributes,index_key:attributes.hostname}))},
] };
const withRedirect = { version: 4, resources: [
  ...state.resources,
  {mode: 'managed', type: 'cloudflare_ruleset', name: 'https', instances: [{attributes: https}]},
] };
function api(existing: boolean, conflict = ''): (path: string) => Promise<unknown> {
  return async path => {
    if (path.startsWith('/zones?')) return [{ id: zone, account: {id: account}, name: 'gobbi.info', status: 'active', paused: false }];
    if (path.endsWith('/workers/workers')) return existing ? [{id: conflict === 'identity' ? zone : worker, name}] : [];
    if (path.endsWith('/routes')) return conflict === 'route' ? [{pattern: '*.gobbi.info/*'}] : [];
    if (path.endsWith('/domains')) {
      if (conflict === 'domain-id') return [{...domains[0], id:'a'.repeat(40)}, domains[1]];
      return existing ? domains : [];
    }
    if (path.includes('/dns_records?')) {
      if (conflict === 'dns') return [{type:'CNAME',meta:{}}];
      const domain = domains.find(d => path.endsWith('name=' + d.hostname))!;
      const meta = {origin_worker_id: conflict === 'dns-owner' ? domains[1].id : domain.id, read_only: conflict !== 'writable'};
      return existing ? [{type:'MX'}, {type:'AAAA',meta}] : [{type:'MX'}];
    }
    if (path.endsWith('/rulesets')) {
      if (!existing) return [];
      if (conflict === 'before-redirect') return [rules];
      if (conflict === 'redirect-id') return [rules, {...https, id: '8'.repeat(32)}];
      return [rules, https];
    }
    if (path.endsWith(rules.id)) return {...rules, rules: [{ref:'gobbi_landing_page_lang_de', action:'rewrite',enabled:true}, ...(conflict === 'rules' ? [{}] : [])]};
    if (path.endsWith(https.id)) return {...https, rules: [
      {ref: 'gobbi_landing_page_https', action: 'redirect', enabled: conflict !== 'disabled'},
      ...(conflict === 'extra-redirect' ? [{ref: 'another_service', action: 'redirect'}] : []),
    ]};
    throw new Error('Unexpected API call');
  };
}
await preflight('plan', account, null, api(false));
for (const operation of ['plan', 'apply', 'publish'] as const) {
  await preflight(operation, account, state, api(true, 'before-redirect'));
  await preflight(operation, account, withRedirect, api(true));
  await assert.rejects(preflight(operation, account, state, api(true)), /unowned http_request_dynamic_redirect/);
  for (const conflict of ['before-redirect', 'redirect-id', 'extra-redirect']) {
    await assert.rejects(preflight(operation, account, withRedirect, api(true, conflict)), /redirect/);
  }
}
for (const conflict of ['route','identity','dns','dns-owner','writable','rules','disabled','domain-id']) {
  await assert.rejects(preflight('publish',account,withRedirect,api(true,conflict)));
}
await assert.rejects(preflight('publish',account,null,api(false)));
await assert.rejects(preflight('plan',account,null,api(true)));

// The child PATH has no real 1Password, mise, Terraform, Wrangler or network client.
// The real wrappers run in a disposable directory against these local binaries.
const nu = execFileSync('which', ['nu'], {encoding:'utf8'}).trim();
mkdirSync('proof-frames',{recursive:true});
const temp = mkdtempSync(resolve('proof-frames/release-'));
const log = join(temp, 'events');
const fake = `#!${process.execPath}
const fs=require('node:fs'), path=require('node:path');
const tool=path.basename(process.argv[1]), args=process.argv.slice(2), mode=process.env.MODE;
const trace=x=>fs.appendFileSync(path.join(__dirname,'events'),x+'\\n');
const authorized=process.env.CLOUDFLARE_API_TOKEN==='synthetic';
if(tool==='git') console.log(__dirname);
else if(tool==='mise') {
 if(authorized || process.env.CLOUDFLARE_API_TOKEN) process.exit(98);
 if(args[0]==='which') console.log(path.join(__dirname,args[1]));
 else {trace('build');if(mode==='build') process.exit(1);}
} else if(tool==='op') {
 trace(args[0]);
 if(args[0]==='read') {
  if(mode==='denied') process.exit(1);
  console.log(args.at(-1).endsWith('id')?'1'.repeat(32):'synthetic');
 }
} else if(tool==='node') {
 trace('check'); if(!authorized || mode==='preflight') process.exit(1);console.log('[]');
} else if(tool==='terraform') {
 trace(args[0]);if(!authorized) process.exit(1);
 if(mode==='terraform') {
  console.error('404 Not Found',JSON.stringify({errors:[{code:10007,message:'The specified Worker does not exist.'}],
    token:process.env.CLOUDFLARE_API_TOKEN, account:process.env.TF_VAR_account_id, other:'sensitive-response'}));
  process.exit(1);
 }
} else if(tool==='wrangler') {
 const dry=args.includes('--dry-run');trace(dry?'dry':'mock-upload');
 if(dry===authorized || (mode==='upload' && !dry)) process.exit(1);
 if(process.env.WRANGLER_LOG==='log' && process.env.WRANGLER_WRITE_LOGS==='false') {
  console.log('Current Version ID: 11111111-2222-3333-4444-555555555555');
 }
} else process.exit(99);
`;
try {
  writeFileSync(join(temp,'package.json'),'{"type":"commonjs"}');
  writeFileSync(join(temp,'chmod'),'#!/bin/sh\nexit 0\n',{mode:0o700});
  for (const executable of ['git','op','mise','terraform','wrangler','node']) writeFileSync(join(temp,executable),fake,{mode:0o700});
  mkdirSync(join(temp,'dist'));
  mkdirSync(join(temp,'.release'));
  writeFileSync(join(temp,'dist/version.json'),JSON.stringify({commit:'a'.repeat(40),tag:null,dirty:false}));
  writeFileSync(join(temp,'.release/site.tfplan'),'test');
  copyFileSync('wrangler.jsonc',join(temp,'wrangler.jsonc'));
  for (const scenario of ['denied','preflight','terraform','build','upload','success']) {
    writeFileSync(log,'');
    const tf = scenario === 'terraform';
    const script = tf ? '.local/bin/terraform' : 'scripts/deploy.nu';
    const args = tf ? ['apply',createHash('sha256').update('test').digest('hex'),'--release'] : ['--publish'];
    const result = spawnSync(nu,[resolve(script),...args],{cwd:temp,encoding:'utf8',timeout:15000,env:{
      HOME:temp, PATH:temp, MODE:scenario, LANDING_OP_ACCOUNT:'mock', LANDING_TOKEN_REF:'op://test/token',
      LANDING_ACCOUNT_REF:'op://test/id', LANDING_FRESH_AUTH_CONFIRMED:'yes', CLOUDFLARE_API_TOKEN:'must-not-be-used',
    }});
    if (result.error) throw result.error;
    const events = readFileSync(log,'utf8').trim().split('\n');
    assert.equal(result.status === 0,scenario === 'success',`Unexpected outcome: ${scenario}`);
    assert(!/synthetic|must-not-be-used/.test(result.stdout + result.stderr));
    assert.equal(events.includes('mock-upload'), ['upload','success'].includes(scenario));
    if (scenario === 'build') assert(!events.includes('read'));
    else {
      assert.equal(events.filter(e => e === 'signout').length,2,scenario);
      assert.equal(events.at(-1),'signout');
    }
    if (tf) {
      assert(events.includes('apply'));
      assert.match(result.stderr, /HTTP 404/);
      assert.match(result.stderr, /Cloudflare code 10007/);
      assert.match(result.stderr, /deployment unavailable/);
      assert(!result.stderr.includes(account) && !result.stderr.includes('sensitive-response'));
    }
    if (scenario === 'preflight') assert(events.includes('check'));
  }
} finally { rmSync(temp,{recursive:true,force:true}); }
console.log('Ownership, conflict, denied credentials, failed build/apply/upload, sign-out and mock success checks passed.');
