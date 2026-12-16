# Live post-deployment redirect check

Site: https://www.dholerainsider.com

Completed: 16 December 2026 at 10:51 am IST. Read-only HTTP GET checks against the deployed public website.

**201 of the original 216 multiple-hop URLs are fixed on the live site. The other 15 still have two redirects.** Both the independent original-URL recheck and the full crawl agree. No new multiple-hop URLs appeared within this crawl.

| Check | Result |
| --- | ---: |
| Unique URLs checked | 679 |
| Original problem URLs rechecked | 216 |
| Original URLs now reaching their expected public HTTP 200 destination with at most one redirect | 201 |
| Original URLs still taking two redirects | 15 |
| Current multiple-hop URLs across the full crawl | 15 |
| Internally linked multiple-hop targets | 1 |
| Sitemap URLs returning HTTP 200 directly | 131 / 131 |
| Additional broken URL variants returning HTTP 404 | 2 |
| Localhost redirect destinations | 0 |
| Observed redirect loops | 0 |
| Request errors | 0 |
| URLs skipped at crawl limit | 0 |

## Remaining 15 multiple-hop URLs

All 15 are HTTP URLs. They receive a server HTTP 301 to an intermediate HTTPS URL, followed by the application's HTTP 308 to the final canonical URL, then HTTP 200. The application changes are deployed and working; the remaining issue is the upstream HTTP redirect.

| Starting URL | Redirect hops | Final destination (HTTP 200) |
| --- | ---: | --- |
| http://dholerainsider.com/ | 2 | https://www.dholerainsider.com/ |
| http://dholerainsider.com/about-dholera-sir | 2 | https://www.dholerainsider.com/about-dholera-sir |
| http://dholerainsider.com/blogs | 2 | https://www.dholerainsider.com/dholera-sir-updates |
| http://dholerainsider.com/blogs/dholera-land-investment-for-nris | 2 | https://www.dholerainsider.com/dholera-sir-blogs/dholera-land-investment-for-nris |
| http://dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera | 2 | https://www.dholerainsider.com/about-dholera-sir/tata-semiconductor-plant-in-dholera |
| http://dholerainsider.com/contact | 2 | https://www.dholerainsider.com/contact |
| http://dholerainsider.com/dholera-sir-blogs | 2 | https://www.dholerainsider.com/dholera-sir-blogs |
| http://dholerainsider.com/dholera-sir-updates | 2 | https://www.dholerainsider.com/dholera-sir-updates |
| http://dholerainsider.com/inside-dholera | 2 | https://www.dholerainsider.com/about-dholera-sir |
| http://dholerainsider.com/inside-dholera/abcd-building-dholera-sir | 2 | https://www.dholerainsider.com/about-dholera-sir/abcd-building-dholera-sir |
| http://www.dholerainsider.com/blogs | 2 | https://www.dholerainsider.com/dholera-sir-updates |
| http://www.dholerainsider.com/blogs/dholera-land-investment-for-nris | 2 | https://www.dholerainsider.com/dholera-sir-blogs/dholera-land-investment-for-nris |
| http://www.dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera | 2 | https://www.dholerainsider.com/about-dholera-sir/tata-semiconductor-plant-in-dholera |
| http://www.dholerainsider.com/inside-dholera | 2 | https://www.dholerainsider.com/about-dholera-sir |
| http://www.dholerainsider.com/inside-dholera/abcd-building-dholera-sir | 2 | https://www.dholerainsider.com/about-dholera-sir/abcd-building-dholera-sir |

For example:

```text
http://dholerainsider.com/contact
  -> 301 https://dholerainsider.com/contact
  -> 308 https://www.dholerainsider.com/contact
  -> 200
```

Change the upstream HTTP redirect to the final destination in the table, or pass the original request to the updated application so it can combine the protocol, host and article-path changes. The active hosting configuration was not changed during this check.

## Separate broken links

Two internally linked variants of the same incorrectly capitalized article slug still return HTTP 404. These are not part of the remaining 15 redirect chains. The lowercase replacement was checked in this live crawl and returns HTTP 200 directly.

| Broken URL | Verified replacement |
| --- | --- |
| https://www.dholerainsider.com/dholera-sir-blogs/dholera-SIR-plot-price-evolution | https://www.dholerainsider.com/dholera-sir-blogs/dholera-sir-plot-price-evolution |
| https://dholerainsider.com/dholera-sir-blogs/dholera-SIR-plot-price-evolution | https://www.dholerainsider.com/dholera-sir-blogs/dholera-sir-plot-price-evolution |

The source-page references are included in the broken-link CSV.

## Evidence and URL lists

- [Remaining 15 multiple-hop URLs](remaining-multiple-hop-urls.csv)
- [Additional 2 broken URL variants and verified replacements](broken-urls.csv)
- [All remaining issues: 17 unique starting URLs](all-remaining-issues.csv)
- [Original 201 URLs confirmed fixed on production](original-216-fixed.csv)
- [All 679 tested URLs](all-tested-urls.csv)
- [Fresh crawl evidence](crawl.json), [independent original-216 evidence](original-216.json), and [summary](summary.json)

## Coverage

The crawl covered every live sitemap URL, recursively discovered public HTML anchor links, both legacy prefixes and alternate sections for every sitemap article, and representative HTTP/HTTPS, www/non-www, slash and query-string variants. It followed HTTP 301/302/303/307/308 and HTML meta-refresh redirects. The original 216 URLs were also checked independently against their expected final public destinations. No crawl limit was reached.

This does not enumerate arbitrary possible query strings, unpublished/unlinked historical slugs, authenticated pages, or arbitrary JavaScript navigation. Application endpoints and asset URLs are excluded from page discovery. No application code, CMS content, or server settings were changed during this post-deployment audit.
