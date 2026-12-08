import eventOne from "@/app/assets/event/event 1.webp";
import eventTwo from "@/app/assets/event/event 2.webp";
import eventThree from "@/app/assets/event/event 3.webp";
import eventFour from "@/app/assets/event/event 4.webp";
import eventSix from "@/app/assets/event/event 6.webp";
import eventSeven from "@/app/assets/event/event 7.webp";
import eventEight from "@/app/assets/event/event 8.webp";

// Keep the hero unchanged and use only the approved discussion photos below it.
// The posed investor portraits (event 5 and event 9) remain excluded.
export const heroImage = {
  image: eventThree,
  alt: "Investors and the Dholera team in discussion at a meetup",
};

export const eventBlogImages = [
  { image: eventOne, alt: "A discussion about Dholera property questions with the team" },
  { image: eventTwo, alt: "The Dholera team reviewing a map during a meetup" },
];

export const eventBackgroundImage = eventEight;

// Keep event dates in one place so the page and its FAQs stay consistent.
export const upcomingEvent = {
  title: "Dholera Investor Meetup",
  date: "12 December 2026",
  dateTime: "2026-12-12",
  day: "12",
  month: "December",
  year: "2026",
  time: "10 am to 7 pm IST",
  location: "Sector 48, Gurgaon",
};

export const topics = [
  {
    title: "Latest Dholera Smart City Development",
    label: "Smart City development",
    description:
      "Understand Dholera SIR, its infrastructure projects, industrial development and planned growth.",
  },
  {
    title: "Residential Plot & Bulk Land Investment Opportunities",
    label: "Residential & bulk land opportunities",
    description:
      "Explore factors such as plot location, connectivity, land use, surrounding infrastructure and development status.",
  },
  {
    title: "Legal Documentation",
    label: "Legal documentation",
    description:
      "Learn about ownership verification, title checks, land-use permissions, applicable approvals and registry procedures.",
  },
  {
    title: "Expert Guidance",
    label: "Expert guidance",
    description:
      "Get answers to your questions about Dholera's property market and the process of evaluating a plot.",
  },
];

export const pastEvents = [
  {
    id: "gurgaon-november-2026",
    title: "Dholera Event in Gurgaon",
    city: "Gurgaon",
    image: eventSix,
    date: "21–22 November 2026",
    dateTime: "2026-11-21",
    location:
      "Unit 601, 6th floor, JMD Megapolis, Sector 48, Gurgaon 122018",
    description:
      "The Dholera Now or Never event brought people together to explore Dholera Smart City, its latest developments, investment opportunities, upcoming infrastructure and future growth. Attendees also met our on-the-ground team to learn more about opportunities in Dholera.",
    video: "https://www.bookmyassets.com/videos/dholera-event-gurgaon-2026-11.mp4",
  },
  {
    id: "gurgaon-august-2026",
    title: "Dholera Investor Meet – Gurgaon",
    city: "Gurgaon",
    image: eventFour,
    date: "8 August 2026",
    dateTime: "2026-08-08",
    location: "Sector 48, Gurugram",
    description:
      "An investor meetup covering Dholera's infrastructure development, residential plot opportunities, property documentation and long-term investment considerations.",
    collaboration:
      "In collaboration with BookMyAssets and Dholera: Now or Never.",
  },
  {
    id: "chandigarh-november-2025",
    title: "Dholera Now or Never – Chandigarh Investor Meet",
    city: "Chandigarh",
    image: eventSeven,
    date: "15 November 2025",
    dateTime: "2025-11-15",
    location: "Mercure Hotel, Chandigarh",
    description:
      "An investor meetup introducing prospective buyers to Dholera's development roadmap, land opportunities, property documentation and investment considerations.",
  },
];

// A shared photo collection avoids assigning unverified dates to individual photos.
export const eventGallery = [
  heroImage,
  ...eventBlogImages,
  { image: eventFour, alt: "Investors reviewing information with a Dholera representative" },
  { image: eventSix, alt: "The team answering investor questions around the table" },
  { image: eventSeven, alt: "A small group in conversation at an investor meetup" },
  { image: eventBackgroundImage, alt: "A Dholera consultation in a meeting room" },
];

export const eventFaqs = [
  {
    question: "What are Dholera Now or Never Investor Events?",
    answer:
      "Dholera Now Or Never is an investor meetup where participants learn about Dholera Smart City, infrastructure development, residential plots, property documentation and investment considerations.",
  },
  {
    question: "What is covered at Dholera Investor Events in Gurgaon?",
    answer:
      "The discussions cover Dholera Smart City development, infrastructure, residential plots and bulk land opportunities, legal documentation and questions for the team. The exact topics may vary by event.",
  },
  {
    question: "Who can attend Dholera Investor Events?",
    answer:
      "Individual investors, business owners, professionals, NRIs and first-time property buyers interested in Dholera can attend, subject to event participation conditions.",
  },
  {
    question: "When is the next Dholera Investor Event?",
    answer:
      `The ${upcomingEvent.title} is on ${upcomingEvent.date}, from ${upcomingEvent.time}, in ${upcomingEvent.location}.`,
  },
  {
    question: "How can I register for a Dholera Investor Event?",
    answer: "Use the form above to register your interest in the meetup.",
  },
  {
    question: "Can I learn about residential plots in Dholera?",
    answer:
      "Yes. Residential plot locations, property documentation, land use and investment considerations are among the intended discussion topics. Topics may vary by event.",
  },
];
