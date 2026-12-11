import { client } from "@/sanity/lib/client";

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
  return client.withConfig({ useCdn: false, perspective: "published" }).fetch(eventArticlesQuery, { category: "Dholera-Events", slugs: ["dholera-events", "dholera-event"], slug }, { cache: "no-store" });
}
