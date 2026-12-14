import JsonLd from "@/app/components/JsonLd";
import HomePage from "./pages/home";
import { homePageSchema } from "./schemaMarkup";

const title = "Dholera Investment for NRI | Verified Residential Plots";
const description =
  "Dholera Insider helps NRIs explore verified residential plots in Dholera Smart City with transparent information, legal clarity, and a smooth remote buying experience.";
const url = "https://www.dholerainsider.com/";

export const metadata = {
  title,
  description,
  keywords:
    "Dholera Investment for NRI, Dholera plots for NRI, Dholera residential plots, NRI investment in Dholera, Buy Dholera plot from abroad, Dholera Smart City investment, Dholera property investment, Buy plot in Dholera, Dholera real estate for NRIs, Dholera plot investment, Invest in Dholera from abroad, Dholera Smart City for NRI investors, Residential plots in Dholera",
  alternates: { canonical: url },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    siteName: "Dholera Insider",
    locale: "en_IN",
  },
  twitter: { card: "summary", title, description },
};

export default function App() {
  return (
    <>
      <JsonLd data={homePageSchema} />

      <main>
        <HomePage />
      </main>
    </>
  );
}
