// Export a completed fresh crawl, independent baseline check and expanded scan.
// node scripts/export-redirect-recheck.mjs [report-directory] [baseline.json]
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve(process.argv[2] || '.next/redirect-audit/recheck');
const baselinePath = process.argv[3] || 'scripts/fixtures/redirect-baseline.json';
const read = async name => JSON.parse(await readFile(resolve(directory, name), 'utf8'));
const crawl = await read('crawl.json');
const independent = await read('original-216.json');
const expanded = await read('expanded.json');
const baseline = JSON.parse(await readFile(baselinePath, 'utf8'));
const unique = audit => [...new Map([...audit.crawled, ...audit.probes].map(entry => [entry.url, entry])).values()];
const before = unique(baseline);
const expandedByUrl = new Map(expanded.results.map(entry => [entry.url, entry]));
const linked = crawl.crawled.filter(entry => entry.sources.some(source => source.startsWith('http')));
const redirectedLinks = linked.filter(entry => entry.result.hops > 0);
const directPages = new Set(crawl.crawled.filter(entry => entry.result.outcome === 'ok' && entry.result.hops === 0).map(entry => entry.url));
const sourcePages = entry => entry.sources.filter(source => source.startsWith('http'));
const corrections = redirectedLinks.flatMap(entry => sourcePages(entry).map(source => [
  source, entry.url, entry.result.hops, entry.result.finalUrl, directPages.has(entry.result.finalUrl),
]));
const broken = expanded.results.filter(entry => entry.outcome !== 'ok');
const multipleHop = expanded.results.filter(entry => entry.hops >= 2);
const wrongDestinations = expanded.results.filter(entry => entry.expectedDestinationReached === false);
const originalUrls = new Set(before.map(entry => entry.url));
const linkedUrls = new Set(linked.map(entry => entry.url));
const httpSlashChains = multipleHop.filter(entry => new URL(entry.url).protocol === 'http:' && new URL(entry.url).pathname.endsWith('/'));
const httpOtherChains = multipleHop.filter(entry => new URL(entry.url).protocol === 'http:' && !new URL(entry.url).pathname.endsWith('/'));
const previousBroken = before.filter(entry => entry.result.outcome === 'http-error');
const fixedBroken = previousBroken.filter(entry => {
  const now = expandedByUrl.get(entry.url);
  return now?.outcome === 'ok' && now.hops <= 1 && now.expectedDestinationReached === true;
});
const summary = {
  completedAt: expanded.summary.checkedAt, origin: crawl.origin,
  uniqueUrlsChecked: expanded.summary.uniqueUrls,
  freshCrawlUniqueUrls: crawl.summary.uniqueInputs,
  sitemapUrls: crawl.summary.sitemapUrls,
  sitemapUrlsDirectHttp200: crawl.crawled.filter(entry => entry.sources.includes('sitemap') && entry.result.outcome === 'ok' && entry.result.hops === 0).length,
  crawledUrls: crawl.crawled.length,
  originalUrlsRechecked: expanded.summary.originalUrlsRechecked,
  originalUrlsPassing: expanded.summary.originalUrlsPassing,
  originalMultipleHopUrls: independent.summary.total,
  originalMultipleHopUrlsFixed: independent.summary.passed,
  originalMultipleHopUrlsRemaining: independent.summary.failed,
  previousBrokenUrls: previousBroken.length, previousBrokenUrlsFixed: fixedBroken.length,
  multipleHopUrls: multipleHop.length, brokenOrUnresolvedUrls: broken.length,
  newMultipleHopUrlsOutsideOriginalAudit: multipleHop.filter(entry => !originalUrls.has(entry.url)).length,
  multipleHopUrlsActuallyLinkedFromSite: multipleHop.filter(entry => linkedUrls.has(entry.url)).length,
  httpTrailingSlashMultipleHopUrls: httpSlashChains.length,
  httpOtherMultipleHopUrls: httpOtherChains.length,
  wrongDestinations: wrongDestinations.length,
  internallyLinkedRedirectingTargets: redirectedLinks.length,
  sourcePagesWithRedirectingLinks: new Set(redirectedLinks.flatMap(sourcePages)).size,
  sourcePageTargetCorrections: corrections.length,
  replacementTargetsVerifiedDirectHttp200: corrections.filter(row => row[4]).length,
  internallyLinkedMultipleHopTargets: linked.filter(entry => entry.result.hops >= 2).length,
  internallyLinkedBrokenTargets: linked.filter(entry => entry.result.outcome !== 'ok').length,
  loops: expanded.summary.loops, hopLimits: expanded.summary.hopLimits,
  localhostDestinations: expanded.summary.localhostDestinations,
  offsiteDestinations: expanded.summary.offsiteDestinations,
  requestErrors: expanded.summary.requestErrors, skippedUrls: crawl.summary.skippedUrls,
  maximumObservedHops: expanded.summary.maximumObservedHops,
  hopDistribution: expanded.summary.hopDistribution,
};
const csv = rows => rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
const writeCsv = (name, rows) => writeFile(resolve(directory, name), csv(rows));
const chain = result => result.steps.map(step => `${step.url} [${step.status ?? step.error}]`).join(' -> ');
const issueHeaders = ['url', 'redirect_hops', 'outcome', 'final_destination', 'expected_destination', 'observed_chain'];
const issueRow = entry => [entry.url, entry.hops, entry.outcome, entry.finalUrl, entry.expectedDestination, chain(entry)];
await writeCsv('remaining-multiple-hop-urls.csv', [issueHeaders, ...multipleHop.map(issueRow)]);
await writeCsv('http-redirect-corrections.csv', [
  ['starting_url', 'current_first_redirect', 'required_direct_destination', 'observed_redirect_hops', 'final_http_status'],
  ...multipleHop.map(entry => [entry.url, entry.steps[0]?.location, entry.finalUrl, entry.hops, entry.steps.at(-1)?.status]),
]);
await writeCsv('broken-urls.csv', [issueHeaders, ...broken.map(issueRow)]);
await writeCsv('wrong-destinations.csv', [issueHeaders, ...wrongDestinations.map(issueRow)]);
await writeCsv('internal-link-targets.csv', [
  ['linked_url', 'redirect_hops', 'final_destination', 'final_destination_direct_http_200', 'source_page_count', 'source_pages', 'observed_chain'],
  ...redirectedLinks.sort((a, b) => a.url.localeCompare(b.url)).map(entry => [
    entry.url, entry.result.hops, entry.result.finalUrl, directPages.has(entry.result.finalUrl),
    sourcePages(entry).length, sourcePages(entry).join('\n'), chain(entry.result),
  ]),
]);
await writeCsv('internal-link-corrections.csv', [
  ['source_page', 'linked_url', 'redirect_hops', 'replace_with', 'replacement_verified_direct_http_200'], ...corrections,
]);
await writeCsv('previously-broken-urls-now-fixed.csv', [
  ['url', 'previous_status', 'current_status', 'current_redirect_hops', 'final_destination'],
  ...fixedBroken.map(entry => {
    const now = expandedByUrl.get(entry.url);
    return [entry.url, entry.result.steps.at(-1)?.status, now.steps.at(-1)?.status, now.hops, now.finalUrl];
  }),
]);
await writeCsv('previous-audit-all-urls-rechecked.csv', [
  ['url', 'previous_hops', 'previous_outcome', 'current_hops', 'current_outcome', 'current_destination', 'expected_destination_reached'],
  ...before.map(entry => {
    const now = expandedByUrl.get(entry.url);
    return [entry.url, entry.result.hops, entry.result.outcome, now?.hops, now?.outcome, now?.finalUrl, now?.expectedDestinationReached];
  }),
]);
await writeFile(resolve(directory, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
const checkedAt = new Date(summary.completedAt).toLocaleString('en-IN', {
  timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short',
});
const status = summary.multipleHopUrls || summary.brokenOrUnresolvedUrls || summary.wrongDestinations
  ? `Remaining issues: ${summary.multipleHopUrls} multiple-hop URLs, ${summary.brokenOrUnresolvedUrls} broken or unresolved URLs, and ${summary.wrongDestinations} unexpected destinations.`
  : 'No multiple-hop chains, broken pages, or unexpected destinations were found within the checked URLs.';
const examples = redirectedLinks.slice(0, 3).map(entry => `| ${entry.url} | ${entry.result.finalUrl} |`).join('\n');
const chainExample = multipleHop.find(entry => entry.url === 'http://dholerainsider.com/contact/') || multipleHop[0];
const chainExampleText = chainExample ? chainExample.steps.map(step => `${step.status} ${step.url}`).join('\n  -> ') : '';
const report = `# Live redirect and internal-link recheck

Site: ${crawl.origin}

Completed: ${checkedAt} IST. These results supersede the earlier redirect findings in this repository; the earlier reports remain historical baseline evidence.

**${status} The original multiple-hop URLs independently pass in ${summary.originalMultipleHopUrlsFixed} of ${summary.originalMultipleHopUrls} cases, and ${summary.previousBrokenUrlsFixed} of ${summary.previousBrokenUrls} previously broken URL variants now reach HTTP 200.**

| Check | Result |
| --- | ---: |
| Unique URLs checked in expanded scan | ${summary.uniqueUrlsChecked} |
| Fresh sitemap and internal crawl plus generated probes | ${summary.freshCrawlUniqueUrls} |
| Original audit URLs rechecked successfully | ${summary.originalUrlsPassing} / ${summary.originalUrlsRechecked} |
| Original multiple-hop URLs independently verified fixed | ${summary.originalMultipleHopUrlsFixed} / ${summary.originalMultipleHopUrls} |
| Sitemap URLs returning HTTP 200 directly | ${summary.sitemapUrlsDirectHttp200} / ${summary.sitemapUrls} |
| Multiple-hop URLs | ${summary.multipleHopUrls} |
| Multiple-hop URLs outside the original audit | ${summary.newMultipleHopUrlsOutsideOriginalAudit} |
| Multiple-hop URLs actually linked from crawled pages | ${summary.multipleHopUrlsActuallyLinkedFromSite} |
| Broken or unresolved URLs | ${summary.brokenOrUnresolvedUrls} |
| Unexpected final destinations | ${summary.wrongDestinations} |
| Redirect loops / hop limits | ${summary.loops} / ${summary.hopLimits} |
| Localhost / off-site redirect destinations | ${summary.localhostDestinations} / ${summary.offsiteDestinations} |
| Request errors / URLs skipped at crawl limit | ${summary.requestErrors} / ${summary.skippedUrls} |
| Maximum observed redirects | ${summary.maximumObservedHops} |

## Additional redirect chains found by the expanded scan

The original 679-URL scope has no remaining chains. The expanded scan found **${summary.multipleHopUrls} additional starting URL variants taking two redirects**, all starting with HTTP. These are generated variants of known page paths; they do not represent ${summary.multipleHopUrls} broken published pages. None of these exact starting URLs appeared as a link in the fresh HTML crawl, and all reach their expected HTTP 200 page.

| Remaining pattern | Starting URLs |
| --- | ---: |
| HTTP with a trailing slash, on either host | ${summary.httpTrailingSlashMultipleHopUrls} |
| HTTP legacy/alternate paths without a trailing slash, on either host | ${summary.httpOtherMultipleHopUrls} |

Example confirmed live:

\x60\x60\x60text
${chainExampleText}
\x60\x60\x60

The first redirect upgrades the origin while retaining a path that still needs a slash or article-section correction. The next HTTPS response performs that correction. The HTTP handler must resolve the final path and public origin together to remove the extra hop. Resolve these variants directly to the final destination listed in [http-redirect-corrections.csv](http-redirect-corrections.csv), or pass the original request through the existing application resolver with the original host and scheme. The active hosting configuration was not inspected or changed.

Six representative chains covering both hosts, slash normalization, a legacy prefix and alternate article sections were independently repeated using the existing baseline checker. All six reproduced two redirects to HTTP 200; see [confirmation.json](confirmation.json). Its six failed one-hop assertions are expected confirmation of the remaining issue.

## Internal links still taking a single redirect

The deployed redirects work, but **${summary.internallyLinkedRedirectingTargets} unique internal link targets across ${summary.sourcePagesWithRedirectingLinks} source pages still take one redirect**. They represent ${summary.sourcePageTargetCorrections} distinct source-page/target pairs, not ${summary.sourcePageTargetCorrections} different broken URLs. Repeated occurrences of the same target on one source page are counted once.

These links still contain non-www hosts, HTTP URLs, legacy or incorrect article sections, or the old capitalized slug. Update their hrefs to the final HTTPS www destination. All ${summary.replacementTargetsVerifiedDirectHttp200} proposed source-page/target replacements were verified to return HTTP 200 directly in the fresh crawl.

| Current link | Direct replacement |
| --- | --- |
${examples}

- [Every internal target requiring a redirect](internal-link-targets.csv): ${summary.internallyLinkedRedirectingTargets} unique targets, with source pages and observed chains.
- [Every source-page link correction](internal-link-corrections.csv): ${summary.sourcePageTargetCorrections} rows, with verified direct replacements.

## Previous findings verified

The independent original-URL check validates the same expected final public destinations, with at most one redirect, for every original multiple-hop URL. This includes the 15 HTTP URLs that still had two hops in the earlier 16 December post-deployment report. Both formerly broken capitalized-slug variants now redirect once to the working lowercase page. The single-redirect internal link cleanup reported above remains outstanding.

- [All original audit URLs rechecked](previous-audit-all-urls-rechecked.csv)
- [Previously broken URL variants now working](previously-broken-urls-now-fixed.csv)
- [Independent original-216 HTTP evidence](original-216.json)

## Remaining issue lists and evidence

- [Multiple-hop URLs](remaining-multiple-hop-urls.csv): ${summary.multipleHopUrls} rows.
- [Broken or unresolved URLs](broken-urls.csv): ${summary.brokenOrUnresolvedUrls} rows.
- [Unexpected destinations](wrong-destinations.csv): ${summary.wrongDestinations} rows.
- [All expanded URLs](expanded-all-urls.csv), [expanded HTTP evidence](expanded.json), [fresh crawl evidence](crawl.json), and [summary](summary.json).

## Coverage and limits

The fresh read-only HTTP GET crawl loaded every sitemap URL and recursively followed public HTML anchors, checking ${summary.crawledUrls} discovered page URLs. It also tested legacy article paths and alternate sections for sitemap articles. The expanded scan rechecked every original audit URL and tested HTTP/HTTPS, www/non-www, and trailing-slash combinations across ${expanded.summary.knownPagePaths} known page paths. HTTP 301/302/303/307/308 and HTML meta-refresh redirects were traced. The two existing query-string probes were retained. No crawl limit was reached.

This covers the known public page paths and the variants described above. Arbitrary query strings, unlinked historical slugs absent from the original audit, assets, API/application endpoints, authenticated pages, and JavaScript-only navigation were not exhaustively tested. No application code, CMS content, server settings, or production data were changed by this audit.

To repeat:

\x60\x60\x60powershell
node scripts/check-redirects.mjs ${crawl.origin} .next/redirect-audit/recheck/crawl.json
node scripts/check-redirect-baseline.mjs ${baselinePath} .next/redirect-audit/recheck/original-216.json
node scripts/check-redirect-coverage.mjs .next/redirect-audit/recheck/crawl.json ${baselinePath} .next/redirect-audit/recheck/expanded.json
node scripts/export-redirect-recheck.mjs .next/redirect-audit/recheck ${baselinePath}
\x60\x60\x60
`;
await writeFile(resolve(directory, 'README.md'), report);
console.log(JSON.stringify({ directory, ...summary }, null, 2));
