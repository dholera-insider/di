// Export the evidence from check-redirects.mjs without making network requests.
// node scripts/export-redirect-audit.mjs .next/redirect-audit/refreshed.json
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const input = process.argv[2] || '.next/redirect-audit/refreshed.json';
const output = resolve(process.argv[3] || '.next/redirect-audit/latest');
const audit = JSON.parse(await readFile(input, 'utf8'));
const records = new Map();

for (const entry of audit.crawled) {
  records.set(entry.url, {
    ...entry,
    discovery: 'sitemap or internal crawl',
    types: new Set(entry.sources.includes('sitemap') ? ['sitemap'] : []),
    sources: new Set(entry.sources.filter(source => source.startsWith('http'))),
  });
}
for (const entry of audit.probes) {
  const existing = records.get(entry.url);
  if (existing) existing.types.add(entry.type);
  else records.set(entry.url, {
    ...entry, discovery: 'generated variant', types: new Set([entry.type]), sources: new Set(),
  });
}

const all = [...records.values()].sort((a, b) => b.result.hops - a.result.hops || a.url.localeCompare(b.url));
const chains = all.filter(entry => entry.result.hops >= 2);
const linkedChains = chains.filter(entry => entry.sources.size > 0);
const generatedChains = chains.filter(entry => entry.discovery === 'generated variant');
const sitemapEntries = all.filter(entry => entry.types.has('sitemap'));
const histogram = new Map();
for (const entry of all) histogram.set(entry.result.hops, (histogram.get(entry.result.hops) || 0) + 1);
const localhostEntries = all.filter(entry => new URL(entry.result.finalUrl).hostname === 'localhost');
const completedChains = chains.filter(entry => entry.result.outcome === 'ok');
const redirectedLinks = all.filter(entry => entry.result.hops > 0 && entry.sources.size > 0);
const csv = rows => rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
const headers = ['url', 'observed_redirect_hops', 'discovery', 'variant_types', 'outcome', 'observed_destination', 'terminal_http_status', 'source_pages', 'observed_chain'];
const toRow = entry => {
  const { result } = entry;
  const chain = result.steps.map(step => `${step.url} [${step.status ?? step.error}]`);
  if (result.outcome === 'external-redirect') chain.push(`${result.finalUrl} [not fetched: off-site destination]`);
  return [entry.url, result.hops, entry.discovery, [...entry.types].join('; '), result.outcome,
    result.finalUrl, result.outcome === 'external-redirect' ? '' : result.steps.at(-1)?.status,
    [...entry.sources].join('\n'), chain.join(' -> ')];
};

await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'all-urls.csv'), csv([headers, ...all.map(toRow)]));
await writeFile(resolve(output, 'multiple-hop-urls.csv'), csv([headers, ...chains.map(toRow)]));
await writeFile(resolve(output, 'internally-linked-multiple-hop-urls.csv'), csv([headers, ...linkedChains.map(toRow)]));
await writeFile(resolve(output, 'evidence.json'), JSON.stringify(audit, null, 2) + '\n');

const checkedAt = new Date(audit.checkedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short' });
const maxHops = Math.max(...all.map(entry => entry.result.hops));
const exampleUrl = audit.origin + '/blogs/tata-semiconductor-plant-in-dholera';
const example = records.get(exampleUrl);
const exampleText = example ? example.result.steps.map(step => `${step.status} ${step.url}`).join('\n  -> ') : '';
const linkedTable = linkedChains.map(entry => `| ${entry.url} | ${entry.result.hops} | ${entry.result.outcome} |`).join('\n');
const summary = {
  checkedAt: audit.checkedAt, uniqueUrls: all.length, multipleHopUrls: chains.length,
  internallyLinkedMultipleHopUrls: linkedChains.length, generatedVariantMultipleHopUrls: generatedChains.length,
  multiHopReachingHttp200: completedChains.length,
  multiHopStoppedAtOffsiteDestination: chains.filter(entry => entry.result.outcome === 'external-redirect').length,
  sitemapUrls: sitemapEntries.length,
  directHttp200SitemapUrls: sitemapEntries.filter(entry => entry.result.hops === 0 && entry.result.outcome === 'ok').length,
  internallyLinkedRedirectingUrls: redirectedLinks.length, localhostDestinations: localhostEntries.length,
  maximumObservedHops: maxHops, hopDistribution: Object.fromEntries([...histogram].sort((a, b) => a[0] - b[0])),
  requestErrors: all.filter(entry => entry.result.outcome === 'request-error').length,
  loops: audit.summary.loops, hopLimits: audit.summary.hopLimits, skippedUrls: audit.summary.skippedUrls,
};
await writeFile(resolve(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');

const report = `# Live URL redirect-hop audit

Site: ${audit.origin}\n\nCompleted: ${checkedAt} IST.

**${chains.length} of ${all.length} unique tested URLs have two or more observed redirect hops.** This includes ${linkedChains.length} URLs actually linked from the website and ${generatedChains.length} additional generated variants. Counts refer to unique starting URLs, not unique articles.

| Result | URLs |
| --- | ---: |
| Sitemap and internally discovered URLs | ${audit.crawled.length} |
| Additional unique generated URLs | ${all.length - audit.crawled.length} |
| Total unique tested URLs | ${all.length} |
| Multiple-hop URLs | ${chains.length} |
| Internally linked multiple-hop URLs | ${linkedChains.length} |
| Multiple-hop URLs reaching public HTTP 200 | ${completedChains.length} |
| Multiple-hop URLs stopped at off-site destination | ${summary.multiHopStoppedAtOffsiteDestination} |
| Sitemap URLs returning HTTP 200 directly | ${summary.directHttp200SitemapUrls} of ${sitemapEntries.length} |
| Internally linked URLs requiring any redirect | ${redirectedLinks.length} |
| Tested URLs ending in a Location header pointing to localhost | ${localhostEntries.length} |
| Longest observed chain | ${maxHops} redirects |
| Observed redirect loops | ${audit.summary.loops} |
| Request errors | ${summary.requestErrors} |
| Crawl URLs skipped by page limit | ${audit.summary.skippedUrls} |

## Complete URL lists

- [Every multiple-hop URL](multiple-hop-urls.csv): ${chains.length} rows, including the observed chain and destination.
- [Multiple-hop URLs linked from the site](internally-linked-multiple-hop-urls.csv): ${linkedChains.length} rows, including referring pages.
- [All tested URLs](all-urls.csv): ${all.length} rows, including direct responses and single redirects.
- [Raw HTTP evidence](evidence.json) and [machine-readable summary](summary.json).

## Hop distribution

| Observed redirect hops | URLs |
| --- | ---: |
${[...histogram].sort((a, b) => a[0] - b[0]).map(([hops, count]) => `| ${hops} | ${count} |`).join('\n')}

## Confirmed causes

1. Legacy article rules pass through an intermediate section. For example, the old Blogs prefix first redirects to Updates, then to About for this article:

\x60\x60\x60text
${exampleText}
\x60\x60\x60

2. HTTP and non-www URLs can add separate protocol and host redirects. Starting a legacy URL at \x60http://dholerainsider.com\x60 can therefore compound its article redirects.
3. Trailing slashes add a slash-removal redirect to the tested legacy routes.
4. Some article-section redirects send visitors to \x60https://localhost:3000/...\x60. Those destinations are broken for public visitors. The audit records the Location header and stops before requesting localhost; their hop counts are observed minimums, not confirmation of a successfully completed chain.

The relevant local rules are in [next.config.mjs](../../../next.config.mjs) and [src/middleware.js](../../../src/middleware.js). Direct links should use the final public URL, and legacy redirects should resolve to the final article section and public host in one response.

## Internally linked multiple-hop targets

| Starting URL | Observed hops | Outcome |
| --- | ---: | --- |
${linkedTable}

## Coverage and limits

The read-only audit fetches the live sitemap, recursively follows HTML anchor links, and traces HTTP 301/302/303/307/308 and HTML meta-refresh redirects. It also tests both legacy prefixes and alternate sections for every sitemap article, plus representative HTTP/HTTPS, www/non-www, trailing-slash and query-string variants. Generated probes can represent URLs that were never published; they are identified separately in the CSVs.

This covers the sitemap and public URLs discovered by this crawl. It is not an assertion that every possible URL variation was enumerated: arbitrary query strings, unpublished historical slugs, authenticated pages, arbitrary JavaScript navigation, and every host/slash combination of every article are outside this crawl. Assets and application endpoints are excluded from page discovery. Off-site redirects, including localhost, are recorded without fetching their destinations. No application or CMS settings were changed.

To repeat:

\x60\x60\x60powershell
node scripts/check-redirects.mjs https://www.dholerainsider.com .next/redirect-audit/refreshed.json
node scripts/export-redirect-audit.mjs .next/redirect-audit/refreshed.json
\x60\x60\x60
`;
await writeFile(resolve(output, 'README.md'), report);
console.log(JSON.stringify({ output, ...summary }, null, 2));
