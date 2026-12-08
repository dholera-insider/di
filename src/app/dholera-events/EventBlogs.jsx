import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { client } from "@/sanity/lib/client";
import { getArticlePath } from "@/lib/article-routes.mjs";
import { eventBlogImages } from "./event-data";

const fallbackArticles = [
  {
    title: "Dholera Investor Events for NRI Investors",
    href: "/dholera-sir-blogs/dholera-investor-event-for-nri-investors",
    label: "Investor guide",
  },
  {
    title: "Explore Dholera Smart City: insights, updates & guides",
    href: "/dholera-sir-blogs",
    label: "Dholera insights",
  },
];

const eventArticlesQuery = `*[
  _type == "post" &&
  site == "dholera-insider" &&
  author->name == "Dholera Insider" &&
  "Blog" in categories[]->title &&
  (noIndex == null || noIndex == false) &&
  defined(slug.current) &&
  ("Events" in categories[]->title || title match ["*event*", "*meetup*", "*meet-up*"])
] | order(publishedAt desc)[0...2] {
  _id, title, slug, site, categories[]->{title}
}`;

export function EventBlogCards({ articles = fallbackArticles }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      {articles.map((article, index) => (
        <article key={article.href} className="group overflow-hidden rounded-xl border border-[#051A3A]/10 bg-[#FDFCFA] p-2 shadow-[0_4px_18px_rgba(5,26,58,0.025)] transition-colors hover:border-[#E3AE25]/60">
          <Link href={article.href} className="grid h-full grid-cols-[0.95fr_1fr] gap-4 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A] sm:grid-cols-[1.05fr_1fr] sm:gap-5">
            <div className="relative min-h-[155px] overflow-hidden rounded-lg sm:min-h-[180px]">
              <Image src={eventBlogImages[index % eventBlogImages.length].image} alt={eventBlogImages[index % eventBlogImages.length].alt} fill placeholder="blur" sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 45vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div className="flex flex-col items-start py-3 pr-2 sm:py-4 sm:pr-4">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#6C7484] sm:text-[10px]">{article.label || "Event journal"}</p>
              <h3 className="mb-4 text-sm font-extrabold leading-6 tracking-[-0.02em] sm:text-[15px]">{article.title}</h3>
              <span className="mt-auto inline-flex items-center gap-2 text-[11px] font-bold"><span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E3AE25]/70 transition-colors group-hover:bg-[#F6C343]"><ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></span><span className="hidden sm:inline">Read more</span></span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}

export default async function EventBlogs() {
  let articles = [];
  try {
    const posts = await client.withConfig({ useCdn: false, perspective: "published" }).fetch(eventArticlesQuery, {}, {
      cache: "force-cache",
      next: { revalidate: 60, tags: ["posts"] },
      timeout: 5000,
    });
    articles = (Array.isArray(posts) ? posts : [])
      .map((post) => ({ title: post.title, href: getArticlePath(post) }))
      .filter((post) => post.title && post.href);
  } catch {
    // Keep the section usable if the CMS is temporarily unavailable.
  }

  const visibleArticles = [...articles];
  for (const article of fallbackArticles) {
    if (visibleArticles.length >= 2) break;
    if (!visibleArticles.some(({ href }) => href === article.href)) visibleArticles.push(article);
  }
  return <EventBlogCards articles={visibleArticles} />;
}
