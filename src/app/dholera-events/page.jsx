import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Clock3,
  FileCheck2,
  MapPin,
  Plus,
  UsersRound,
} from "lucide-react";
import PageSchema from "@/app/components/PageSchema";
import EventRegistration from "./EventRegistration";
import EventShowcase from "./EventShowcase";
import EventBlogs, { EventBlogCards } from "./EventBlogs";
import { eventBackgroundImage, eventFaqs, heroImage, topics, upcomingEvent } from "./event-data";

const PAGE_URL = "https://www.dholerainsider.com/dholera-events";
const headingFont = "[font-family:Georgia,serif]";
const sectionHeadingClass = `${headingFont} text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight tracking-[-0.025em]`;
const goldText = "text-[color:color-mix(in_srgb,#F6C343_58%,#051A3A)]";
const topicIcons = [Building2, ChartNoAxesCombined, FileCheck2, UsersRound];

export const metadata = {
  title: "Dholera Events & Investor Meetups | Dholera Insider",
  description:
    "Explore Dholera investor events, Smart City development discussions and past meetups. Register for the 12 December 2026 Dholera Investor Meetup in Gurgaon.",
  alternates: { canonical: PAGE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Dholera Events & Investor Meetups | Dholera Insider",
    description:
      "Meet the team, explore Dholera Smart City and get your questions answered at our investor meetups.",
    url: PAGE_URL,
    type: "website",
    siteName: "Dholera Insider",
    locale: "en_IN",
    images: [{
      url: `https://www.dholerainsider.com${heroImage.image.src}`,
      width: heroImage.image.width,
      height: heroImage.image.height,
      alt: heroImage.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dholera Events & Investor Meetups | Dholera Insider",
    description: "Explore upcoming and past Dholera investor meetups.",
    images: [`https://www.dholerainsider.com${heroImage.image.src}`],
  },
};

function SectionHeading({ id, children, accent }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-5 sm:gap-7">
      <h2 id={id} className={sectionHeadingClass}>
        {children} {accent && <span className={goldText}>{accent}</span>}
      </h2>
      <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-gradient-to-r from-[#E3AE25]/70 to-[#E3AE25]/5" />
    </div>
  );
}

export default function DholeraEventsPage() {
  return (
    <main className="overflow-clip bg-[#FDFCFA] pt-20 text-[#051A3A]">
      <PageSchema metadata={metadata} type="CollectionPage" faqs={eventFaqs} />

      <section aria-labelledby="events-heading" className="relative border-b border-[#051A3A]/5 bg-[radial-gradient(ellipse_at_5%_20%,rgba(246,195,67,0.07),transparent_65%)]">
        <div className="site-gutter mx-auto max-w-7xl pb-10 pt-6 sm:pb-14 sm:pt-8 lg:pb-16 lg:pt-10">
          <div className="grid items-start gap-9 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
            <div className="relative z-10">
              <div className="mb-5 flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F6C343]/20 px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.07em]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#051A3A]" />
                  Upcoming event
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#051A3A]/70 sm:text-[11px]">You are invited</span>
              </div>
              <h1 id="events-heading" className={`${headingFont} text-2xl leading-tight tracking-[-0.025em] sm:text-3xl md:text-5xl`}>
                Dholera<br />
                <span className={goldText}>Investor Meetup</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-[#2B364D] sm:text-lg sm:leading-8">
                Discover opportunities in Dholera Smart City.<br className="hidden sm:block" /> Meet the team. Get a clearer perspective.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4 border-y border-[#051A3A]/10 py-5 sm:gap-x-6">
                <div className="flex items-center gap-3">
                  <CalendarDays aria-hidden="true" className={`h-5 w-5 shrink-0 ${goldText}`} />
                  <time dateTime={upcomingEvent.dateTime} aria-label={upcomingEvent.date} className="flex items-center gap-2.5">
                    <span className={`${headingFont} text-[2.5rem] leading-none`}>{upcomingEvent.day}</span>
                    <span className="text-[10px] font-extrabold uppercase leading-[1.7] tracking-wider">{upcomingEvent.month}<br />{upcomingEvent.year}</span>
                  </time>
                </div>
                <div className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-3 border-l border-[#051A3A]/10 pl-5 sm:gap-x-6 sm:pl-6">
                  <p className="flex items-center gap-2.5 text-xs font-semibold leading-5"><Clock3 aria-hidden="true" className={`h-[18px] w-[18px] shrink-0 ${goldText}`} />{upcomingEvent.time}</p>
                  <p className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xs font-semibold leading-5"><MapPin aria-hidden="true" className={`h-[18px] w-[18px] shrink-0 ${goldText}`} /><span>{upcomingEvent.location}</span></p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 sm:gap-4">
                <a href="#register" className="inline-flex min-h-12 items-center justify-center gap-6 rounded-lg bg-[#F6C343] px-6 py-3.5 text-sm font-extrabold shadow-[0_4px_16px_rgba(246,195,67,0.15)] transition-colors hover:bg-[#E3AE25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A]">
                  Register Now <ArrowUpRight aria-hidden="true" className="h-[18px] w-[18px]" />
                </a>
                <a href="#past-events" className="inline-flex min-h-12 items-center justify-center gap-4 rounded-lg border border-[#051A3A]/30 px-6 py-3.5 text-sm font-bold transition-colors hover:border-[#051A3A] hover:bg-[#051A3A]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A]">
                  Past Events <ArrowDown aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="relative min-w-0 lg:ml-4">
              <div aria-hidden="true" className="absolute -bottom-3 -right-3 left-5 top-5 rounded-[24px] border border-[#E3AE25]/45 lg:-skew-x-6" />
              <div className="relative isolate aspect-[1.35] overflow-hidden rounded-[20px] border-[3px] border-[#FDFCFA] shadow-[0_16px_45px_rgba(5,26,58,0.12)] sm:aspect-[1.5] lg:aspect-[1.22] lg:-skew-x-6">
                <div className="absolute -inset-x-6 inset-y-0 lg:skew-x-6">
                  <Image src={heroImage.image} alt={heroImage.alt} fill priority placeholder="blur" sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, (min-width: 640px) 90vw, 100vw" className="object-cover object-[50%_58%]" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#051A3A]/70 via-transparent to-transparent" />
                </div>
                <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-3 text-white lg:skew-x-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F6C343]">Beyond the conversation</p>
                    <p className={`${headingFont} mt-1.5 text-xl leading-tight sm:text-2xl`}>A shared vision for Dholera.</p>
                  </div>
                  <span aria-hidden="true" className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 sm:flex"><UsersRound className="h-4 w-4" /></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="event-topics-heading" className="relative isolate overflow-hidden bg-[#051A3A] text-white">
        <Image src={eventBackgroundImage} alt="" fill sizes="100vw" className="-z-20 object-cover object-[right_55%] opacity-25" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#051A3A] via-[#051A3A]/95 to-[#051A3A]/60" />
        <div className="site-gutter mx-auto max-w-7xl py-9 sm:py-11">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70 sm:text-xs"><span className="text-[#F6C343]">Key topics</span> discussed at the</p>
          <h2 id="event-topics-heading" className={sectionHeadingClass}>Dholera <span className="text-[#F6C343]">Investor Event</span></h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 sm:mt-9 sm:grid-cols-4 sm:gap-0">
            {topics.map(({ label, description }, index) => {
              const Icon = topicIcons[index];
              return (
                <article key={label} className={`flex flex-col items-center text-center sm:px-5 lg:px-8 ${index > 0 ? "sm:border-l sm:border-white/20" : ""}`}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#F6C343]/50 bg-[#F6C343]/5 shadow-[inset_0_0_16px_rgba(246,195,67,0.05)]"><Icon aria-hidden="true" className="h-6 w-6 text-[#F6C343]" strokeWidth={1.4} /></span>
                  <h3 className="mt-3.5 max-w-[190px] text-sm font-bold leading-6 sm:text-[15px]">{label}</h3>
                  <p className="mt-2 hidden max-w-[240px] text-xs leading-6 text-white/60 lg:block">{description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="past-events" aria-labelledby="past-events-heading" className="site-gutter mx-auto max-w-7xl scroll-mt-28 pb-5 pt-10 sm:pt-14 lg:pt-16">
        <EventShowcase heading={<SectionHeading id="past-events-heading">Our <span className={goldText}>Successful Events</span></SectionHeading>} />
      </section>

      <section aria-labelledby="event-blogs-heading" className="site-gutter mx-auto max-w-7xl pb-10 pt-6 sm:pb-14 sm:pt-9">
        <div className="mb-6 flex items-center gap-4 sm:mb-7">
          <SectionHeading id="event-blogs-heading" accent="Event Blogs">Dholera</SectionHeading>
          <Link href="/dholera-sir-blogs" className="hidden min-h-11 shrink-0 items-center gap-2 text-xs font-bold transition-colors hover:text-[#6C7484] sm:inline-flex">All insights <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
        </div>
        <Suspense fallback={<EventBlogCards />}><EventBlogs /></Suspense>
      </section>

      <section id="register" aria-labelledby="event-registration-heading" className="site-gutter mx-auto max-w-7xl scroll-mt-28 pb-10 sm:pb-14">
        <div className="grid overflow-hidden rounded-2xl border border-[#051A3A]/10 bg-white shadow-[0_10px_40px_rgba(5,26,58,0.04)] md:grid-cols-[1.05fr_1fr]">
          <div className="relative isolate overflow-hidden bg-[#051A3A] p-7 text-white sm:p-9 lg:p-12">
            <span aria-hidden="true" className="absolute -bottom-28 -left-20 -z-10 h-80 w-80 rounded-full border border-[#F6C343]/15" />
            <span aria-hidden="true" className="absolute -bottom-16 -left-9 -z-10 h-80 w-80 rounded-full border border-[#F6C343]/10" />
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F6C343]">Let&apos;s meet in person</p>
            <h2 id="event-registration-heading" className={`${sectionHeadingClass} mt-4 max-w-sm`}>Your questions.<br /><span className="text-[#F6C343]">A real conversation.</span></h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">Join our next meetup to explore Dholera, understand the documentation and speak directly with the team.</p>
            <div className="mt-7 space-y-3 border-t border-white/15 pt-6 text-sm">
              <p className="flex items-center gap-3"><CalendarDays aria-hidden="true" className="h-[18px] w-[18px] text-[#F6C343]" /><time dateTime={upcomingEvent.dateTime}>{upcomingEvent.date}</time></p>
              <p className="flex items-center gap-3"><Clock3 aria-hidden="true" className="h-[18px] w-[18px] text-[#F6C343]" />{upcomingEvent.time}</p>
              <p className="flex items-center gap-3"><MapPin aria-hidden="true" className="h-[18px] w-[18px] text-[#F6C343]" />{upcomingEvent.location}</p>
            </div>
          </div>
          <div className="p-6 sm:p-8 lg:p-10">
            <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">Register your interest</h3>
            <p className="mt-2 text-sm leading-6 text-[#6C7484]">Share your details. Our team will get in touch.</p>
            <EventRegistration />
          </div>
        </div>
      </section>

      <section aria-labelledby="event-faq-heading" className="site-gutter mx-auto max-w-7xl pb-12 sm:pb-16">
        <div className="relative isolate grid gap-7 overflow-hidden rounded-2xl border border-[#051A3A]/5 bg-[#FAF8F3] p-6 sm:p-8 lg:grid-cols-[0.65fr_1.7fr] lg:gap-10 lg:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-32 -z-10 h-64 w-80 rotate-[30deg] rounded-[50%] border-[24px] border-[#F6C343]/10" />
          <div className="lg:border-r lg:border-[#E3AE25]/45 lg:pr-8">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C7484]">A little more clarity</p>
            <h2 id="event-faq-heading" className={sectionHeadingClass}>FAQs</h2>
            <div aria-hidden="true" className="mt-4 h-0.5 w-14 bg-[#E3AE25]" />
            <p className="mt-5 max-w-[220px] text-sm leading-7 text-[#6C7484]">Everything you need to know before joining us.</p>
            <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center gap-3 text-xs font-bold underline-offset-4 hover:underline">Have another question? <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
          <div className="divide-y divide-[#051A3A]/10">
            {eventFaqs.map(({ question, answer }, index) => (
              <details key={question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A] sm:gap-5 [&::-webkit-details-marker]:hidden">
                  <span className={`shrink-0 text-xs font-extrabold tabular-nums ${goldText}`}>{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="flex-1 text-sm font-bold leading-6">{question}</h3>
                  <Plus aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                </summary>
                <p className="pb-5 pl-7 pr-5 text-sm leading-7 text-[#6C7484] sm:pl-9">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
