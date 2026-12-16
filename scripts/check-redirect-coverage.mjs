// Expand a completed crawl across both schemes, both hosts and slash variants.
// Read-only GET requests; no CMS, application or server configuration changes.
// node scripts/check-redirect-coverage.mjs [crawl.json] [baseline.json] [output.json]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const crawlPath = process.argv[2] || '.next/redirect-audit/recheck/crawl.json';
const baselinePath = process.argv[3] || 'scripts/fixtures/redirect-baseline.json';
const output = process.argv[4] || '.next/redirect-audit/recheck/expanded.json';
const crawl = JSON.parse(await readFile(crawlPath, 'utf8'));
const baseline = JSON.parse(await readFile(baselinePath, 'utf8'));
const origin = new URL(crawl.origin);
const bareHost = origin.hostname.replace(/^www\./, '');
const hosts = new Set([bareHost, `www.${bareHost}`]);
const concurrency = 6;
const maxHops = 10;
const startedAt = new Date().toISOString();
const inputs = new Map();
const pathDestinations = new Map();
const responses = new Map();
let requestCount = 0;
let retryCount = 0;
const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|#(\d+)|#x([\da-f]+));/gi, (entity, decimal, hex) => {
  if (decimal || hex) {
    const code = Number.parseInt(decimal || hex, decimal ? 10 : 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  }
  return ({ '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' })[entity.toLowerCase()];
});
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
  .map(([, key, double, single, bare]) => [key.toLowerCase(), decode(double ?? single ?? bare)]));

function add(url, type, expectedDestination) {
  const parsed = new URL(url);
  parsed.hash = '';
  if (!hosts.has(parsed.hostname) || !['http:', 'https:'].includes(parsed.protocol)) return;
  const existing = inputs.get(parsed.href);
  if (existing) {
    existing.types.add(type);
    if (expectedDestination) existing.expectedDestination = expectedDestination;
  } else inputs.set(parsed.href, { url: parsed.href, types: new Set([type]), expectedDestination });
}

// Use current successful destinations to avoid treating an intentional change
// of article section since the old audit as a failed redirect.
for (const entry of [...crawl.crawled, ...crawl.probes]) {
  if (entry.result.outcome !== 'ok') continue;
  const path = new URL(entry.url).pathname.replace(/\/+$/, '') || '/';
  const destination = new URL(entry.result.finalUrl);
  destination.search = '';
  pathDestinations.set(path, destination.href);
}
for (const [audit, type] of [[baseline, 'original-audit'], [crawl, 'fresh-crawl']]) {
  for (const entry of [...audit.crawled, ...audit.probes]) {
    const parsed = new URL(entry.url);
    const path = parsed.pathname.replace(/\/+$/, '') || '/';
    let expected = pathDestinations.get(path);
    if (expected) {
      const destination = new URL(expected);
      destination.search = parsed.search;
      expected = destination.href;
    }
    add(entry.url, type, expected);
  }
}
for (const [path, destination] of pathDestinations) {
  for (const protocol of ['https:', 'http:']) {
    for (const hostname of hosts) {
      for (const pathname of path === '/' ? ['/'] : [path, `${path}/`]) {
        add(`${protocol}//${hostname}${pathname}`, 'host-protocol-slash-matrix', destination);
      }
    }
  }
}

function getResponse(url) {
  if (responses.has(url)) return responses.get(url);
  const promise = (async () => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        requestCount++;
        const response = await fetch(url, {
          redirect: 'manual', signal: AbortSignal.timeout(20000),
          headers: { 'user-agent': 'DholeraInsiderRedirectAudit/1.0', accept: 'text/html,*/*;q=0.8' },
        });
        let refresh = null;
        if (response.status === 200 && /html/i.test(response.headers.get('content-type') || '')) {
          const html = await response.text();
          for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
            const meta = attributes(tag);
            if (meta['http-equiv']?.toLowerCase() === 'refresh') {
              refresh = meta.content?.match(/^\s*\d+(?:\.\d+)?\s*;\s*url\s*=\s*['"]?(.+?)['"]?\s*$/i)?.[1] || null;
              if (refresh) break;
            }
          }
        } else await response.body?.cancel();
        if ((response.status === 429 || response.status >= 500) && attempt < 2) {
          retryCount++;
          await delay(attempt === 0 ? 1000 : 3000);
          continue;
        }
        return { status: response.status, location: response.headers.get('location'), refresh };
      } catch (error) {
        if (error.code === 'EACCES' || error.cause?.code === 'EACCES') throw error;
        if (attempt < 2) {
          retryCount++;
          await delay(attempt === 0 ? 1000 : 3000);
          continue;
        }
        return { status: null, error: error.cause?.message || error.message };
      }
    }
  })();
  responses.set(url, promise);
  return promise;
}

async function trace(entry) {
  const steps = [];
  const visited = new Set();
  let current = entry.url;
  const result = (outcome, hops) => ({
    url: entry.url, types: [...entry.types], expectedDestination: entry.expectedDestination,
    outcome, hops, finalUrl: current, expectedDestinationReached: entry.expectedDestination ? current === entry.expectedDestination : null,
    steps,
  });
  for (let hop = 0; hop <= maxHops; hop++) {
    if (visited.has(current)) return result('loop', hop);
    visited.add(current);
    const response = await getResponse(current);
    const target = [301, 302, 303, 307, 308].includes(response.status) ? response.location : response.refresh;
    steps.push({ url: current, status: response.status, ...(response.error ? { error: response.error } : {}),
      ...(target ? { location: target, kind: response.refresh ? 'html' : 'http' } : {}) });
    if (response.error) return result('request-error', hop);
    if (!target) return result(response.status === 200 ? 'ok' : 'http-error', hop);
    let next;
    try { next = new URL(target, current); } catch { return result('invalid-location', hop + 1); }
    next.hash = '';
    current = next.href;
    if (!hosts.has(next.hostname) || !['http:', 'https:'].includes(next.protocol)) return result('external-redirect', hop + 1);
  }
  return result('hop-limit', maxHops + 1);
}

const entries = [...inputs.values()];
const results = new Array(entries.length);
let cursor = 0;
let completed = 0;
console.log(`Checking ${entries.length} unique URLs, including every original URL and host/protocol/slash variants of ${pathDestinations.size} known page paths; concurrency ${concurrency}.`);
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (cursor < entries.length) {
    const index = cursor++;
    results[index] = await trace(entries[index]);
    completed++;
    if (completed % 200 === 0 || completed === entries.length) console.log(`Checked ${completed}/${entries.length} expanded URLs.`);
  }
}));
const original = results.filter(entry => entry.types.includes('original-audit'));
const issues = results.filter(entry => entry.hops >= 2 || entry.outcome !== 'ok' || entry.expectedDestinationReached === false);
const summary = {
  startedAt, checkedAt: new Date().toISOString(), origin: origin.origin,
  uniqueUrls: results.length, knownPagePaths: pathDestinations.size, networkRequests: requestCount, retries: retryCount,
  originalUrlsRechecked: original.length,
  originalUrlsPassing: original.filter(entry => entry.hops <= 1 && entry.outcome === 'ok' && entry.expectedDestinationReached === true).length,
  multipleHopUrls: results.filter(entry => entry.hops >= 2).length,
  non200OrUnresolvedUrls: results.filter(entry => entry.outcome !== 'ok').length,
  wrongDestinations: results.filter(entry => entry.expectedDestinationReached === false).length,
  loops: results.filter(entry => entry.outcome === 'loop').length,
  hopLimits: results.filter(entry => entry.outcome === 'hop-limit').length,
  offsiteDestinations: results.filter(entry => entry.outcome === 'external-redirect').length,
  localhostDestinations: results.filter(entry => ['localhost', '127.0.0.1', '::1', '[::1]'].includes(new URL(entry.finalUrl).hostname)).length,
  requestErrors: results.filter(entry => entry.outcome === 'request-error').length,
  maximumObservedHops: Math.max(...results.map(entry => entry.hops)),
  hopDistribution: Object.fromEntries([...new Set(results.map(entry => entry.hops))].sort((a, b) => a - b)
    .map(hops => [hops, results.filter(entry => entry.hops === hops).length])),
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({ crawlPath, baselinePath, limits: { concurrency, maxHops }, summary, results }, null, 2) + '\n');
const csv = rows => rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
const headers = ['url', 'redirect_hops', 'outcome', 'observed_destination', 'expected_destination', 'expected_destination_reached', 'terminal_http_status', 'types', 'observed_chain'];
const row = entry => [entry.url, entry.hops, entry.outcome, entry.finalUrl, entry.expectedDestination, entry.expectedDestinationReached,
  entry.outcome === 'external-redirect' ? '' : entry.steps.at(-1)?.status, entry.types.join('; '),
  entry.steps.map(step => `${step.url} [${step.status ?? step.error}]`).join(' -> ')];
await writeFile(output.replace(/\.json$/, '-all-urls.csv'), csv([headers, ...results.map(row)]));
await writeFile(output.replace(/\.json$/, '-issues.csv'), csv([headers, ...issues.map(row)]));
console.log(JSON.stringify({ output, ...summary }, null, 2));
if (issues.length) process.exitCode = 1;
