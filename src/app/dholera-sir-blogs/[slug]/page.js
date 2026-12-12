import ArticleBodyWithCtas from "@/app/components/ArticleBodyWithCtas";
import { urlFor } from "@/sanity/lib/image";
import { getUpdates, projectInfo } from "@/sanity/lib/api";
import { getArticleBySlug } from "@/lib/get-article";
import { getArticlePath, getArticleUrl } from "@/lib/article-routes.mjs";
import { unstable_rethrow } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import BlogSchemaMarkup from "../BlogSchemaMarkup";
import LazySlugPageForm from "../../components/LazySlugPageForm";

function WhatsAppRegistrationButton() {
  return (
    <a
      href="https://wa.me/919910994247"
      target="_blank"
      rel="noopener noreferrer"
      className="my-1 inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 align-middle text-base font-semibold leading-snug text-white no-underline transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A]"
    >
      <FaWhatsapp aria-hidden="true" className="h-5 w-5 shrink-0" />
      Register Now
    </a>
  );
}

const URLFormatter = (text) => {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

const extractHeadings = (body) => {
  if (!body || !Array.isArray(body)) return [];

  return body
    .filter((block) => {
      // Check if it's a valid heading block
      const isHeading =
        block.style &&
        ["h1", "h2", "h3", "h4", "h5", "h6"].includes(block.style);

      // Check if it has valid text content
      const hasValidText =
        block.children &&
        Array.isArray(block.children) &&
        block.children.length > 0 &&
        block.children[0]?.text &&
        block.children[0].text.trim().length > 0;

      return isHeading && hasValidText;
    })
    .map((block) => ({
      ...block,
      // Ensure we have clean text
      children: [
        {
          ...block.children[0],
          text: block.children[0].text.trim(),
        },
      ],
    }));
};

// Right Sidebar Component
const RightSidebar = ({ trendingBlogs }) => {
  return (
    <aside className="lg:w-1/3 lg:sticky lg:top-24">
      <div className="space-y-6">
        {/* Latest Content Section */}
        <div className="bg-black rounded-xl shadow-2xl shadow-gray-500 p-6 border border-gray-700">
          <h3 className="text-xl font-bold mb-4 text-white">Latest Updates</h3>
          <div className="space-y-3">
            {trendingBlogs?.slice(0, 4).map((item) => (
              <Link
                key={item._id}
                href={getArticlePath(item) || "#"}
              >
                <div className="flex gap-3 items-center bg-white hover:bg-gray-50 p-3 border border-gray-200 transition-all hover:shadow-md">
                  {item.mainImage && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={urlFor(item.mainImage).width(64).height(64).url()}
                        alt={item.title}
                        width={64}
                        height={64}
                        className="w-full h-full"
                        sizes="64px"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-gray-900 line-clamp-2">
                      {item.title}
                    </h4>
                    <p className="text-xs text-black line-clamp-1 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-600">
            <Link href="/dholera-sir-updates">
              <span className="w-full text-center rounded-xl text-white font-semibold bg-[#051A3A] hover:bg-[#e3ae25] p-3 transition-colors">
                Explore More
              </span>
            </Link>
          </div>
        </div>

        {/* Contact/CTA Card */}
        <div className="bg-gradient-to-br from-[#F6C343]/10 to-[#051A3A]/10 rounded-xl p-6 border border-[#F6C343]/20">
          <h4 className="font-bold text-lg mb-3 text-gray-900">Get In Touch</h4>
          <p className="text-gray-700 mb-4 text-sm">
            Interested in our insights? Contact our experts
          </p>
          <Link href="tel:+919211820887">
            <span className="w-full bg-[#F6C343] hover:bg-[#2B364D] text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
              Contact Now
            </span>
          </Link>
        </div>
      </div>
    </aside>
  );
};
// Trending Blog Item Component (updated)

export default async function Post({ params }) {
  const { slug } = await params;

  if (!slug) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  try {
    const [post, trendingBlogs, relatedBlogs] = await Promise.all([
      getArticleBySlug(slug, "dholera-sir-blogs"),
      getUpdates(4),
      projectInfo(3),
    ]);

    if (!post) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Blog post not found</h1>
            <Link
              href="/dholera-sir-blogs"
              className="mt-4 inline-block text-[#C69C21] hover:text-[#FDB913]"
            >
              ← Back to Blogs
            </Link>
          </div>
        </div>
      );
    }

    const isTataEquipmentPost =
      post.slug?.current === "tata-electronics-dholera-equipment-investment";

    // Codex responsive UI fix: keep headings compact when Sanity renders them inside list items.
    const nestedListContentClass =
      "flex-1 min-w-0 [&_p]:mb-0 [&_h1]:mt-0 [&_h1]:mb-2 [&_h1]:pl-4 [&_h1]:py-2 [&_h1]:text-[clamp(1.25rem,2vw,1.75rem)] [&_h1]:leading-[1.4] [&_h2]:mt-0 [&_h2]:mb-2 [&_h2]:pl-4 [&_h2]:py-2 [&_h2]:text-[clamp(1.125rem,2vw,1.5rem)] [&_h2]:leading-[1.4] [&_h3]:mt-0 [&_h3]:mb-2 [&_h3]:pl-4 [&_h3]:py-2 [&_h3]:text-[clamp(1.125rem,1.8vw,1.375rem)] [&_h3]:leading-[1.4] [&_h4]:mt-0 [&_h4]:mb-2 [&_h4]:pl-4 [&_h4]:py-2 [&_h4]:text-[clamp(1rem,1.6vw,1.25rem)] [&_h4]:leading-[1.4] [&_h5]:mt-0 [&_h5]:mb-2 [&_h5]:pl-4 [&_h5]:py-1 [&_h5]:text-[clamp(1rem,1.5vw,1.125rem)] [&_h5]:leading-[1.4] [&_h6]:mt-0 [&_h6]:mb-2 [&_h6]:pl-4 [&_h6]:py-1 [&_h6]:text-[1rem] [&_h6]:leading-[1.4]";

    const components = {
      types: {
        image: ({ value }) => {
          if (!value?.asset) return null;

          const imageUrl =
            value.asset.url || urlFor(value).width(1200).height(800).url();
          const dimensions = value.asset?.metadata?.dimensions;

          const imageNode = (
            <Image
              src={imageUrl}
              alt={value.alt || ""}
              className="w-full h-auto aspect-[3/2] rounded-lg my-6"
              width={dimensions?.width || 1200}
              height={dimensions?.height || 800}
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 800px"
              placeholder={value.asset?.metadata?.lqip ? "blur" : "empty"}
              blurDataURL={value.asset?.metadata?.lqip}
            />
          );

          return (
            <figure className="my-6">
              {value.url ? (
                <a
                  href={value.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {imageNode}
                </a>
              ) : (
                imageNode
              )}
              {value.caption && (
                <figcaption className="text-center text-sm text-black mt-2">
                  {value.caption}
                </figcaption>
              )}
            </figure>
          );
        },

        table: ({ value }) => {
          if (!value?.rows || !Array.isArray(value.rows)) {
            return null;
          }

          return (
            <div className="overflow-x-auto my-[clamp(1.5rem,3vw,3rem)] bg-white rounded-xl shadow-lg border border-gray-100">
              <table className="min-w-full">
                <tbody>
                  {value.rows.map((row, i) => {
                    if (!row?.cells || !Array.isArray(row.cells)) {
                      return null;
                    }

                    return (
                      <tr
                        key={i}
                        className={`hover:bg-gray-50 transition-colors duration-200 ${
                          i === 0
                            ? "bg-gradient-to-r from-[#F6C343]/10 to-[#e3ae25]/10 font-semibold"
                            : i % 2 === 0
                              ? "bg-gray-50/50"
                              : "bg-white"
                        }`}
                      >
                        {row.cells.map((cell, j) => (
                          <td
                            key={j}
                            className="px-[clamp(1rem,2vw,1.5rem)] py-[clamp(0.875rem,1.5vw,1rem)] text-gray-700 border-b border-gray-100 last:border-r-0"
                          >
                            {cell || ""}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        },

        htmlTableBlock: ({ value }) => {
          if (!value?.html) return null;

          return (
            <div className="my-8 overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
              <div
                className="[&_table]:w-full [&_table]:border-collapse [&_table]:bg-white 
          [&_th]:px-6 [&_th]:py-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-gray-700 
          [&_th]:bg-gray-50 [&_th]:border-b [&_th]:border-gray-200
          [&_td]:px-6 [&_td]:py-4 [&_td]:text-gray-600 [&_td]:border-b [&_td]:border-gray-200
          [&_tr:last-child_td]:border-b-0
          [&_tr:hover]:bg-gray-50/50
          [&_th:first-child]:rounded-tl-lg [&_th:last-child]:rounded-tr-lg
          [&_tr:last-child_td:first-child]:rounded-bl-lg [&_tr:last-child_td:last-child]:rounded-br-lg"
                dangerouslySetInnerHTML={{ __html: value.html }}
              />
            </div>
          );
        },

        code: ({ value }) => (
          <div className="my-[clamp(1.5rem,3vw,2rem)] bg-gradient-to-br from-gray-900 to-black rounded-xl p-1 shadow-2xl">
            <pre className="bg-gray-900 text-gray-100 p-[clamp(1rem,2vw,1.5rem)] rounded-xl overflow-x-auto">
              <code className="font-sans text-sm leading-relaxed">
                {value.code}
              </code>
            </pre>
          </div>
        ),
      },

      marks: {
        link: ({ children, value }) => {
          // Match this post's Sanity registration annotation, leaving its other links intact.
          const isNriEventRegistration =
            post.slug?.current === "dholera-investor-event-for-nri-investors" &&
            value._key === "3cc85b771c54" &&
            /^https?:\/\/(www\.)?dholeranowornever\.com\/?$/i.test(value.href);

          if (isNriEventRegistration) {
            return <WhatsAppRegistrationButton />;
          }

          return (
            <Link
              href={value.href}
              rel="noopener noreferrer"
              className="text-[#F6C343] hover:text-[#F6C343] underline decoration-[#F6C343]/30 hover:decoration-[#F6C343] decoration-2 underline-offset-4 transition-all duration-300 hover:bg-[#e3ae25]/5 px-1 py-0.5 rounded"
            >
              {children}
            </Link>
          );
        },
        strong: ({ children }) => (
          <strong className="font-bold text-gray-900 px-1 py-0.5 rounded">
            {children}
          </strong>
        ),
        em: ({ children }) => (
          <em className="italic text-gray-800 px-1 py-0.5 rounded">
            {children}
          </em>
        ),
        code: ({ children }) => (
          <code className="font-sans bg-gradient-to-r from-gray-100 to-gray-200 px-2 py-1 rounded-md text-sm text-gray-800 border border-gray-300">
            {children}
          </code>
        ),
        button: ({ children, value }) => {
          const getButtonClasses = () => {
            switch (value.style) {
              case "secondary":
                return "bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 shadow-lg hover:shadow-xl";
              case "outline":
                return "bg-transparent border-2 border-[#F6C343] text-[#F6C343] hover:bg-[#e3ae25] hover:text-white shadow-md hover:shadow-lg";
              default:
                return "bg-gradient-to-r from-[#F6C343] to-[#e3ae25] hover:from-[#F6C343] hover:to-[#e3ae25] shadow-lg hover:shadow-xl";
            }
          };

          return (
            <Link
              href={value.href}
              className={`inline-block px-8 py-3 rounded-xl text-white font-semibold transition-all duration-300 transform hover:scale-105 ${getButtonClasses()}`}
            >
              {value.text || children}
            </Link>
          );
        },
      },

      block: {
        ...(() => {
          const makeHeading =
            (Tag, className) =>
            ({ children }) => {
              const getText = () => {
                if (typeof children === "string") return children;
                if (Array.isArray(children))
                  return children
                    .map((c) =>
                      typeof c === "string" ? c : c?.props?.text || "",
                    )
                    .join("");
                return "";
              };
              const id = URLFormatter(getText());
              return (
                <Tag id={id} className={className}>
                  <span className="absolute -left-1 top-0 w-1 h-full bg-gradient-to-b from-[#F6C343] to-[#e3ae25] rounded-full" />
                  {children}
                </Tag>
              );
            };
          return {
            h1: makeHeading(
              "h1",
              "text-[clamp(2rem,5vw,4rem)] font-black mt-[clamp(1.5rem,3vw,2rem)] mb-[clamp(1.25rem,2.5vw,1.5rem)] text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-[clamp(0.875rem,2vw,1rem)] leading-[1.2]",
            ),
            h2: makeHeading(
              "h2",
              "text-[clamp(1.5rem,3vw,2.5rem)] font-bold mt-[clamp(1.5rem,3vw,2rem)] mb-[clamp(1.25rem,2.5vw,1.75rem)] text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-[clamp(0.75rem,1.5vw,1rem)] leading-[1.25]",
            ),
            h3: makeHeading(
              "h3",
              "text-[clamp(1.375rem,2.5vw,2rem)] font-bold mt-[clamp(1.75rem,3vw,2.5rem)] mb-[clamp(1rem,2vw,1.5rem)] text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-2 leading-[1.3]",
            ),
            h4: makeHeading(
              "h4",
              "text-[clamp(1.125rem,2vw,1.5rem)] font-semibold mt-[clamp(1.5rem,2.5vw,2rem)] mb-[clamp(0.875rem,1.8vw,1.25rem)] text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-2 leading-[1.35]",
            ),
            h5: makeHeading(
              "h5",
              "text-[clamp(1rem,1.6vw,1.25rem)] font-semibold mt-[clamp(1.25rem,2vw,1.75rem)] mb-[clamp(0.75rem,1.5vw,1rem)] text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-2 leading-[1.35]",
            ),
            h6: makeHeading(
              "h6",
              "text-[1rem] font-semibold mt-[clamp(1rem,1.8vw,1.5rem)] mb-2 text-gray-800 relative border-l-4 border-[#F6C343] pl-6 bg-gradient-to-r from-[#F6C343]/5 to-transparent py-1 leading-[1.35]",
            ),
          };
        })(),

        normal: ({ children }) => (
          <p className="mb-[clamp(1rem,2vw,1.5rem)] text-gray-700 leading-[1.7] text-[clamp(1rem,1.4vw,1.125rem)] font-light tracking-wide">
            {children}
          </p>
        ),
        blockquote: ({ children }) => (
          <blockquote className="relative my-[clamp(1.5rem,3vw,3rem)] p-[clamp(1.25rem,3vw,2rem)] bg-gradient-to-br from-[#F6C343]/5 to-[#e3ae25]/10 rounded-xl shadow-lg border border-[#F6C343]/20">
            <div className="absolute top-4 left-6 text-6xl text-[#F6C343]/30 font-sans">
              "
            </div>
            <div className="pl-[clamp(1.25rem,3vw,2rem)] italic text-gray-700 text-[clamp(1rem,1.6vw,1.25rem)] leading-[1.7] font-medium">
              {children}
            </div>
          </blockquote>
        ),
        centerAlign: ({ children }) => (
          <p className="mb-[clamp(1.25rem,2.5vw,2rem)] text-gray-700 leading-[1.7] text-[clamp(1rem,1.4vw,1.125rem)] text-center bg-gray-50 py-[clamp(1rem,2vw,1.5rem)] rounded-xl">
            {children}
          </p>
        ),
      },

      list: {
        bullet: ({ children }) => (
          <ul className="space-y-[clamp(0.75rem,1.5vw,1.25rem)] mb-[clamp(1.25rem,2.5vw,2rem)] pl-0">
            {children}
          </ul>
        ),
        number: ({ children, value }) => (
          <ol className="space-y-[clamp(0.75rem,1.5vw,1.25rem)] mb-[clamp(1.25rem,2.5vw,2rem)] pl-0 counter-reset-list">
            {children}
            {/* Add the CTA only after this post's published virtual-event steps. */}
            {isTataEquipmentPost &&
              value.children.some((item) => item._key === "ac3eb595af7f") && (
                <li className="text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.7] text-gray-700 flex items-center gap-[clamp(0.75rem,1.5vw,1rem)] p-[clamp(1rem,2vw,1.25rem)] rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-300 overflow-hidden">
                  <div aria-hidden="true" className="w-3 h-3 bg-gradient-to-r from-[#F6C343] to-[#e3ae25] rounded-full flex-shrink-0" />
                  <div className={nestedListContentClass}>
                    <WhatsAppRegistrationButton />
                  </div>
                </li>
              )}
          </ol>
        ),
      },

      listItem: {
        bullet: ({ children }) => (
          <li className="text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.7] text-gray-700 flex items-start gap-[clamp(0.75rem,1.5vw,1rem)] p-[clamp(1rem,2vw,1.25rem)] rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-300 overflow-hidden">
            {/* Codex responsive UI fix: center the marker against the first text line, including nested headings. */}
            <div className="w-3 h-3 bg-gradient-to-r from-[#F6C343] to-[#e3ae25] rounded-full mt-[clamp(0.75rem,1.5vw,0.95rem)] flex-shrink-0"></div>
            <div className={nestedListContentClass}>{children}</div>
          </li>
        ),
        number: ({ children }) => (
          <li className={`text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.7] text-gray-700 flex ${isTataEquipmentPost ? "items-center" : "items-start"} gap-[clamp(0.75rem,1.5vw,1rem)] p-[clamp(1rem,2vw,1.25rem)] rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-300 relative counter-increment-list overflow-hidden`}>
            <div className={`w-3 h-3 bg-gradient-to-r from-[#F6C343] to-[#e3ae25] rounded-full ${isTataEquipmentPost ? "" : "mt-[clamp(0.75rem,1.5vw,0.95rem)] "}flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
              <span className="counter-content"></span>
            </div>
            <div className={nestedListContentClass}>{children}</div>
          </li>
        ),
      },
    };

    // Compact, accessible TOC. Native details keeps this page a Server Component.
    const TableOfContent = ({ headings }) => {
      const validHeadings = (headings || []).filter(
        (heading) =>
          ["h1", "h2", "h3", "h4", "h5", "h6"].includes(heading.style) &&
          heading.children?.some((child) => child.text?.trim())
      );

      if (!validHeadings.some((heading) => ["h1", "h2"].includes(heading.style))) {
        return null;
      }

      return (
        <details className="group my-6 overflow-hidden rounded-xl border border-[#E7DFCF] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.06)]">
          <summary className="flex min-h-[62px] cursor-pointer list-none items-center justify-between gap-3 border-l-[3px] border-[#F6C343] px-4 py-3 marker:content-none transition-colors duration-200 hover:bg-[#FFFBF3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C69C21] sm:min-h-[72px] sm:px-5 [&::-webkit-details-marker]:hidden">
            <span className="text-base font-bold tracking-tight text-[#1F2937] sm:text-xl">
              Table of Contents
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E7D7A8] bg-[#FFF9E9] text-[#B58508] transition-colors group-hover:border-[#F6C343] sm:h-10 sm:w-10">
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </summary>

          <nav aria-label="Article table of contents" className="border-t border-[#F0E9DC] bg-[#FFFEFB] px-4 py-4 sm:px-5">
            <ul className="space-y-2.5">
              {validHeadings.map((heading, index) => {
                const text = heading.children
                  .map((child) => child.text || "")
                  .join("")
                  .trim();
                const level = Number(heading.style.slice(1));
                const indent = Math.max(0, level - 2) * 12;

                return (
                  <li key={heading._key || index} style={{ paddingLeft: `${indent}px` }}>
                    <a
                      href={`#${URLFormatter(text)}`}
                      className="group/link flex items-start gap-2 rounded-md py-0.5 text-[13px] leading-6 text-[#334155] transition-colors hover:text-[#AE7D00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C69C21] sm:text-sm"
                    >
                      <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#E2AD22] transition-transform group-hover/link:scale-125" />
                      <span className="break-words group-hover/link:underline group-hover/link:underline-offset-2">{text}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </details>
      );
    };

    // Format date for display
    const formattedDate = (dateString) => {
      if (!dateString) return "Date not available";

      const date = new Date(dateString);
      const options = { year: "numeric", month: "long", day: "numeric" };
      return date.toLocaleDateString("en-US", options);
    };

    return (
      <>
        <div>
          <title>{post.metaTitle || post.title}</title>
          <BlogSchemaMarkup post={post} relatedBlogs={relatedBlogs} />

          {/* Additional SEO meta tags */}
          <link
            rel="canonical"
            href={getArticleUrl(post)}
          />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="description" content={post.metaDescription} />
          <meta name="keywords" content={post.keywords} />
          <meta name="publisher" content="Dholera Insider" />
        </div>
        <div className="bg-white min-h-screen">
          <div className="bg-white shadow-sm sticky top-0 z-30" />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 py-8 pt-24">
            <div className="flex flex-col lg:flex-row gap-10 lg:items-start">
              {/* Main Content */}
              <article className="lg:w-2/3">
                {/* Breadcrumb */}
                <div className="mb-4">
                  <nav className="flex" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-3">
                      <li className="inline-flex items-center">
                        <Link
                          href="/"
                          className="inline-flex items-center text-sm font-medium text-black hover:text-gray-700"
                        >
                          Home
                        </Link>
                      </li>
                      <li>
                        <div className="flex items-center">
                          <svg
                            className="w-3 h-3 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <Link
                            href="/dholera-sir-blogs"
                            className="ml-1 text-sm font-medium text-black hover:text-gray-700 md:ml-2"
                          >
                            Blogs
                          </Link>
                        </div>
                      </li>
                      <li aria-current="page">
                        <div className="flex items-center">
                          <svg
                            className="w-3 h-3 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="ml-1 text-sm font-medium text-black md:ml-2 line-clamp-1">
                            {post.title}
                          </span>
                        </div>
                      </li>
                    </ol>
                  </nav>
                </div>

                {/* Article Header */}
                <div className="mb-8">
                  {post.categories && post.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.categories.map((category) => (
                        <span
                          key={category._id || category.title}
                          className="px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full"
                        >
                          Dholera SIR Blogs
                        </span>
                      ))}
                    </div>
                  )}

                  <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">
                    {post.title}
                  </h1>

                  {/* Publication date */}
                  <div className="flex items-center gap-4 text-black text-sm mb-6">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        ></path>
                      </svg>
                      <p className="text-black">
                        {formattedDate(post.publishedAt)}
                      </p>
                    </div>

                    {post.readingTime && (
                      <div className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          ></path>
                        </svg>
                        <span>{post.readingTime} min read</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Featured Image */}
                {post.mainImage && (
                  <div className="mb-10 overflow-hidden rounded-xl shadow-lg aspect-[3/2]">
                    <Image
                      src={urlFor(post.mainImage).width(1200).height(800).url()}
                      alt={post.title}
                      width={1200}
                      height={800}
                      className="w-full h-auto aspect-[3/2]"
                      priority
                      sizes="(max-width: 1024px) 100vw, 800px"
                    />
                  </div>
                )}

                <TableOfContent headings={extractHeadings(post.body)} />

                {/* Article Content */}
                {/* Codex responsive UI fix: content-based padding prevents oversized blank space after Portable Text. */}
                <div className="bg-white rounded-xl shadow-2xl px-[clamp(1rem,3vw,2rem)] pt-[clamp(1.5rem,3vw,2.5rem)] pb-[clamp(1rem,2vw,1.5rem)] border border-gray-200">
                  <div className="max-w-none text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.7] [&>*:last-child]:mb-0">
                    <ArticleBodyWithCtas body={post.body} components={components} />
                  </div>
                  {/* Codex responsive UI fix: keep the form boundary tight without editing the form component. */}
                  <div className="mt-[clamp(1rem,2vw,1.5rem)]">
                    <LazySlugPageForm />
                  </div>
                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="mt-12 pt-6 border-t border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-3">
                        Related Topics:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                          <Link
                            key={tag}
                            href={`/blogs/tag/${tag}`}
                            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-full transition"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>

              {/* Right Sidebar */}
              <RightSidebar
                trendingBlogs={trendingBlogs}
                relatedProjects={relatedBlogs}
                type="blog"
              />
            </div>
          </main>

          {/* Related Articles Section */}
          <section className="relative overflow-hidden bg-[#F7F8FA] mt-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-10">
          

            <div className="relative max-w-7xl mx-auto site-gutter">
              {/* Section Header */}
              <div className="mb-9 flex items-end justify-between gap-5 sm:mb-11">
                <div>
                  <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#051A3A] sm:text-3xl lg:text-[34px]">
                    You might also like
                  </h2>
                </div>

                <Link
                  href="/dholera-sir-updates"
                  className="
                    group hidden sm:inline-flex
                    items-center gap-2
                    text-sm font-semibold
                    text-[#051A3A]
                    transition-colors duration-300
                    hover:text-[#C98D00]
                  "
                >
                  View all

                  <span
                    className="
                      flex h-9 w-9 items-center justify-center
                      rounded-full
                      bg-[#051A3A]
                      text-white
                      transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:bg-[#F6C343]
                      group-hover:text-[#051A3A]
                    "
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12H19M19 12L13 6M19 12L13 18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
              </div>

              {/* Articles */}
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {relatedBlogs && relatedBlogs.length > 0
                  ? relatedBlogs.map((blog, index) => (
                      <Link
                        key={blog._id}
                        href={getArticlePath(blog) || "#"}
                        className="group block"
                      >
                        <article className="h-full">
                          {/* Image */}
                          <div className="relative mb-5 overflow-hidden rounded-[20px] bg-[#EDEFF2]">
                            <div className="aspect-[16/10]">
                              {blog.mainImage ? (
                                <Image
                                  src={urlFor(blog.mainImage)
                                    .width(700)
                                    .height(438)
                                    .url()}
                                  alt={blog.title}
                                  width={700}
                                  height={438}
                                  quality={75}
                                  className="
                                    h-full w-full object-cover
                                    transition-transform
                                    duration-500
                                    ease-out
                                    group-hover:scale-[1.045]
                                  "
                                  sizes="
                                    (max-width: 768px) 100vw,
                                    (max-width: 1024px) 50vw,
                                    33vw
                                  "
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                                  <span className="text-sm text-gray-400">
                                    No image
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Image bottom gradient */}
                            <div
                              aria-hidden="true"
                              className="
                                pointer-events-none
                                absolute inset-0
                                bg-gradient-to-t
                                from-[#051A3A]/20
                                via-transparent
                                to-transparent
                                opacity-0
                                transition-opacity
                                duration-300
                                group-hover:opacity-100
                              "
                            />

                            {/* Article number */}
                            
                          </div>

                          {/* Content */}
                          <div className="px-1">
                            <h3
                              className="
                                mb-3
                                line-clamp-2
                                text-[20px]
                                font-bold
                                leading-[1.4]
                                tracking-[-0.015em]
                                text-[#101828]
                                transition-colors
                                duration-300
                                group-hover:text-[#B47D00]
                                sm:text-[21px]
                              "
                            >
                              {blog.title}
                            </h3>

                            {blog.description && (
                              <p
                                className="
                                  mb-5
                                  line-clamp-2
                                  text-[15px]
                                  leading-6
                                  text-[#667085]
                                "
                              >
                                {blog.description}
                              </p>
                            )}

                            {/* Read More */}
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#051A3A]">
                              <span className="relative">
                                Read More

                                <span
                                  className="
                                    absolute -bottom-1 left-0
                                    h-[2px] w-full
                                    origin-left
                                    scale-x-0
                                    bg-[#F6C343]
                                    transition-transform
                                    duration-300
                                    group-hover:scale-x-100
                                  "
                                />
                              </span>

                              <span
                                className="
                                  flex h-7 w-7
                                  items-center justify-center
                                  rounded-full
                                  bg-[#F6C343]
                                  text-[#051A3A]
                                  transition-all
                                  duration-300
                                  group-hover:translate-x-1
                                  group-hover:bg-[#051A3A]
                                  group-hover:text-white
                                "
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="M5 12H19M19 12L13 6M19 12L13 18"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>
                            </div>
                          </div>
                        </article>
                      </Link>
                    ))
                  : Array(3)
                      .fill(0)
                      .map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="mb-5 aspect-[16/10] rounded-[20px] bg-gray-200" />

                          <div className="px-1">
                            <div className="mb-3 h-5 w-11/12 rounded bg-gray-200" />
                            <div className="mb-5 h-5 w-8/12 rounded bg-gray-200" />

                            <div className="mb-2 h-4 w-full rounded bg-gray-200" />
                            <div className="mb-5 h-4 w-7/12 rounded bg-gray-200" />

                            <div className="h-5 w-24 rounded bg-gray-200" />
                          </div>
                        </div>
                      ))}
              </div>

              {/* Mobile View All */}
              <div className="mt-10 sm:hidden">
                <Link
                  href="/dholera-sir-updates"
                  className="
                    flex w-full items-center justify-center gap-3
                    rounded-xl
                    bg-[#051A3A]
                    px-5 py-3.5
                    text-sm font-semibold
                    text-white
                    transition-colors
                    duration-300
                    hover:bg-[#102A50]
                  "
                >
                  View all articles

                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12H19M19 12L13 6M19 12L13 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </>
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error loading blog post:", slug, error);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Error loading blog post</h1>
          <p className="text-gray-600">Please try again later</p>
          <Link
            href="/dholera-sir-blogs"
            className="mt-4 inline-block text-[#051A3A] hover:text-[#FDB913]"
          >
            ← Back to Blogs
          </Link>
        </div>
      </div>
    );
  }
}
