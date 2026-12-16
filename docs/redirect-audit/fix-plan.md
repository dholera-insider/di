# Fixing the 216 multiple-hop URLs

**Code-side work is complete and verified against the built application with real HTTP and current CMS content. Of the 216 original URLs, 201 are resolved by the application changes after deployment; 15 also need the existing upstream HTTP redirect changed.** See [the completed-work report and exact remaining server list](resolution/README.md).

The application now resolves each legacy or alternate article URL to its final owning section and constructs an absolute HTTPS www destination. It combines section, slash, and public host/scheme changes in one HTTP 308 response and preserves query strings. New CMS articles use the same resolver; this does not require maintaining 216 individual rules.

For example:

```text
http://dholerainsider.com/blogs/tata-semiconductor-plant-in-dholera/
  -> 308 https://www.dholerainsider.com/about-dholera-sir/tata-semiconductor-plant-in-dholera
  -> 200
```

This is the intended deployed behavior. The production server has not been changed by this local fix.

[final-redirect-targets.csv](final-redirect-targets.csv) lists the intended source and final public destination for each of the 216 original cases. Every destination was verified as a direct HTTP 200 page in the baseline. This is a review/reference file; the application resolves current CMS ownership dynamically.

## Application changes prepared

- [middleware.js](../../src/middleware.js) handles both old prefixes, both old index pages, alternate article sections, trailing slashes, and public host/protocol normalization. It uses the fixed public origin for article redirects, preventing localhost from appearing in the destination. Non-article requests do not perform CMS lookups. Canonical URLs continue directly; normal local development and preview page URLs keep their own origins.
- [next.config.mjs](../../next.config.mjs) removes the earlier redirects that created intermediate hops and enables `skipTrailingSlashRedirect` so middleware can combine slash removal with the final destination. Next.js configuration redirects execute before middleware; the [Next.js 15 middleware documentation](https://nextjs.org/docs/15/app/api-reference/file-conventions/middleware) documents both the execution order and the slash flag.
- [sitemap.js](../../src/app/sitemap.js) adds the existing public events index, fixing the missing-page coverage check discovered during the audit.

## Production steps still required

1. Deploy the application through the existing deployment workflow. Deploy this before removing any hosting redirects: the previous app does not normalize HTTP on its own.
2. Merge [the prepared Nginx example](../../ops/nginx/redirect-resolution.conf.example) into the existing page proxy locations for HTTP on both hosts, HTTPS non-www, and HTTPS www. Remove any unconditional HTTP/host/slash `return` or redirect rules that answer before the application. Pass the original public host and scheme to Next.js using overwritten `X-Forwarded-Host` and `X-Forwarded-Proto` headers. Keep the actual upstream, TLS certificates, ACME handling, static locations and existing operational settings. A CDN's automatic HTTP/host redirects must also be accounted for if present. See the [Nginx proxy header documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header).
3. Validate the actual merged configuration with `sudo nginx -t`, then reload with `sudo systemctl reload nginx` after validation succeeds. The active server configuration and SSH access are not available in this workspace, so the example has not been validated by Nginx or installed on production.
4. Optionally update links stored in Sanity to point directly to their verified final public URLs. Use [the source-page correction list](internal-links.csv), which contains the referring page and replacement. This removes the redirects from normal navigation. It is not necessary to complete the one-hop incoming redirect fix; the middleware resolves those incoming URLs while old content links remain. CMS records have not been edited.
5. Clear any relevant CDN/server redirect caches. Browsers may retain previously cached permanent redirects, so verify with fresh HTTP requests as well.
6. Re-run the read-only live crawl and export to a new directory, preserving the baseline:

```powershell
node scripts/check-redirects.mjs https://www.dholerainsider.com .next/redirect-audit/after-fix.json
node scripts/export-redirect-audit.mjs .next/redirect-audit/after-fix.json docs/redirect-audit/after-fix
node scripts/check-redirect-baseline.mjs
```

Acceptance criteria: each of the [216 original problem URLs](latest/multiple-hop-urls.csv) reaches its verified public destination with one redirect at most, canonical pages return HTTP 200 directly, no Location header points to localhost, and no redirect loops or request errors occur. Recheck the original list as well as newly discovered URLs: a new crawl can change its inventory when content links are edited.

## Local verification

`node --test scripts/article-routing.test.mjs` passed all 15 tests. The regression suite replayed 677 previously valid or localhost-bound URLs, including all 216 original multiple-hop URLs, using CMS routing metadata inferred from the verified canonical pages. Every formerly redirecting input resolved in one application redirect. It also checks public and localhost proxy origins, query strings, legacy indexes, featured projects, CMS failures, cache refreshes, sitemap coverage, and category-change loop prevention.

The replay verifies the application response and that its destination passes through middleware without another redirect. It is an offline test of the prepared code, not proof that production has been deployed or that its edge redirects have been removed. Only the post-deployment live check can establish that all 216 are fixed on the public site.

The subsequent real HTTP check, `node scripts/verify-redirect-fixes.mjs`, passed all 216 original URLs against the compiled production app with actual public CMS reads. Each redirect reached its final page with one redirect and HTTP 200. The check also confirmed the current public HTTP 301 responses for the 15 URLs in [server-side-remaining.csv](resolution/server-side-remaining.csv). These 15 still need their upstream intermediate redirect removed or combined. See [verification.json](resolution/verification.json) for the per-URL responses.

`npm.cmd run build` completed successfully with Next.js 15.1.9 after a network-enabled rerun. The repository's existing ESLint configuration reports a circular-structure error, so this is not a clean lint result. Existing Tailwind/Node warnings and the events page's dynamic-rendering diagnostic also remain. The build output includes the compiled middleware. The new live-baseline checker passed JavaScript syntax validation; it is intended to run after deployment.
