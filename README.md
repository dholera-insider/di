This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Cache maintenance

Preview disposable cache storage with `npm run cache:report`. After stopping the
Next.js server, run `npm run cache:clean` to remove compiler caches. The command
keeps the built site, optimized images, and cached CMS content. The next build or
development start will regenerate compiler caches as needed.

To also remove optimized images and CMS data, preview with
`npm run cache:report -- --runtime`, then run `npm run cache:clean -- --runtime`
while the server is stopped. These caches regenerate on demand, so the first
requests after this deeper cleanup can be slower. Never delete the entire `.next`
directory on a running deployment: it contains the files needed to serve the site.

Public blog and event content uses a 60-second revalidation window. Mega Projects
image lookups use a one-hour window and run on the server. The existing secret
protected `POST /api/revalidate?secret=...` endpoint invalidates their `posts` tag,
including the sitemap and content index. Lead submissions and visitor country
responses remain uncached.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
