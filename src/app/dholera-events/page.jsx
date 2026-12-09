import Image from "next/image";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  Clock3,
  FileCheck2,
  Globe,
  MapPinned,
  MapPin,
  Plus,
  UsersRound,
} from "lucide-react";
import PageSchema from "@/app/components/PageSchema";
import EventRegistration from "./EventRegistration";
import EventShowcase from "./EventShowcase";
import {
  eventBackgroundImage,
  eventFaqs,
  heroHighlights,
  heroImage,
  topics,
  upcomingEvent,
  virtualAttendanceSteps,
} from "./event-data";

const PAGE_URL = "https://www.dholerainsider.com/dholera-events";
const WHATSAPP_URL = "https://wa.me/919211820887?text=Hello%2C%20I%20am%20interested%20in%20buying%20a%20plot%20in%20Dholera.%20Please%20share%20the%20details.";
const headingFont = "[font-family:Georgia,serif]";
const sectionHeadingClass = `${headingFont} text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight tracking-[-0.025em]`;
const goldText = "text-[color:color-mix(in_srgb,#F6C343_58%,#051A3A)]";
const topicIcons = [Building2, ChartNoAxesCombined, Globe, FileCheck2, MapPinned, UsersRound];

export const metadata = {
  title: "Dholera Investor Event for NRIs | Dholera Insider",
  description:
    "Join the Dholera Investor Event from abroad to explore Smart City development, investment opportunities and expert guidance. Register or book a virtual consultation.",
  alternates: { canonical: PAGE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Dholera Investor Event for NRIs | Dholera Insider",
    description:
      "Explore Dholera Smart City's development and investment opportunities. Attend the investor event in Gurgaon or connect virtually from anywhere.",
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
    title: "Dholera Investor Event for NRIs | Dholera Insider",
    description: "Register for the Dholera Investor Event or book a virtual consultation with Dholera experts from abroad.",
    images: [`https://www.dholerainsider.com${heroImage.image.src}`],
  },
};

function SectionHeading({ id, children }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-5 sm:gap-7">
      <h2 id={id} className={sectionHeadingClass}>
        {children}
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
          <div className="grid items-center gap-9 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
            <div className="relative z-10">
              <div className="mb-5 flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F6C343]/20 px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.07em]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#051A3A]" />
                  Upcoming event
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#051A3A]/70 sm:text-[11px]">You are invited</span>
              </div>
              <h1 id="events-heading" className={`${headingFont} text-2xl leading-tight tracking-[-0.025em] sm:text-3xl md:text-5xl`}>
                Dholera Investor Event<br />{" "}
                <span className={goldText}>for NRIs</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-[#2B364D] sm:text-lg sm:leading-8">
                Join the Dholera Investor Event from abroad to understand Dholera Smart City&apos;s development, explore investment opportunities and get guidance from Dholera experts.
              </p>

              <ul className="mt-5 grid gap-3 text-sm font-semibold leading-6 sm:grid-cols-2 sm:gap-x-5">
                {heroHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[#9A7010]" />
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 sm:gap-4">
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-4 rounded-lg bg-[#F6C343] px-6 py-3.5 text-sm font-extrabold shadow-[0_4px_16px_rgba(246,195,67,0.15)] transition-colors hover:bg-[#E3AE25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A]">
                  Register Now
                </a>
              </div>
            </div>

            <div className="relative min-w-0 lg:ml-4">
              <div aria-hidden="true" className="absolute -bottom-3 -right-3 left-5 top-5 rounded-[24px] border border-[#E3AE25]/45 lg:-skew-x-6" />
              <div className="relative isolate aspect-[1.35] overflow-hidden rounded-[20px] border-[3px] border-[#FDFCFA] shadow-[0_16px_45px_rgba(5,26,58,0.12)] sm:aspect-[1.5] lg:aspect-[1.22] lg:-skew-x-6">
                <div className="absolute -inset-x-6 inset-y-0 lg:skew-x-6">
                  <Image src={heroImage.image} alt={heroImage.alt} fill priority placeholder="blur" sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, (min-width: 640px) 90vw, 100vw" className="object-cover object-[50%_65%]" />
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

      <section aria-labelledby="upcoming-event-heading" className="site-gutter mx-auto max-w-7xl py-10 sm:py-14 lg:py-16">
        <SectionHeading id="upcoming-event-heading">Upcoming Dholera investor event</SectionHeading>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-[#6C7484] sm:text-base">
          Take the next step in your Dholera investment journey. Connect with professionals who can help you understand the location, evaluate property opportunities and navigate the NRI buying process.
        </p>
        <div className="mt-7 rounded-2xl border border-[#051A3A]/10 bg-white p-6 shadow-[0_10px_40px_rgba(5,26,58,0.04)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6C7484]">Event</p>
          <h3 className={`${headingFont} mt-2 break-words text-2xl sm:text-3xl`}>{upcomingEvent.title}</h3>
          <dl className="mt-6 grid gap-6 border-y border-[#051A3A]/10 py-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6C7484]"><CalendarDays aria-hidden="true" className="h-4 w-4" />Date</dt>
              <dd className="mt-2 text-sm font-semibold"><time dateTime={upcomingEvent.dateTime}>{upcomingEvent.date}</time></dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6C7484]"><Clock3 aria-hidden="true" className="h-4 w-4" />Time</dt>
              <dd className="mt-2 text-sm font-semibold">{upcomingEvent.time}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6C7484]"><MapPin aria-hidden="true" className="h-4 w-4" />Venue</dt>
              <dd className="mt-2 text-sm font-semibold">{upcomingEvent.location}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6C7484]"><Globe aria-hidden="true" className="h-4 w-4" />Connect Virtually</dt>
              <dd className="mt-2 text-sm font-semibold">Register an online session</dd>
            </div>
          </dl>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center justify-center gap-4 rounded-lg bg-[#F6C343] px-6 py-3.5 text-sm font-extrabold transition-colors hover:bg-[#E3AE25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A]">
            Book a Virtual Consultation <ArrowUpRight aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
          </a>
        </div>
      </section>

      <section aria-labelledby="event-topics-heading" className="relative isolate overflow-hidden bg-[#051A3A] text-white">
        <Image src={eventBackgroundImage} alt="" fill sizes="100vw" className="-z-20 object-cover object-[right_55%] opacity-25" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#051A3A] via-[#051A3A]/95 to-[#051A3A]/60" />
        <div className="site-gutter mx-auto max-w-7xl py-9 sm:py-11">
          <h2 id="event-topics-heading" className={sectionHeadingClass}>Key topics covered in the <span className="text-[#F6C343]">Dholera event</span></h2>
          <div className="mt-8 grid gap-6 sm:mt-9 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map(({ label, description }, index) => {
              const Icon = topicIcons[index];
              return (
                <article key={label} className="rounded-xl border border-white/15 bg-[#051A3A]/40 p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F6C343]/50 bg-[#F6C343]/5 shadow-[inset_0_0_16px_rgba(246,195,67,0.05)]"><Icon aria-hidden="true" className="h-6 w-6 text-[#F6C343]" strokeWidth={1.4} /></span>
                    <h3 className="min-w-0 text-base font-bold leading-6">{label}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-white/75">{description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="virtual-attendance-heading" className="site-gutter mx-auto max-w-7xl py-10 sm:py-14 lg:py-16">
        <SectionHeading id="virtual-attendance-heading">Attend the Dholera Investor Event from Anywhere</SectionHeading>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-[#6C7484] sm:text-base">
          Dholera Insider helps overseas investors connect with Dholera experts through virtual consultations, project presentations and remote buying assistance.
        </p>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {virtualAttendanceSteps.map(({ title, description }, index) => (
            <li key={title} className="border-t-2 border-[#E3AE25]/45 pt-5">
              <span aria-hidden="true" className={`${headingFont} text-3xl ${goldText}`}>{String(index + 1).padStart(2, "0")}.</span>
              <h3 className="mt-3 text-base font-bold leading-6">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#6C7484]">{description}</p>
            </li>
          ))}
        </ol>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-12 items-center justify-center gap-4 rounded-lg bg-[#F6C343] px-6 py-3.5 text-sm font-extrabold transition-colors hover:bg-[#E3AE25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A]">
          Request Your Virtual Session <ArrowUpRight aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
        </a>
      </section>

      <section id="past-events" aria-labelledby="past-events-heading" className="site-gutter mx-auto max-w-7xl scroll-mt-28 pb-10 pt-4 sm:pt-14 lg:pt-2">
        <EventShowcase heading={<SectionHeading id="past-events-heading">Our <span className={goldText}>Successful Events</span></SectionHeading>} />
      </section>


      {/* <section aria-labelledby="event-faq-heading" className="site-gutter mx-auto max-w-7xl pb-12 sm:pb-16">
        <div className="rounded-2xl border border-[#051A3A]/5 bg-[#FAF8F3] p-6 sm:p-8 lg:p-10">
          <h2 id="event-faq-heading" className={sectionHeadingClass}>FAQs</h2>
          <div className="mt-6 divide-y divide-[#051A3A]/10">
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
      </section> */}


      <section
        aria-labelledby="event-faq-heading"
        className="site-gutter mx-auto max-w-6xl pb-12 sm:pb-16"
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_2fr] lg:gap-12">

          {/* Left Side - FAQ Heading */}
          <div className="lg:pt-2">
            <h2
              id="event-faq-heading"
              className={sectionHeadingClass}
            >
              FAQ<span className={goldText}>s</span>
            </h2>
          </div>

          {/* Right Side - FAQ Accordion */}
          <div className="min-w-0 rounded-2xl border border-[#051A3A]/5 bg-[#FAF8F3] px-5 sm:px-7 lg:px-8">
            <div className="divide-y divide-[#051A3A]/10">
              {eventFaqs.map(({ question, answer }, index) => (
                <details key={question} className="group">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A] sm:gap-5 [&::-webkit-details-marker]:hidden">

                    <span
                      className={`w-4 shrink-0 text-xs font-extrabold tabular-nums ${goldText}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="flex-1 text-sm font-bold leading-6 sm:text-base">
                      {question}
                    </span>

                    <Plus
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    />
                  </summary>

                  <p className="pb-5 pl-7 pr-5 text-sm leading-7 text-[#6C7484] sm:pl-9">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
