// Read-only crawl of sitemap pages, internal links, and legacy article routes.
// node scripts/check-redirects.mjs https://www.dholerainsider.com .next/redirect-audit/live.json
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ARTICLE_SECTIONS } from '../src/lib/article-routes.mjs';

const origin = new URL(process.argv[2] || 'https://www.dholerainsider.com').origin;
const output = process.argv[3] || '.next/redirect-audit/live.json';
const hosts = new Set([new URL(origin).hostname, new URL(origin).hostname.replace(/^www\./, '')]);
const maxPages = 2000;
const maxHops = 10;
const responses = new Map();
const pages = new Map();
const probes = new Map();
const sitemapUrls = new Set();
const skipped = new Set();
const queue = [];
const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|#(\d+)|#x([\da-f]+));/gi, (entity, decimal, hex) => {
  if (decimal || hex) {
    const code = Number.parseInt(decimal || hex, decimal ? 10 : 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  }
  return ({ '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' })[entity.toLowerCase()];
});
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
  .map(([, key, double, single, bare]) => [key.toLowerCase(), decode(double ?? single ?? bare)]));

function internalUrl(value, base = origin) {
  try {
    const url = new URL(decode(value), base);
    if (!['http:', 'https:'].includes(url.protocol) || !hosts.has(url.hostname)) return null;
    url.hash = '';
    return url;
  } catch {
    return null;
  }
}

function addPage(value, source, sitemap = false) {
  const url = internalUrl(value);
  if (!url) return;
  if (sitemap) sitemapUrls.add(url.href);
  if (/^\/(?:api|studio|_next)(?:\/|$)/.test(url.pathname) || /\.(?:avif|gif|ico|jpe?g|png|svg|webp|pdf|mp4|zip|css|js|xml|txt|woff2?)$/i.test(url.pathname)) return;
  const existing = pages.get(url.href);
  if (existing) { existing.sources.add(source); return; }
  if (pages.size >= maxPages) { skipped.add(url.href); return; }
  const entry = { url: url.href, sources: new Set([source]) };
  pages.set(url.href, entry);
  queue.push(entry);
}

function getResponse(url) {
  if (responses.has(url)) return responses.get(url);
  const promise = (async () => {
    try {
      const response = await fetch(url, {
        redirect: 'manual', signal: AbortSignal.timeout(20000),
        headers: { 'user-agent': 'DholeraInsiderRedirectAudit/1.0', accept: 'text/html,application/xml;q=0.9,*/*;q=0.8' },
      });
      const contentType = response.headers.get('content-type') || '';
      const text = /(?:html|xml|text)/i.test(contentType) ? await response.text() : '';
      if (!text) await response.body?.cancel();
      const location = response.headers.get('location');
      let refresh = null;
      if (response.status === 200) {
        for (const [tag] of text.matchAll(/<meta\b[^>]*>/gi)) {
          const meta = attributes(tag);
          if (meta['http-equiv']?.toLowerCase() === 'refresh') {
            refresh = meta.content?.match(/^\s*\d+(?:\.\d+)?\s*;\s*url\s*=\s*['"]?(.+?)['"]?\s*$/i)?.[1] || null;
            if (refresh) break;
          }
        }
      }
      return { url, status: response.status, location, refresh, contentType, text };
    } catch (error) {
      return { url, status: null, error: error.cause?.message || error.message, text: '' };
    }
  })();
  responses.set(url, promise);
  return promise;
}

async function trace(url) {
  const visited = new Set();
  const steps = [];
  let current = url;
  for (let hop = 0; hop <= maxHops; hop++) {
    if (visited.has(current)) return { steps, outcome: 'loop', finalUrl: current, hops: steps.length };
    visited.add(current);
    const response = await getResponse(current);
    const target = ([301, 302, 303, 307, 308].includes(response.status) ? response.location : response.refresh);
    steps.push({ url: current, status: response.status, ...(response.error ? { error: response.error } : {}), ...(target ? { location: target, kind: response.refresh ? 'html' : 'http' } : {}) });
    if (response.error) return { steps, outcome: 'request-error', finalUrl: current, hops: steps.length - 1 };
    if (!target) return { steps, outcome: response.status === 200 ? 'ok' : 'http-error', finalUrl: current, hops: steps.length - 1 };
    const next = internalUrl(target, current);
    if (!next) return { steps, outcome: 'external-redirect', finalUrl: new URL(target, current).href, hops: steps.length };
    current = next.href;
  }
  return { steps, outcome: 'hop-limit', finalUrl: current, hops: steps.length };
}

async function readSitemap(url, seen = new Set()) {
  if (seen.has(url)) return;
  seen.add(url);
  const response = await getResponse(url);
  if (response.status !== 200) throw new Error(`${url}: sitemap returned ${response.status ?? response.error}`);
  const locations = [...response.text.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(([, value]) => internalUrl(value, url)?.href).filter(Boolean);
  if (/<sitemapindex\b/i.test(response.text)) {
    for (const location of locations) await readSitemap(location, seen);
  } else {
    for (const location of locations) addPage(location, 'sitemap', true);
  }
}

addPage(origin, 'homepage');
await readSitemap(origin + '/sitemap.xml');
console.log(`Loaded ${sitemapUrls.size} sitemap URLs; crawling pages and internal links.`);
let cursor = 0;
while (cursor < queue.length) {
  const batch = queue.slice(cursor, cursor + 4);
  cursor += batch.length;
  await Promise.all(batch.map(async entry => {
    entry.result = await trace(entry.url);
    if (entry.result.outcome !== 'ok') return;
    const response = await getResponse(entry.result.finalUrl);
    if (!/html/i.test(response.contentType)) return;
    let base = entry.result.finalUrl;
    const baseTag = response.text.match(/<base\b[^>]*>/i)?.[0];
    if (baseTag) base = internalUrl(attributes(baseTag).href, base)?.href || base;
    for (const [tag] of response.text.matchAll(/<(?:a|area)\b[^>]*>/gi)) {
      const href = attributes(tag).href;
      if (href && !href.startsWith('#')) {
        const target = internalUrl(href, base);
        if (target) addPage(target.href, entry.result.finalUrl);
      }
    }
  }));
  if (cursor % 40 === 0 || cursor >= queue.length) console.log(`Crawled ${cursor}/${queue.length} discovered URLs.`);
}

function addProbe(url, type) { probes.set(url, { url, type }); }
for (const href of sitemapUrls) {
  const url = new URL(href);
  const match = url.pathname.match(/^\/(about-dholera-sir|dholera-sir-updates|dholera-sir-blogs)\/([^/]+)$/);
  if (!match) continue;
  const [, , slug] = match;
  for (const prefix of ['blogs', 'inside-dholera', ...ARTICLE_SECTIONS]) {
    const alternate = `${origin}/${prefix}/${slug}`;
    if (alternate !== href) addProbe(alternate, prefix === 'blogs' || prefix === 'inside-dholera' ? 'legacy' : 'alternate-section');
  }
}
const samples = ['/', '/about-dholera-sir', '/dholera-sir-blogs', '/dholera-sir-updates', '/inside-dholera', '/blogs',
  '/blogs/dholera-land-investment-for-nris', '/inside-dholera/abcd-building-dholera-sir',
  '/blogs/tata-semiconductor-plant-in-dholera'];
const host = new URL(origin).hostname.replace(/^www\./, '');
for (const pathname of samples) {
  for (const scheme of ['https:', 'http:']) {
    for (const hostname of [host, `www.${host}`]) addProbe(`${scheme}//${hostname}${pathname}`, 'host-and-protocol');
  }
  if (pathname !== '/') addProbe(origin + pathname + '/', 'trailing-slash');
}
addProbe(origin + '/blogs/dholera-land-investment-for-nris?utm_source=redirect-audit', 'query-preservation');
addProbe(origin + '/inside-dholera/abcd-building-dholera-sir?utm_source=redirect-audit', 'query-preservation');
const probeEntries = [...probes.values()];
console.log(`Checking ${probeEntries.length} legacy, alternate, host, slash, and query variants.`);
for (let i = 0; i < probeEntries.length; i += 4) {
  await Promise.all(probeEntries.slice(i, i + 4).map(async entry => { entry.result = await trace(entry.url); }));
  if ((i + 4) % 80 === 0) console.log(`Checked ${Math.min(i + 4, probeEntries.length)}/${probeEntries.length} variants.`);
}
const crawled = [...pages.values()].map(entry => ({ ...entry, sources: [...entry.sources] }));
const all = [...new Map([...crawled, ...probeEntries].map(entry => [entry.url, entry])).values()];
const internalRedirects = crawled.filter(entry => entry.result.hops > 0 && entry.sources.some(source => source.startsWith('http')));
const summary = {
  sitemapUrls: sitemapUrls.size, crawledUrls: crawled.length, probeUrls: probeEntries.length, uniqueInputs: all.length, requests: responses.size,
  loops: all.filter(entry => entry.result.outcome === 'loop').length,
  hopLimits: all.filter(entry => entry.result.outcome === 'hop-limit').length,
  chains: all.filter(entry => entry.result.hops >= 2).length,
  externalRedirects: all.filter(entry => entry.result.outcome === 'external-redirect').length,
  localhostRedirects: all.filter(entry => new URL(entry.result.finalUrl).hostname === 'localhost').length,
  internalRedirects: internalRedirects.length,
  internalSourcePages: new Set(internalRedirects.flatMap(entry => entry.sources.filter(source => source.startsWith('http')))).size,
  redirectedSitemapUrls: crawled.filter(entry => sitemapUrls.has(entry.url) && entry.result.hops > 0).length,
  crawlErrors: crawled.filter(entry => entry.result.outcome !== 'ok').length,
  probeErrors: probeEntries.filter(entry => entry.result.outcome !== 'ok').length,
  skippedUrls: skipped.size,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({ checkedAt: new Date().toISOString(), origin, limits: { maxPages, maxHops }, summary, crawled, probes: probeEntries, skipped: [...skipped] }, null, 2) + '\n');
const directPages = new Set(crawled.filter(entry => entry.result.outcome === 'ok' && entry.result.hops === 0).map(entry => entry.url));
const rows = [['source_page', 'linked_url', 'redirect_hops', 'observed_outcome', 'observed_destination', 'suggested_destination', 'destination_verified_http_200']];
for (const entry of crawled.filter(entry => entry.result.hops > 0 || entry.result.outcome !== 'ok')) {
  let destination = new URL(entry.result.finalUrl);
  if (destination.hostname === 'localhost') destination = new URL(destination.pathname + destination.search, origin);
  destination.pathname = destination.pathname.replace('dholera-SIR-plot-price-evolution', 'dholera-sir-plot-price-evolution');
  for (const source of entry.sources.filter(source => source.startsWith('http'))) {
    rows.push([source, entry.url, entry.result.hops, entry.result.outcome, entry.result.finalUrl, destination.href, directPages.has(destination.href)]);
  }
}
const csvOutput = output.replace(/\.json$/i, '') + '-internal-links.csv';
await writeFile(csvOutput, rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n');
console.log(JSON.stringify({ output, csvOutput, ...summary }, null, 2));
if (summary.loops || summary.hopLimits || summary.crawlErrors) process.exitCode = 1;
