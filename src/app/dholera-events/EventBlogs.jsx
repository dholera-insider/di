import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { urlFor } from "@/sanity/lib/image";
import { getEventArticles, eventArticlePath } from "./event-articles";
import { eventBlogImages } from "./event-data";

export function EventBlogCards({ articles = [] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      {articles.map((article, index) => (
        <article
          key={article.id || article.href}
          className="group overflow-hidden rounded-xl border border-[#051A3A]/10 bg-[#FDFCFA] p-2 shadow-[0_4px_18px_rgba(5,26,58,0.025)] transition-colors hover:border-[#E3AE25]/60"
        >
          <Link
            href={article.href}
            prefetch={false}
            className="grid h-full grid-cols-[1fr_1fr] gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A] sm:grid-cols-[1.05fr_1fr] sm:gap-5"
          >
            {/* Blog Image */}
            <div className="relative min-h-[155px] self-stretch overflow-hidden rounded-md bg-[#FDFCFA] sm:min-h-[180px] sm:rounded-lg">
              <Image
                src={
                  article.imageUrl ||
                  eventBlogImages[index % eventBlogImages.length].image
                }
                alt={
                  article.imageUrl
                    ? article.imageAlt
                    : eventBlogImages[index % eventBlogImages.length].alt
                }
                fill
                unoptimized={Boolean(article.imageUrl)}
                placeholder={article.imageUrl ? "empty" : "blur"}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 45vw"
                className="object-cover object-center sm:object-contain"
              />
            </div>

            {/* Blog Content */}
            <div className="flex min-w-0 flex-col items-start justify-center py-2 pr-1 sm:justify-start sm:py-4 sm:pr-4">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#6C7484] sm:text-[10px]">
                {article.label || "Dholera Events"}
              </p>

              <h3 className="mb-2 line-clamp-3 text-sm font-extrabold leading-5 tracking-[-0.02em] sm:mb-4 sm:line-clamp-none sm:text-[15px] sm:leading-6">
                {article.title}
              </h3>

              {/* Read More */}
              <span className="mt-2 inline-flex items-center gap-2 text-[11px] font-bold sm:mt-auto">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E3AE25]/70 transition-colors group-hover:bg-[#F6C343]">
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  />
                </span>
                <span>
                  Read more
                </span>
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}

export default async function EventBlogs() {
  let articles = [];
  let fetchFailed = false;
  try {
    const posts = await getEventArticles();
    articles = (Array.isArray(posts) ? posts : []).flatMap((post) => {
      const href = eventArticlePath(post);
      let imageUrl = post.imageUrl;
      if (post.mainImage?.asset) {
        try {
          imageUrl = urlFor(post.mainImage.asset).width(800)
            .fit("max").auto("format").quality(75).url();
        } catch (error) {
          console.warn("Unable to optimize event article image", post._id, error);
        }
      }
      return [{ id: post._id, title: post.title, href, imageUrl,
        imageAlt: post.imageAlt || post.title }];
    });
    if (!articles.length) console.warn("No published Dholera-Events posts with title and slug found");
  } catch (error) {
    fetchFailed = true;
    console.error("Unable to fetch Dholera event blogs", error);
  }

  return (
    <section aria-labelledby="event-blogs-heading" className="site-gutter mx-auto max-w-7xl pb-10 sm:pb-14 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-center gap-4 sm:gap-7">
        <div className="flex min-w-0 flex-1 items-center gap-5 sm:gap-7">
          <h2 id="event-blogs-heading" className="[font-family:Georgia,serif] text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight tracking-[-0.025em]">
            Dholera <span className="text-[color:color-mix(in_srgb,#F6C343_58%,#051A3A)]">Event Blogs</span>
          </h2>
          <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-gradient-to-r from-[#E3AE25]/70 to-[#E3AE25]/5" />
        </div>
      </div>
      {articles.length ? <EventBlogCards articles={articles} /> : (
        <p className="rounded-xl border border-[#051A3A]/10 p-5 text-sm text-[#6C7484]">
          {fetchFailed ? "Event blogs are temporarily unavailable. Please try again later." : "New event blogs will appear here soon."}
        </p>
      )}
    </section>
  );
}
