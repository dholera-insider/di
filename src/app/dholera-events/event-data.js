import eventOne from "@/app/assets/event/event 1.webp";
import eventTwo from "@/app/assets/event/event 2.webp";
import eventThree from "@/app/assets/event/event 3.webp";
import eventFour from "@/app/assets/event/event 4.webp";
import eventSix from "@/app/assets/event/event 6.webp";
import eventSeven from "@/app/assets/event/event 7.webp";
import eventEight from "@/app/assets/event/event 8.webp";
import investorsDayOne from "@/app/assets/event/dholera-investors-day/img1.webp";
import investorsDayTwo from "@/app/assets/event/dholera-investors-day/img2.webp";
import investorsDayThree from "@/app/assets/event/dholera-investors-day/img3.webp";
import investorsDayFour from "@/app/assets/event/dholera-investors-day/img4.webp";
import investorsDayFive from "@/app/assets/event/dholera-investors-day/img5.webp";

// Use a different discussion photo for the hero without changing the gallery.
// The posed investor portraits (event 5 and event 9) remain excluded.
export const heroImage = {
  image: eventOne,
  alt: "Investors speaking one on one with a Dholera expert at an event",
};

export const eventBlogImages = [
  { image: eventOne, alt: "A discussion about Dholera property questions with the team" },
  { image: eventTwo, alt: "The Dholera team reviewing a map during a meetup" },
];

export const eventBackgroundImage = eventEight;

// Keep event details consistent across the page sections.
export const upcomingEvent = {
  title: "DholeraNowOrNever",
  date: "9 January 2027",
  dateTime: "2027-01-09",
  day: "9",
  month: "January",
  year: "2027",
  time: "10 AM - 7 PM",
  location: "Sector 63, Noida",
  address: "A 32, Ground Floor, A Block, Sector 63, Noida 201301",
};

export const heroHighlights = [
  "One on One Expert Consultation",
  "Explore investment options",
  "Legal Documentation Verification",
  "Virtual meets for NRIs",
];

export const topics = [
  {
    label: "Dholera Smart City development",
    description:
      "Understand Dholera's master plan, industrial development, infrastructure progress and long term vision.",
  },
  {
    label: "Residential & Bulk land investment options",
    description:
      "Explore residential plotting projects based on your budget, location preferences and investment objectives.",
  },
  {
    label: "Infrastructure & Connectivity",
    description:
      "Learn about Dholera International Airport, Ahmedabad–Dholera Expressway, the Tata Semiconductor project and other major developments shaping the region.",
  },
  {
    label: "Legal documentation & Property Verification",
    description:
      "Understand land ownership records, title documents, NA permissions, NOCs, approved plan layouts and property registration.",
  },
  {
    label: "Investment Potential & Location Analysis",
    description:
      "Explore different growth corridors, project locations, investment timelines and factors that may influence future property value.",
  },
  {
    label: "One on One Expert Consultation",
    description:
      "Discuss your investment goals, budget and property related questions directly with Dholera experts.",
  },
];

export const virtualAttendanceSteps = [
  {
    title: "Register Online",
    description: "Share your contact details and country of residence.",
  },
  {
    title: "Connect with Our Team",
    description: "Our team will coordinate a suitable consultation slot with you.",
  },
  {
    title: "Attend a Virtual Session",
    description:
      "Discuss Dholera's development, residential projects, pricing and documentation with our experts.",
  },
  {
    title: "Explore Your Investment Options",
    description:
      "Evaluate available opportunities and decide on your next steps at your own pace.",
  },
];

const investorsDayGallery = [
  { image: investorsDayTwo, alt: "A Dholera presentation to attendees at Investors Day in Gurugram" },
  { image: investorsDayOne, alt: "Attendees discussing Dholera with the team around a meeting table" },
  { image: investorsDayThree, alt: "Attendees and the Dholera team posing for a photo at Investors Day" },
  { image: investorsDayFour, alt: "Attendees reviewing a project map and documents at Investors Day" },
  { image: investorsDayFive, alt: "A one on one Dholera consultation during Investors Day in Gurugram" },
];

export const pastEvents = [
  {
    id: "gurugram-december-2026",
    title: "Dholera Investers day",
    city: "Gurugram",
    image: investorsDayTwo,
    gallery: investorsDayGallery,
    date: "12–13 December 2026",
    dateTime: "2026-12-12",
    location: "Sector 48, Gurugram",
    description:
      "Dholera Investers day took place on 12–13 December 2026 in Sector 48, Gurugram.",
  },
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
  { image: eventThree, alt: "Investors and the Dholera team in discussion at a meetup" },
  ...eventBlogImages,
  { image: eventFour, alt: "Investors reviewing information with a Dholera representative" },
  { image: eventSix, alt: "The team answering investor questions around the table" },
  { image: eventSeven, alt: "A small group in conversation at an investor meetup" },
  { image: eventBackgroundImage, alt: "A Dholera consultation in a meeting room" },
];

export const eventFaqs = [
  {
    question: "What is the Dholera Investor Event?",
    answer:
      "The Dholera Investor Event is an investor focused meetup designed to help NRIs understand Dholera Smart City's development, investment opportunities, infrastructure and the property buying process.",
  },
  {
    question: "Can NRIs attend the Dholera Investor Event online?",
    answer:
      "NRIs can attend a virtual consultation through Dholera Insider and connect with experts without travelling to India.",
  },
  {
    question: "Can NRIs buy residential plots in Dholera?",
    answer:
      "Yes. Eligible NRIs can purchase permitted residential properties in India, subject to FEMA regulations and other applicable laws.",
  },
  {
    question: "What investment opportunities can NRIs explore at the event?",
    answer:
      "You can explore residential plot projects, compare locations, understand project pricing and discuss opportunities aligned with your investment objectives.",
  },
  {
    question: "Do NRIs need to invest after attending the event?",
    answer:
      "No. The event is designed to provide information and guidance so that you can evaluate your options before making a decision.",
  },
  {
    question: "How can I register for the Dholera Investor Event?",
    answer:
      "Complete the registration form on this page. Our team will contact you with event information and available consultation slots.",
  },
];
