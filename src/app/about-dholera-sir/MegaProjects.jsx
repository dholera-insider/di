import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { megaProjects } from "@/lib/mega-projects.mjs";
import { SANITY_IMAGES_QUERY, createImageCandidates } from "@/lib/mega-project-images.mjs";
import MegaProjectsSliderClient from "./MegaProjectsSliderClient";

const imageClient = client.withConfig({ useCdn: false, perspective: "published" });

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

export default async function MegaProjectsSlider() {
  let sanityItems = [];

  try {
    const documents = await imageClient.fetch(SANITY_IMAGES_QUERY, {}, {
      cache: "force-cache",
      next: { revalidate: 3600, tags: ["posts"] },
    });
    sanityItems = Array.isArray(documents)
      ? documents.filter((item) => item?.imageUrl).map((item) => ({
          ...item,
          imageUrl: optimizeImage(item.imageUrl),
        }))
      : [];
  } catch (error) {
    console.error("Mega Projects: unable to fetch Sanity images:", error);
  }

  // Preserve the existing title/slug matching and fallback order. Send only the
  // resolved cards to the browser, avoiding a second CMS request on hydration.
  const projects = megaProjects.map((project, index) => ({
    ...project,
    // Keep two backups without serializing the whole image library per card.
    imageCandidates: createImageCandidates(project, index, sanityItems).slice(0, 3),
  }));

  return <MegaProjectsSliderClient projects={projects} />;
}
