import { unstable_cache } from "next/cache";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { megaProjects } from "@/lib/mega-projects.mjs";
import { SANITY_IMAGES_QUERY, createImageCandidates } from "@/lib/mega-project-images.mjs";
import abcdBuilding from "@/app/assets/gallery/abcd-building-dholera-insider.webp";
import tataSemiconductor from "@/app/assets/gallery/tata-semiconductor-plant-dholera-insider.webp";
import dholeraAirport from "@/app/assets/gallery/dholera-international-airport-dholera-insider.webp";
import dholeraExpressway from "@/app/assets/gallery/dholera-ahmedabad-expressway-night-dholera-insider.webp";
import dholeraSolarPark from "@/app/assets/gallery/dholera-solar-park-dholera-insider.webp";
import waterTreatmentPlant from "@/app/assets/gallery/water-treatment-plant-dholera-insider.webp";
import renewSolarPlant from "@/app/assets/gallery/renew-solar-plant-dholera-insider.webp";
import dholeraInfrastructure from "@/app/assets/gallery/infrastruction-activation-area-dholera-insider.webp";
import MegaProjectsSliderClient from "./MegaProjectsSliderClient";

const imageClient = client.withConfig({
  useCdn: false,
  perspective: "published",
  maxRetries: 0,
  timeout: 3000,
});

const localProjectImages = {
  "ABCD Building": abcdBuilding,
  "TATA Electronics Semiconductor Fab": tataSemiconductor,
  "Dholera International Airport": dholeraAirport,
  "Ahmedabad Dholera Expressway": dholeraExpressway,
  "Dholera Solar Park": dholeraSolarPark,
  "Water Treatment Plant": waterTreatmentPlant,
  "ReNew Solar Manufacturing": renewSolarPlant,
};

function optimizeImage(imageUrl) {
  try {
    return urlFor(imageUrl)
      .width(900)
      .height(560)
      .fit("crop")
      .auto("format")
      .quality(82)
      .url();
  } catch {
    return imageUrl;
  }
}

const getSanityImages = unstable_cache(async () => {
  try {
    const documents = await imageClient.fetch(SANITY_IMAGES_QUERY, {}, {
      cache: "force-cache",
      next: { revalidate: 3600, tags: ["posts"] },
    });
    return Array.isArray(documents)
      ? documents.filter((item) => item?.imageUrl).map((item) => ({
          ...item,
          imageUrl: optimizeImage(item.imageUrl),
        }))
      : [];
  } catch (error) {
    // CMS images are optional. Cache this fallback too, so an outage does not
    // trigger a new rejected request or a development error overlay per visit.
    const status = error?.statusCode ? ` (HTTP ${error.statusCode})` : "";
    console.warn(`Mega Projects: CMS images unavailable${status}; using local images.`);
    return [];
  }
}, ["mega-project-images"], { revalidate: 300, tags: ["posts"] });

export default async function MegaProjectsSlider() {
  const sanityItems = await getSanityImages();

  // Keep local images available when the CMS is unavailable or its assets fail.
  const projects = megaProjects.map((project, index) => {
    const fallbackImage = localProjectImages[project.title] || dholeraInfrastructure;

    return {
      ...project,
      fallbackImageSrc: fallbackImage.src,
      fallbackImageAlt: localProjectImages[project.title]
        ? project.title
        : "Road infrastructure in Dholera's activation area",
      imageCandidates: [
        ...createImageCandidates(project, index, sanityItems).slice(0, 2),
        fallbackImage.src,
      ],
    };
  });

  return <MegaProjectsSliderClient projects={projects} />;
}
