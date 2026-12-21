import { client } from "@/sanity/lib/client";

const eventClient = client.withConfig({ useCdn: false, perspective: "published" });

const eventArticlesQuery = `*[
  _type == "post" && !(_id in path("drafts.**")) &&
  (count(categories[@->title == $category || @->slug.current in $slugs]) > 0 ||
   category->title == $category || category->slug.current in $slugs) &&
  defined(slug.current) && defined(title) && ($slug == null || slug.current == $slug)
] | order(coalesce(publishedAt, _createdAt) desc, _id asc) {
  ..., categories[]->{...},
  "imageUrl": coalesce(mainImage.asset->url, image.asset->url, coverImage.asset->url),
  "imageAlt": coalesce(mainImage.alt, image.alt, coverImage.alt, title)
}`;

export const eventArticlePath = (post) => `/dholera-events/${encodeURIComponent(post.slug.current)}`;
export async function getEventArticles(slug = null) {
  return eventClient.fetch(
    eventArticlesQuery,
    { category: "Dholera-Events", slugs: ["dholera-events", "dholera-event"], slug },
    { cache: "force-cache", next: { revalidate: 60, tags: ["posts"] } },
  );
}
