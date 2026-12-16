# Live URL redirect-hop audit

Site: https://www.dholerainsider.com

Completed: 15 December 2026 at 4:52 pm IST.

**216 of 679 unique tested URLs have two or more observed redirect hops.** This includes 14 URLs actually linked from the website and 202 additional generated variants. Counts refer to unique starting URLs, not unique articles.

| Result | URLs |
| --- | ---: |
| Sitemap and internally discovered URLs | 199 |
| Additional unique generated URLs | 480 |
| Total unique tested URLs | 679 |
| Multiple-hop URLs | 216 |
| Internally linked multiple-hop URLs | 14 |
| Multiple-hop URLs reaching public HTTP 200 | 31 |
| Multiple-hop URLs stopped at off-site destination | 185 |
| Sitemap URLs returning HTTP 200 directly | 130 of 130 |
| Internally linked URLs requiring any redirect | 58 |
| Tested URLs ending in a Location header pointing to localhost | 406 |
| Longest observed chain | 4 redirects |
| Observed redirect loops | 0 |
| Request errors | 0 |
| Crawl URLs skipped by page limit | 0 |

## Complete URL lists

- [Every multiple-hop URL](multiple-hop-urls.csv): 216 rows, including the observed chain and destination.
- [Multiple-hop URLs linked from the site](internally-linked-multiple-hop-urls.csv): 14 rows, including referring pages.
- [All tested URLs](all-urls.csv): 679 rows, including direct responses and single redirects.
- [Raw HTTP evidence](evidence.json) and [machine-readable summary](summary.json).

## Hop distribution

| Observed redirect hops | URLs |
| --- | ---: |
| 0 | 141 |
| 1 | 322 |
| 2 | 205 |
| 3 | 9 |
| 4 | 2 |

## Confirmed causes

1. Legacy article rules pass through an intermediate section. For example, the old Blogs prefix first redirects to Updates, then to About for this article:

```text
308 https://www.dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera
  -> 308 https://www.dholerainsider.com/dholera-sir-updates/tata-semiconductor-plant-in-dholera
  -> 200 https://www.dholerainsider.com/about-dholera-sir/tata-semiconductor-plant-in-dholera
```

2. HTTP and non-www URLs can add separate protocol and host redirects. Starting a legacy URL at `http://dholerainsider.com` can therefore compound its article redirects.
3. Trailing slashes add a slash-removal redirect to the tested legacy routes.
4. Some article-section redirects send visitors to `https://localhost:3000/...`. Those destinations are broken for public visitors. The audit records the Location header and stops before requesting localhost; their hop counts are observed minimums, not confirmation of a successfully completed chain.

The relevant local rules are in [next.config.mjs](../../../next.config.mjs) and [src/middleware.js](../../../src/middleware.js). Direct links should use the final public URL, and legacy redirects should resolve to the final article section and public host in one response.

## Internally linked multiple-hop targets

| Starting URL | Observed hops | Outcome |
| --- | ---: | --- |
| http://dholerainsider.com/contact | 2 | ok |
| https://dholerainsider.com/blogs/dholera-international-airport-latest-update | 2 | ok |
| https://dholerainsider.com/blogs/dholera-monorail-route-development-2025 | 2 | ok |
| https://dholerainsider.com/blogs/dholera-smart-city-development-progress-2025-2040 | 2 | ok |
| https://dholerainsider.com/blogs/jabil-to-launch-1000-crore-silicon-photonics-plant-in-dholera-smart-city | 2 | ok |
| https://dholerainsider.com/dholera-sir-blogs/dholera-sea-port-connectivity-growth | 2 | external-redirect |
| https://dholerainsider.com/dholera-sir-blogs/how-connectivity-is-shaping-dholera-growth | 2 | external-redirect |
| https://dholerainsider.com/dholera-sir-updates/abcd-building-dholera-sir | 2 | external-redirect |
| https://dholerainsider.com/dholera-sir-updates/ahmedabad-dholera-expressway-transforming-gujarat-connectivity | 2 | ok |
| https://dholerainsider.com/dholera-sir-updates/dholera-international-airport-project-update-2025 | 2 | ok |
| https://dholerainsider.com/dholera-sir-updates/dholera-solar-manufacturing-is-expanding-inox-renew | 2 | external-redirect |
| https://dholerainsider.com/dholera-sir-updates/renewable-energy-solar-park-in-dholera | 2 | external-redirect |
| https://dholerainsider.com/dholera-sir-updates/tata-semiconductor-plant-in-dholera | 2 | ok |
| https://dholerainsider.com/dholera-sir-updates/what-makes-dholera-sir-smartest-investment-in-india | 2 | external-redirect |

## Coverage and limits

The read-only audit fetches the live sitemap, recursively follows HTML anchor links, and traces HTTP 301/302/303/307/308 and HTML meta-refresh redirects. It also tests both legacy prefixes and alternate sections for every sitemap article, plus representative HTTP/HTTPS, www/non-www, trailing-slash and query-string variants. Generated probes can represent URLs that were never published; they are identified separately in the CSVs.

This covers the sitemap and public URLs discovered by this crawl. It is not an assertion that every possible URL variation was enumerated: arbitrary query strings, unpublished historical slugs, authenticated pages, arbitrary JavaScript navigation, and every host/slash combination of every article are outside this crawl. Assets and application endpoints are excluded from page discovery. Off-site redirects, including localhost, are recorded without fetching their destinations. No application or CMS settings were changed.

To repeat:

```powershell
node scripts/check-redirects.mjs https://www.dholerainsider.com .next/redirect-audit/refreshed.json
node scripts/export-redirect-audit.mjs .next/redirect-audit/refreshed.json
```
