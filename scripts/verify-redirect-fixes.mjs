// Verify the built application with real HTTP and public CMS reads, then list
// original URLs whose existing upstream HTTP redirect still needs server work.
// Run after npm run build: node scripts/verify-redirect-fixes.mjs
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const output = resolve(process.argv[2] || '.next/redirect-audit/resolution');
const audit = JSON.parse(await readFile(new URL('./fixtures/redirect-baseline.json', import.meta.url), 'utf8'));
const origin = new URL(audit.origin);
const hosts = new Set([origin.hostname, origin.hostname.replace(/^www\./, '')]);
const entries = [...new Map([...audit.crawled, ...audit.probes].map(entry => [entry.url, entry])).values()]
  .filter(entry => entry.result.hops >= 2);
if (entries.length !== 216) throw new Error(`Expected the original 216 URLs, received ${entries.length}`);

const portProbe = createServer();
portProbe.listen(0, '127.0.0.1');
await once(portProbe, 'listening');
const port = portProbe.address().port;
await new Promise((done, reject) => portProbe.close(error => error ? reject(error) : done()));
const localOrigin = `http://127.0.0.1:${port}`;
let logs = '';
const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  cwd: process.cwd(), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, NODE_ENV: 'production' },
});
app.stdout.on('data', data => { logs = (logs + data).slice(-12000); });
app.stderr.on('data', data => { logs = (logs + data).slice(-12000); });
let spawnError;
app.on('error', error => { spawnError = error; });

const responses = new Map();
function localResponse(href) {
  if (responses.has(href)) return responses.get(href);
  const promise = (async () => {
    const publicUrl = new URL(href);
    const response = await fetch(new URL(publicUrl.pathname + publicUrl.search, localOrigin), {
      redirect: 'manual', signal: AbortSignal.timeout(45000),
      headers: {
        host: publicUrl.host, 'x-forwarded-host': publicUrl.host,
        'x-forwarded-proto': publicUrl.protocol.slice(0, -1),
        'user-agent': 'DholeraInsiderRedirectVerification/1.0',
      },
    });
    const html = response.status === 200 ? await response.text() : '';
    if (response.status !== 200) await response.body?.cancel();
    const refresh = html.match(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*>/i)?.[0];
    return { status: response.status, location: response.headers.get('location'), htmlRefresh: refresh || null };
  })();
  responses.set(href, promise);
  return promise;
}

async function verify(entry) {
  const oldDestination = new URL(entry.result.finalUrl);
  const expected = oldDestination.hostname === 'localhost'
    ? new URL(oldDestination.pathname + oldDestination.search, origin)
    : oldDestination;
  const result = { url: entry.url, expectedDestination: expected.href, applicationPassed: false, steps: [] };
  let current = entry.url;
  try {
    for (let hop = 0; hop <= 2; hop++) {
      const response = await localResponse(current);
      result.steps.push({ url: current, ...response });
      if (!response.location) {
        result.applicationHops = hop;
        result.finalStatus = response.status;
        result.applicationPassed = hop === 1 && response.status === 200 && !response.htmlRefresh && current === expected.href;
        return result;
      }
      const next = new URL(response.location, current);
      if (!hosts.has(next.hostname) || next.protocol !== 'https:') throw new Error('Invalid public redirect destination');
      current = next.href;
    }
    result.error = 'More than one redirect';
  } catch (error) { result.error = error.cause?.message || error.message; }
  return result;
}

const csv = rows => rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (spawnError) throw spawnError;
    if (app.exitCode !== null) throw new Error(`Built application exited with code ${app.exitCode}`);
    try {
      const response = await fetch(localOrigin + '/robots.txt', { signal: AbortSignal.timeout(1500) });
      await response.body?.cancel();
      if (response.status === 200) { ready = true; break; }
    } catch { /* Wait for the child server to finish starting. */ }
    await delay(200);
  }
  if (!ready) throw new Error('Built application did not start');
  console.log('Built Next.js application started; verifying real HTTP responses and current CMS content.');
  const results = [];
  for (let cursor = 0; cursor < entries.length; cursor += 4) {
    results.push(...await Promise.all(entries.slice(cursor, cursor + 4).map(verify)));
    if (logs.includes('EACCES') && results.some(entry => !entry.applicationPassed)) throw new Error('Network access blocked (EACCES); rerun with network permission');
    if (cursor % 40 === 0 || cursor + 4 >= entries.length) console.log(`Verified ${Math.min(cursor + 4, entries.length)}/${entries.length} original URLs.`);
  }

  for (const result of results) {
    result.serverRequired = false;
    if (new URL(result.url).protocol !== 'http:') continue;
    const response = await fetch(result.url, { redirect: 'manual', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'DholeraInsiderRedirectVerification/1.0' } });
    const location = response.headers.get('location');
    await response.body?.cancel();
    result.existingPublicFirstResponse = { status: response.status, location };
    // The previous app issued 308 redirects. These HTTP 301 responses occur
    // upstream and must change if their Location is still an intermediate URL.
    if (response.status === 301 && location) {
      const intermediate = new URL(location, result.url).href;
      result.serverRequired = intermediate !== result.expectedDestination;
      result.remainingAction = result.serverRequired ? 'Change the upstream HTTP redirect to the final public destination, or pass the original request to the updated app.' : '';
    } else if (response.status !== 200 && !location) {
      result.serverRequired = true;
      result.remainingAction = `Investigate upstream HTTP ${response.status}`;
    }
  }

  const serverRequired = results.filter(entry => entry.serverRequired);
  const fixedInCode = results.filter(entry => entry.applicationPassed && !entry.serverRequired);
  const failed = results.filter(entry => !entry.applicationPassed);
  const summary = {
    checkedAt: new Date().toISOString(), originalMultipleHopUrls: results.length,
    applicationVerifiedWithRealHttp: results.filter(entry => entry.applicationPassed).length,
    codeOnlyAfterDeployment: fixedInCode.length, serverConfigurationRequired: serverRequired.length,
    applicationFailures: failed.length, maximumApplicationHops: Math.max(...results.map(entry => entry.applicationHops || 0)),
    localhostDestinations: results.filter(entry => entry.steps.some(step => step.location && new URL(step.location).hostname === 'localhost')).length,
    productionChanged: false,
  };
  await mkdir(output, { recursive: true });
  await writeFile(resolve(output, 'verification.json'), JSON.stringify({ summary, results }, null, 2) + '\n');
  await writeFile(resolve(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  const headers = ['url', 'final_public_destination', 'application_http_verified', 'application_redirect_hops', 'server_change_required', 'existing_upstream_status', 'existing_upstream_location', 'remaining_action'];
  const row = entry => [entry.url, entry.expectedDestination, entry.applicationPassed, entry.applicationHops, entry.serverRequired,
    entry.existingPublicFirstResponse?.status, entry.existingPublicFirstResponse?.location, entry.remainingAction];
  await writeFile(resolve(output, 'fixed-in-code.csv'), csv([headers, ...fixedInCode.map(row)]));
  await writeFile(resolve(output, 'server-side-remaining.csv'), csv([headers, ...serverRequired.map(row)]));
  await writeFile(resolve(output, 'application-failures.csv'), csv([headers, ...failed.map(row)]));
  console.log(JSON.stringify({ output, ...summary }, null, 2));
  if (failed.length) process.exitCode = 1;
} finally {
  if (app.exitCode === null) {
    const exited = once(app, 'exit');
    app.kill();
    await exited;
  }
}
