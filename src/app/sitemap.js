import { client } from "@/sanity/lib/client";
import { getArticlePath } from "@/lib/article-routes.mjs";
import { PUBLIC_STATIC_PAGES } from "@/lib/public-static-pages.mjs";

const BASE_URL = "https://www.dholerainsider.com";

export const revalidate = 60;

const sitemapClient = client.withConfig({
  useCdn: false,
  perspective: "published",
});

const POSTS_QUERY = `
  *[
    _type == "post" &&
    $category in categories[]->title &&
    site == "dholera-insider" &&
    (noIndex == null || noIndex == false) &&
    defined(slug.current)
  ]{
    "slug": slug.current,
    categories[]->{title},
    _updatedAt
  }
`;

export default async function sitemap() {
  const [blogs, updates, aboutDholera] = await Promise.all([
    sitemapClient.fetch(POSTS_QUERY, { category: "Blog" }, {
      cache: "force-cache",
      next: { revalidate: 60, tags: ["posts"] },
    }),
    sitemapClient.fetch(POSTS_QUERY, { category: "Updates" }, {
      cache: "force-cache",
      next: { revalidate: 60, tags: ["posts"] },
    }),
    sitemapClient.fetch(POSTS_QUERY, { category: "project-Info" }, {
      cache: "force-cache",
      next: { revalidate: 60, tags: ["posts"] },
    }),
  ]);

  const articleUrls = new Map();
  const articleFeeds = [
    { posts: blogs, changeFrequency: "daily", priority: 0.8 },
    { posts: updates, changeFrequency: "daily", priority: 0.7 },
    { posts: aboutDholera, changeFrequency: "monthly", priority: 0.7 },
  ];
  for (const { posts, changeFrequency, priority } of articleFeeds) {
    for (const post of posts) {
      const pathname = getArticlePath(post);
      if (!pathname) continue;
      articleUrls.set(pathname, {
        url: BASE_URL + pathname,
        lastModified: post._updatedAt,
        changeFrequency,
        priority,
      });
    }
  }

  return [
    ...PUBLIC_STATIC_PAGES.map(({ url, priority, changeFrequency }) => ({
      url,
      priority,
      changeFrequency,
    })),
    ...articleUrls.values(),
  ];
}
