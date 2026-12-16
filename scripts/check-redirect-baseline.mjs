// After deployment, recheck the exact URLs from the original audit.
// node scripts/check-redirect-baseline.mjs [baseline.json] [results.json]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const baseline = process.argv[2] || 'docs/redirect-audit/latest/evidence.json';
const output = process.argv[3] || '.next/redirect-audit/baseline-check.json';
const audit = JSON.parse(await readFile(baseline, 'utf8'));
const origin = new URL(audit.origin);
const hosts = new Set([origin.hostname, origin.hostname.replace(/^www\./, '')]);
const inputs = [...new Map([...audit.crawled, ...audit.probes].map(entry => [entry.url, entry])).values()]
  .filter(entry => entry.result.hops >= 2);

function metaRefresh(html) {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
      .map(([, key, double, single, bare]) => [key.toLowerCase(), double ?? single ?? bare]));
    if (attributes['http-equiv']?.toLowerCase() === 'refresh') {
      const target = attributes.content?.match(/^\s*\d+(?:\.\d+)?\s*;\s*url\s*=\s*['"]?(.+?)['"]?\s*$/i)?.[1];
      if (target) return target.replaceAll('&amp;', '&');
    }
  }
  return null;
}

async function check(entry) {
  const expected = new URL(entry.result.finalUrl);
  if (expected.hostname === 'localhost') {
    expected.protocol = origin.protocol;
    expected.hostname = origin.hostname;
    expected.port = origin.port;
  }
  let current = entry.url;
  let hops = 0;
  const steps = [];
  const visited = new Set();
  const result = extra => ({ url: entry.url, expectedDestination: expected.href, observedDestination: current, hops, steps, passed: false, ...extra });
  try {
    for (let attempt = 0; attempt <= 10; attempt++) {
      if (visited.has(current)) return result({ error: 'redirect-loop' });
      visited.add(current);
      const response = await fetch(current, {
        redirect: 'manual', signal: AbortSignal.timeout(20000),
        headers: { 'user-agent': 'DholeraInsiderRedirectAudit/1.0', accept: 'text/html,*/*;q=0.8' },
      });
      let target = [301, 302, 303, 307, 308].includes(response.status) ? response.headers.get('location') : null;
      if (response.status === 200 && /html/i.test(response.headers.get('content-type') || '')) {
        target = metaRefresh(await response.text());
      } else await response.body?.cancel();
      steps.push({ url: current, status: response.status, ...(target ? { location: target } : {}) });
      if (!target) return result({ status: response.status, passed: response.status === 200 && hops <= 1 && current === expected.href });
      const next = new URL(target, current);
      next.hash = '';
      current = next.href;
      hops++;
      if (!['https:', 'http:'].includes(next.protocol) || !hosts.has(next.hostname)) return result({ error: 'off-site-redirect' });
    }
    return result({ error: 'hop-limit' });
  } catch (error) {
    return result({ error: error.cause?.message || error.message });
  }
}

const results = [];
for (let cursor = 0; cursor < inputs.length; cursor += 4) {
  results.push(...await Promise.all(inputs.slice(cursor, cursor + 4).map(check)));
  if (cursor % 40 === 0) console.log(`Checked ${Math.min(cursor + 4, inputs.length)}/${inputs.length} original multiple-hop URLs.`);
}
const summary = {
  total: results.length,
  passed: results.filter(entry => entry.passed).length,
  failed: results.filter(entry => !entry.passed).length,
  multipleHopUrls: results.filter(entry => entry.hops >= 2).length,
  localhostDestinations: results.filter(entry => new URL(entry.observedDestination).hostname === 'localhost').length,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({ checkedAt: new Date().toISOString(), baseline, summary, results }, null, 2) + '\n');
console.log(JSON.stringify({ output, ...summary }, null, 2));
if (summary.failed) process.exitCode = 1;
