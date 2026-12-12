import { PortableText } from "@portabletext/react";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";

const PHONE_NUMBER = "+919211820887";
const WHATSAPP_URL =
  "https://wa.me/919211820887?text=Hello%2C%20I%20am%20interested%20in%20buying%20a%20plot%20in%20Dholera.%20Please%20share%20the%20details.";

function ArticleContactButton({ type, fullWidth = false }) {
  const isWhatsApp = type === "whatsapp";
  const Icon = isWhatsApp ? FaWhatsapp : FaPhoneAlt;

  return (
    <a
      href={isWhatsApp ? WHATSAPP_URL : `tel:${PHONE_NUMBER}`}
      target={isWhatsApp ? "_blank" : undefined}
      rel={isWhatsApp ? "noopener noreferrer" : undefined}
      aria-label={
        isWhatsApp
          ? "Chat with a Dholera Insider expert on WhatsApp at +91 92118 20887"
          : "Schedule an online session with Dholera Insider at +91 92118 20887"
      }
      className={`inline-flex max-w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-lg font-semibold leading-7 text-white no-underline transition-[filter] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-3 sm:px-6 sm:py-3 sm:text-xl ${
        isWhatsApp
          ? "bg-[#25D366] focus-visible:outline-[#25D366]"
          : "bg-[#FFA000] shadow-lg shadow-orange-900/10 focus-visible:outline-[#FFA000]"
      } ${
        fullWidth
          ? "min-h-14 w-full sm:min-h-16"
          : `min-h-12 ${isWhatsApp ? "" : "w-80 sm:w-96"}`
      }`}
    >
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
      {isWhatsApp ? "Talk to an Expert" : "Book a Virtual Session"}
    </a>
  );
}

function ArticleContactCta({ value }) {
  if (value.variant !== "panel") {
    return (
      <div
        data-article-cta={value.variant}
        className="my-8 flex min-w-0 justify-center text-center"
      >
        <ArticleContactButton type={value.variant} />
      </div>
    );
  }

  return (
    <section
      aria-label="Contact Dholera Insider"
      data-article-cta="panel"
      className="my-8 rounded-2xl border border-gray-200 bg-[#fffaf0] p-4 shadow-sm sm:p-6"
    >
      <p className="text-center text-xl font-bold leading-tight text-gray-900 sm:text-2xl">
        Have questions about Dholera?
      </p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <ArticleContactButton type="whatsapp" fullWidth />
        <ArticleContactButton type="call" fullWidth />
      </div>
    </section>
  );
}

const isHeading = (block) =>
  block?._type === "block" &&
  !block.listItem &&
  /^h[1-6]$/.test(block.style);

const blockText = (block) =>
  (block.children || []).map((child) => child.text || "").join("").trim();

function addContactCtas(body) {
  const blocks = Array.isArray(body) ? body : body ? [body] : [];
  if (!blocks.length) return blocks;

  const faqIndex = blocks.findIndex(
    (block) =>
      isHeading(block) &&
      /^(?:faqs?\b|frequently\s+asked\s+questions\b)/i.test(blockText(block)),
  );
  const contentEnd = faqIndex === -1 ? blocks.length : faqIndex;
  const headings = [];
  const boundaries = [];

  for (let index = 1; index < contentEnd; index += 1) {
    // Keep a heading with its content when an article has no introduction.
    if (isHeading(blocks[index - 1])) continue;
    // Keep consecutive list items together so numbering and nested lists stay intact.
    if (blocks[index - 1]?.listItem && blocks[index]?.listItem) continue;
    boundaries.push(index);
    if (isHeading(blocks[index])) headings.push(index);
  }

  const introTarget = Math.min(3, Math.max(1, Math.floor(contentEnd / 3)));
  const introEnd =
    headings[0] ?? boundaries.find((index) => index >= introTarget);
  // Place the standalone call button after section three, before heading four.
  // Count headings at index zero too; keep FAQs and their contact panel separate.
  const callIndex = blocks
    .slice(0, contentEnd)
    .map((block, index) => (isHeading(block) ? index : -1))
    .filter((index) => index !== -1)[3];

  // These presentation-only blocks never change the original Sanity body or its headings.
  const insertions = new Map([[contentEnd, "panel"]]);
  if (introEnd !== undefined) insertions.set(introEnd, "whatsapp");
  if (callIndex !== undefined) insertions.set(callIndex, "call");

  const result = [];
  for (let index = 0; index <= blocks.length; index += 1) {
    const variant = insertions.get(index);
    if (variant) {
      result.push({
        _type: "articleContactCta",
        _key: `article-contact-${variant}`,
        variant,
      });
    }
    if (index < blocks.length) result.push(blocks[index]);
  }
  return result;
}

export default function ArticleBodyWithCtas({ body, components }) {
  return (
    <PortableText
      value={addContactCtas(body)}
      components={{
        ...components,
        types: {
          ...components?.types,
          articleContactCta: ArticleContactCta,
        },
      }}
    />
  );
}
