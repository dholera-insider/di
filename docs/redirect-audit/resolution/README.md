# Code fixes completed; remaining server URLs

Verified on 15 December 2026 at 17:21 IST using the production Next.js build, real HTTP requests, and the current public Sanity content. The verifier started a temporary local production server and stopped it when finished. No CMS responses were mocked.

| Original problem URLs | Result |
| --- | ---: |
| Fixed by the application changes after deployment | 201 |
| Also require a change to the existing upstream HTTP redirect | 15 |
| Total original URLs | 216 |
| Passed actual application HTTP verification | 216 |
| Application verification failures | 0 |
| Maximum application redirect hops | 1 |
| Redirect destinations pointing to localhost | 0 |

## Completed in this repository

[src/middleware.js](../../../src/middleware.js) resolves old prefixes, old index pages, alternate article sections, trailing slashes and the public host/scheme together. It redirects straight to the final HTTPS www URL and preserves query strings. Article redirects use the fixed public origin, which removes the localhost destination bug.

[next.config.mjs](../../../next.config.mjs) removes the earlier redirect rules and disables the framework's separate slash redirect. [src/app/sitemap.js](../../../src/app/sitemap.js) includes the public events index.

- [201 URLs fixed in application code](fixed-in-code.csv)
- [15 URLs left for server configuration](server-side-remaining.csv)
- [Actual HTTP response evidence for all 216](verification.json)
- [Verification summary](summary.json)

The production website has not been deployed or changed. The 201 count describes the code fix verified in the local production build, not a claim that 201 live URLs have already changed. The 15 server-dependent URLs also pass the application checks, but their public HTTP requests receive a separate server redirect before reaching the app.

## Why these 15 need server work

Each of the 15 currently returns an upstream HTTP 301 to an intermediate HTTPS URL. The final canonical URL requires a further application redirect. The verifier checked those public HTTP responses directly; the CSV records each observed Location and its intended final destination.

The affected URLs are:

```text
http://dholerainsider.com/contact
http://dholerainsider.com/
http://dholerainsider.com/about-dholera-sir
http://dholerainsider.com/dholera-sir-blogs
http://dholerainsider.com/dholera-sir-updates
http://dholerainsider.com/inside-dholera
http://www.dholerainsider.com/inside-dholera
http://dholerainsider.com/blogs
http://www.dholerainsider.com/blogs
http://dholerainsider.com/blogs/dholera-land-investment-for-nris
http://www.dholerainsider.com/blogs/dholera-land-investment-for-nris
http://dholerainsider.com/inside-dholera/abcd-building-dholera-sir
http://www.dholerainsider.com/inside-dholera/abcd-building-dholera-sir
http://dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera
http://www.dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera
```

After deploying the application fix, change the upstream HTTP rules to redirect directly to the CSV's final destination, or let the updated application resolve the original request. See [the server configuration example](../../../ops/nginx/redirect-resolution.conf.example). Existing HTTPS proxy behavior should be retained unless inspection of the active server configuration shows an additional redirect there.

The active Nginx/CDN configuration is unavailable in this workspace and has not been edited. Updating Sanity content links is useful for removing redirects from normal navigation, but is not required for these incoming URLs to resolve in one application hop.

## Verification commands

```powershell
node --test scripts/article-routing.test.mjs
node scripts/verify-redirect-fixes.mjs
```

The second command checks the existing production build and writes the two CSVs plus HTTP evidence. Run `npm.cmd run build` first if runtime source changes.

After deploying to production, verify the actual public chains:

```powershell
node scripts/check-redirect-baseline.mjs
```

Success on the live website means all 216 original URLs reach their final public destination with at most one redirect and no localhost destinations. The public chain cannot be certified until deployment and the server changes are complete.
