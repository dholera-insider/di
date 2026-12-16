# Redirect audit — 15 December 2026

The live site has redirect chains, unnecessary internal redirects, and a critical redirect destination error. No redirect loops were observed within the public URLs checked. Some routes leave the public site for localhost, so those routes cannot be described as successfully reaching their destination.

## Scope and results

Read-only HTTP GET crawl of `https://www.dholerainsider.com`, completed at 13:39 IST. Followed HTTP redirects and HTML meta refresh redirects, crawled sitemap pages and HTML anchor links, and tested legacy article URLs, alternate article sections, HTTP/HTTPS, www/non-www, trailing slashes, and query strings.

| Check | Result |
| --- | ---: |
| Unique starting URLs checked | 679 |
| Sitemap URLs | 130 |
| Sitemap URLs returning HTTP 200 without redirects | 130 |
| Sitemap and discovered internal URLs crawled | 199 |
| Additional URL variants tested | 491, with some overlap with the crawl |
| Observed redirect loops / redirect hop limits | 0 / 0 |
| Starting URLs with at least two redirect hops | 216 |
| Longest observed chain | 4 redirects |
| Starting URLs ending in a redirect to localhost | 406 |
| Distinct public responses with a localhost Location header | 222 |
| Internally linked targets requiring redirects | 58 |
| Source pages containing those redirecting links | 52 |
| Internal targets redirecting to localhost | 10 |
| Internally linked URL variants ending in HTTP 404 | 2, for the same incorrectly capitalized slug |

The 406 count includes generated legacy and alternate-section probes; it does not mean 406 published articles are broken. Of the 199 crawled URLs, 12 failed to reach a public HTTP 200 page: 10 redirected to localhost and 2 ended in HTTP 404. No crawl limit was reached. Off-site destinations were recorded without following them for further loop detection. This was an HTML/server redirect audit, not a browser execution audit of arbitrary JavaScript redirects or an authenticated crawl.

## 1. Critical: article redirects point to localhost

Confirmed live example:

```text
GET https://www.dholerainsider.com/dholera-sir-updates/dholera-land-investment-for-nris
308 Location: https://localhost:3000/dholera-sir-blogs/dholera-land-investment-for-nris
```

The correct public destination returns HTTP 200 directly:

<https://www.dholerainsider.com/dholera-sir-blogs/dholera-land-investment-for-nris>

Another confirmed example is `/about-dholera-sir/dholera-legal-land-investment-guide`, which redirects to `https://localhost:3000/dholera-sir-blogs/dholera-legal-land-investment-guide`.

In [middleware.js](../../src/middleware.js), the article redirect clones `request.nextUrl` and changes only the pathname. An internal origin supplied to the application therefore survives into the public Location header. A local, mocked reproduction using a localhost request origin produced the same error. The deployed proxy configuration was not inspected.

The proposed first fix is to construct the article destination using the existing public `ARTICLE_ORIGIN`, retaining the query string:

```diff
-import { getArticlePath } from "./lib/article-routes.mjs";
+import { ARTICLE_ORIGIN, getArticlePath } from "./lib/article-routes.mjs";

-      const destination = request.nextUrl.clone();
-      destination.pathname = pathname;
+      const destination = new URL(pathname, ARTICLE_ORIGIN);
+      destination.search = request.nextUrl.search;
```

This proposed change was evaluated in memory against 15 cases covering public, localhost, and loopback request origins, query preservation, redirects from both alternate sections, and direct canonical page access. All 15 checks passed. It has **not** been applied to the runtime source. It would make alternate-section redirects opened on a local development server go to the public canonical site as well.

## 2. Unnecessary internal redirects

There are 58 redirecting internal link targets across 52 source pages, representing 303 distinct source-page/target pairs. Many article links use the non-www domain; others use an old route or a section that no longer owns the article. Fourteen internally linked targets involve at least two redirects.

For example, [this article](https://www.dholerainsider.com/dholera-sir-blogs/inside-vs-outside-dholera-sir-benefit) links to `http://dholerainsider.com/contact`:

```text
http://dholerainsider.com/contact
  → 301 https://dholerainsider.com/contact
  → 308 https://www.dholerainsider.com/contact
  → 200
```

Its link should point directly to `https://www.dholerainsider.com/contact` or `/contact`.

[internal-links.csv](internal-links.csv) contains 305 source-page/target corrections: the 303 redirecting pairs plus 2 direct broken-link pairs. Every suggested replacement was present in the crawl and returned HTTP 200 without a redirect. The CSV includes the source page, old link, observed destination, hop count, and verified replacement. These content links have not been edited in Sanity.

## 3. Legacy, host, and trailing-slash chains

The wildcard `/blogs/:slug*` rule in [next.config.mjs](../../next.config.mjs) always goes through `/dholera-sir-updates/:slug*`, even when an article belongs to Blogs or About. Other rules or middleware then redirect it again.

Confirmed chain reaching a public HTTP 200 destination:

```text
https://www.dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera
  → 308 /dholera-sir-updates/tata-semiconductor-plant-in-dholera
  → 308 /about-dholera-sir/tata-semiconductor-plant-in-dholera
  → 200
```

Starting the same route at `http://dholerainsider.com` adds HTTP-to-HTTPS and non-www-to-www redirects, producing four hops. A trailing slash adds a separate slash-removal redirect to the tested old URLs.

The proposed follow-up is to resolve old article paths to their final owning section and canonical host in one response, and separately consolidate proxy protocol/host normalization. Changing only the order of the host rule would still leave the article-section chain.

The specific `/inside-dholera/abcd-building-dholera-sir` rule is also shadowed by the earlier `/inside-dholera/:slug*` wildcard. Its configured long-slug destination is never used. The actual short-slug destination currently returns HTTP 200; moving the stale rule ahead of the wildcard without checking the intended slug could introduce a regression.

## 4. Additional findings

- Internal links to `/dholera-sir-blogs/dholera-SIR-plot-price-evolution` return HTTP 404. The verified working slug is `/dholera-sir-blogs/dholera-sir-plot-price-evolution`. The CSV lists the six affected source-page/URL pairs, including non-www variants.
- The existing article-routing test suite passed 11 of 12 tests. Its failure is an existing sitemap coverage mismatch: `/dholera-events` exists as a public page but is absent from `src/app/sitemap.js`.
- Canonical article-section routing and cached-category loop-prevention checks passed in the existing tests. The old tests use the public origin for requests, which does not expose the localhost-origin redirect bug.

## Files and verification

Added the read-only [audit script](../../scripts/check-redirects.mjs), this report, and the correction CSV. No application routes, redirect rules, CMS records, proxy settings, or deployment configuration were changed.

Repeat the audit after applying and deploying fixes:

```powershell
node scripts/check-redirects.mjs https://www.dholerainsider.com .next/redirect-audit/live.json
node --test scripts/article-routing.test.mjs
```

The audit writes JSON evidence plus a correction CSV beside it and exits with a failure status if crawled URLs fail, loop, or exceed the hop limit. The current full local evidence is in [.next/redirect-audit/live.json](../../.next/redirect-audit/live.json); that directory is ignored by Git and may be replaced by a later build. No build, dev server, or lint command was run.
