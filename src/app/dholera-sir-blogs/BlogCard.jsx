import Link from "next/link";
import Image from "next/image";
import { getArticlePath } from "@/lib/article-routes.mjs";

export default function BlogCard({ post }) {

  const formatDate = (dateString) => {
    if (!dateString) return "Date not available";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Date not available";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    };
    return date.toLocaleDateString("en-US", options);
  };

  return (
    <Link
      href={post.href || getArticlePath(post) || "#"}
      prefetch={false}
      className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C343] focus-visible:ring-offset-4 focus-visible:ring-offset-[#051A3A]"
    >
      <div className="flex h-full flex-col bg-white rounded-[8px] shadow-md overflow-hidden hover:shadow-[#f6c343] hover:shadow-xl transition-all duration-300 transform group-hover:-translate-y-1 border border-gray-200">
        {/* Blog Image */}
        <div className="relative h-52 shrink-0">
          {post.imageUrl ? (
            <Image
              src={post.imageUrl}
              alt={post.title}
              fill
              sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 767px) calc(100vw - 48px), (max-width: 1023px) calc((100vw - 80px) / 2), (max-width: 1279px) calc((100vw - 128px) / 3), 384px"
              quality={70}
              className="object-cover"
            />
          ) : (
            <div className="h-full bg-gradient-to-br from-[#F6C343] to-[#e3ae25]"></div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-6">
          <h2 className="text-xl font-bold mb-3 text-black group-hover:text-[#F6C343] line-clamp-2 transition-colors">
            {post.title}
          </h2>

          <div className="border-t border-gray-200 pt-4 mt-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-sm text-black">
                {formatDate(post.publishedAt || post._createdAt)}
              </p>
              <span className="ml-auto shrink-0 whitespace-nowrap text-sm font-bold text-[#F6C343]">
                Read More &rarr;
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
