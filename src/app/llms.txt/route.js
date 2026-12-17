import { NextResponse } from "next/server";
import { getArticlePath } from "@/lib/article-routes.mjs";
import { PUBLIC_STATIC_PAGES } from "@/lib/public-static-pages.mjs";
import { client } from "@/sanity/lib/client";

export const revalidate = 60;

const BASE_URL = "https://www.dholerainsider.com";
const indexClient = client.withConfig({
  useCdn: false,
  perspective: "published",
});

const ARTICLES_QUERY = `
  *[
    _type == "post" &&
    site == "dholera-insider" &&
    (noIndex == null || noIndex == false) &&
    defined(slug.current) &&
    count(categories[@->title in $categories]) > 0
  ]
  | order(coalesce(publishedAt, _createdAt) desc, _id asc)
  {
    title,
    metaTitle,
    metaDescription,
    description,
    slug,
    categories[]->{title}
  }
`;

const EVENTS_QUERY = `
  *[
    _type == "post" &&
    !(_id in path("drafts.**")) &&
    (
      count(categories[@->title == $category || @->slug.current in $slugs]) > 0 ||
      category->title == $category ||
      category->slug.current in $slugs
    ) &&
    defined(slug.current)
  ]
  | order(coalesce(publishedAt, _createdAt) desc, _id asc)
  {
    title,
    description,
    slug
  }
`;

function markdownText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}

function markdownLink(title, url, description) {
  const label = markdownText(title);
  const detail = markdownText(description);
  return `- [${label}](${url})${detail ? `: ${detail}` : ""}`;
}

export async function GET() {
  const [articles, events] = await Promise.all([
    indexClient.fetch(
      ARTICLES_QUERY,
      { categories: ["Blog", "Updates", "project-Info"] },
      { next: { revalidate: 60, tags: ["posts"] } },
    ),
    indexClient.fetch(
      EVENTS_QUERY,
      { category: "Dholera-Events", slugs: ["dholera-events", "dholera-event"] },
      { next: { revalidate: 60, tags: ["posts"] } },
    ),
  ]);

  const articleGroups = new Map([
    ["/dholera-sir-blogs", []],
    ["/dholera-sir-updates", []],
    ["/about-dholera-sir", []],
  ]);
  for (const article of articles) {
    const path = getArticlePath(article);
    if (!path) continue;
    const section = path.slice(0, path.lastIndexOf("/"));
    articleGroups.get(section)?.push(
      markdownLink(
        article.metaTitle || article.title,
        BASE_URL + path,
        article.metaDescription || article.description,
      ),
    );
  }

  const sections = [
    "# Dholera Insider",
    "",
    ">Dholera Insider helps NRIs explore verified residential plots in Dholera with clear documentation, transparent processes, and dedicated investment support.",
    "",
    "## Main pages",
    ...PUBLIC_STATIC_PAGES.map((page) =>
      markdownLink(page.title, page.url, page.description),
    ),
  ];

  for (const [path, entries] of articleGroups) {
    if (entries.length === 0) continue;
    const title = path === "/dholera-sir-blogs"
      ? "Blogs"
      : path === "/dholera-sir-updates"
        ? "News and updates"
        : "Dholera project information";
    sections.push("", `## ${title}`, ...entries);
  }

  if (events.length > 0) {
    sections.push(
      "",
      "## Event articles",
      ...events.map((event) =>
        markdownLink(
          event.title || event.slug.current,
          `${BASE_URL}/dholera-events/${encodeURIComponent(event.slug.current)}`,
          event.description,
        ),
      ),
    );
  }

  sections.push(
    "",
    "## Sitemap",
    markdownLink(
      "XML sitemap",
      `${BASE_URL}/sitemap.xml`,
      "Full index of canonical Dholera Insider pages.",
    ),
  );

  return new NextResponse(`${sections.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
