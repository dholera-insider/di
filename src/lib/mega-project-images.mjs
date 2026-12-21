// Shared image lookup and matching run on the server before rendering the carousel.
export const SANITY_IMAGES_QUERY = `
  *[
    !(_id in path("drafts.**")) &&
    (
      defined(mainImage.asset) ||
      defined(projectImage.asset) ||
      defined(heroImage.asset) ||
      defined(bannerImage.asset) ||
      defined(coverImage.asset) ||
      defined(featuredImage.asset) ||
      defined(thumbnail.asset) ||
      defined(image.asset) ||
      defined(ogImage.asset) ||
      defined(seoImage.asset) ||
      defined(gallery[0].asset) ||
      defined(gallery[0].image.asset) ||
      defined(images[0].asset) ||
      defined(images[0].image.asset)
    )
  ]{
    _id,
    _type,

    "title": coalesce(
      title,
      name,
      projectName,
      heading,
      seo.title
    ),

    "slug": coalesce(
      slug.current,
      pageSlug.current,
      currentSlug.current
    ),

    "imageUrl": coalesce(
      mainImage.asset->url,
      projectImage.asset->url,
      heroImage.asset->url,
      bannerImage.asset->url,
      coverImage.asset->url,
      featuredImage.asset->url,
      thumbnail.asset->url,
      image.asset->url,
      ogImage.asset->url,
      seoImage.asset->url,
      gallery[0].asset->url,
      gallery[0].image.asset->url,
      images[0].asset->url,
      images[0].image.asset->url
    )
  }
`;

/* NORMALIZE TEXT */

function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[–—-]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* NORMALIZE SLUG */

function normalizeSlug(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .trim();
}

/* GET SLUG FROM PROJECT HREF */

function getHrefSlug(href = "") {
  if (!href) return "";

  try {
    const cleanHref = String(href)
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "");

    const parts = cleanHref.split("/");

    return normalizeSlug(parts[parts.length - 1] || "");
  } catch {
    return "";
  }
}

/* STOP WORDS */

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "in",
  "at",
  "to",
  "for",
  "with",
  "from",
  "on",
  "is",
  "are",
  "dholera",
  "sir",
  "smart",
  "city",
  "project",
  "projects",
  "india",
  "latest",
  "update",
  "updates",
]);

function getTokens(value = "") {
  return normalizeText(value)
    .split(" ")
    .filter((word) => word && word.length > 2 && !STOP_WORDS.has(word));
}

/* BUILT-IN IMAGE TITLE ALIASES */

const DEFAULT_PROJECT_ALIASES = {
  [normalizeText("ABCD Building")]: [
    "ABCD Building",
    "ABCD Building Dholera",
    "ABCD Building Dholera SIR",
    "ABCD Building in Dholera",
    "Administrative Business Centre Dholera",
    "Administrative and Business Centre Dholera",
  ],

  [normalizeText("TATA Electronics Semiconductor Fab")]: [
    "TATA Electronics Semiconductor Fab",
    "Tata Electronics Semiconductor Fab",
    "TATA Semiconductor Plant",
    "TATA Semiconductor Plant in Dholera",
    "Tata Semiconductor Plant in Dholera",
    "TATA Semiconductor Fab",
    "TATA Semiconductor Fab Dholera",
    "Tata Semiconductor Fab Dholera",
    "Tata Electronics Dholera",
    "TATA Electronics Dholera",
    "Semiconductor Plant Dholera",
  ],

  [normalizeText("Dholera International Airport")]: [
    "Dholera International Airport",
    "Dholera International Airport Project",
    "Dholera International Airport Project Update 2025",
    "Dholera Airport",
    "Dholera Airport Project",
    "International Airport Dholera",
  ],

  [normalizeText("Ahmedabad Dholera Expressway")]: [
    "Ahmedabad Dholera Expressway",
    "Ahmedabad Dholera Expressway",
    "Ahmedabad Dholera Expressway",
    "Ahmedabad Dholera Expressway Transforming Gujarat Connectivity",
    "Dholera Expressway",
    "Ahmedabad Dholera Highway",
  ],

  [normalizeText("High-Speed Monorail & Railway")]: [
    "High Speed Monorail and Railway",
    "High-Speed Monorail & Railway",
    "Dholera Railway",
    "Dholera Rail Connectivity",
    "Dholera Railway Connectivity",
    "Ahmedabad Dholera Railway",
    "Dholera Monorail",
    "Railway Dholera",
  ],

  [normalizeText("Dholera Solar Park")]: [
    "Dholera Solar Park",
    "Solar Park Dholera",
    "Renewable Energy Solar Park in Dholera",
    "Dholera Renewable Energy Solar Park",
    "Renewable Energy Dholera",
  ],

  [normalizeText("Water Treatment Plant")]: [
    "Water Treatment Plant",
    "Dholera Water Treatment Plant",
    "Water Treatment Plant Dholera",
    "Dholera Water Infrastructure",
    "Dholera Smart City Water Scarcity Solutions",
  ],

  [normalizeText("ReNew Power & Activation Area")]: [
    "ReNew Power and Activation Area",
    "Renew Power and Activation Area",
    "ReNew Power Dholera",
    "Renew Power Dholera",
    "Dholera Activation Area",
    "Activation Area Dholera",
    "ReNew Power",
  ],

  [normalizeText("Dholera Sea Port")]: [
    "Dholera Sea Port",
    "Dholera Seaport",
    "Dholera Port",
    "Dholera Sea Port Connectivity Growth",
    "Dholera Port Connectivity",
    "Sea Port Dholera",
  ],
};

/* GET EVERY POSSIBLE PROJECT TITLE */

function getProjectSearchTitles(project) {
  if (!project) return [];

  const normalizedProjectTitle = normalizeText(project.title);

  const builtInAliases = DEFAULT_PROJECT_ALIASES[normalizedProjectTitle] || [];

  const customAliases = Array.isArray(project.imageMatchTitles)
    ? project.imageMatchTitles
    : [];

  return [project.title, ...customAliases, ...builtInAliases]
    .filter(Boolean)
    .map(normalizeText)
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index);
}

/* CALCULATE SANITY MATCH SCORE */

function calculateMatchScore(project, sanityItem) {
  if (!project || !sanityItem?.imageUrl) {
    return 0;
  }

  const projectSlug = getHrefSlug(project.href);

  const sanitySlug = normalizeSlug(sanityItem.slug);

  const sanityTitle = normalizeText(sanityItem.title);

  const searchTitles = getProjectSearchTitles(project);

  let score = 0;

  /* EXACT SLUG */

  if (projectSlug && sanitySlug && projectSlug === sanitySlug) {
    score = Math.max(score, 3000);
  }

  /* PARTIAL SLUG */

  if (projectSlug && sanitySlug && projectSlug !== sanitySlug) {
    if (projectSlug.includes(sanitySlug) || sanitySlug.includes(projectSlug)) {
      score = Math.max(score, 2200);
    }
  }

  /* EXACT TITLE */

  searchTitles.forEach((searchTitle) => {
    if (sanityTitle && sanityTitle === searchTitle) {
      score = Math.max(score, 2800);
    }
  });

  /* TITLE CONTAINS ALIAS */

  searchTitles.forEach((searchTitle) => {
    if (!searchTitle || !sanityTitle) {
      return;
    }

    if (
      sanityTitle.includes(searchTitle) ||
      searchTitle.includes(sanityTitle)
    ) {
      score = Math.max(score, 1900);
    }
  });

  /* KEYWORD / TOKEN MATCH */

  const sanityTokens = getTokens(sanityItem.title);

  searchTitles.forEach((searchTitle) => {
    const projectTokens = getTokens(searchTitle);

    if (!projectTokens.length || !sanityTokens.length) {
      return;
    }

    const matchedTokens = projectTokens.filter((token) =>
      sanityTokens.includes(token),
    );

    if (!matchedTokens.length) {
      return;
    }

    const denominator = Math.max(
      1,
      Math.min(projectTokens.length, sanityTokens.length),
    );

    const similarity = matchedTokens.length / denominator;

    if (matchedTokens.length >= 2) {
      score = Math.max(
        score,
        900 + matchedTokens.length * 100 + similarity * 500,
      );
    }

    /*
     * One distinctive long keyword can still
     * be useful:
     *
     * semiconductor
     * expressway
     * monorail
     * airport
     */

    if (matchedTokens.length === 1) {
      const token = matchedTokens[0];

      if (token.length >= 7) {
        score = Math.max(score, 650);
      }
    }
  });

  return score;
}

/* FIND BEST MATCHED SANITY ITEM */

function findBestSanityMatch(project, sanityItems) {
  if (!project || !Array.isArray(sanityItems) || !sanityItems.length) {
    return null;
  }

  let bestItem = null;
  let bestScore = 0;

  sanityItems.forEach((item) => {
    const score = calculateMatchScore(project, item);

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  });

  /*
   * Anything below this level is considered
   * unreliable. In that situation we deliberately
   * use another Sanity image as fallback.
   */

  if (bestScore < 600) {
    return null;
  }

  return bestItem;
}

/* UNIQUE IMAGE URLS */

function getUniqueImageUrls(sanityItems) {
  return Array.from(
    new Set(sanityItems.map((item) => item?.imageUrl).filter(Boolean)),
  );
}

/* CREATE IMAGE CANDIDATES FOR A PROJECT */

export function createImageCandidates(project, projectIndex, sanityItems) {
  const allUrls = getUniqueImageUrls(sanityItems);

  if (!allUrls.length) {
    return [];
  }

  const bestMatch = findBestSanityMatch(project, sanityItems);

  /* CORRECT MATCH FOUND */

  if (bestMatch?.imageUrl) {
    return [
      bestMatch.imageUrl,

      ...allUrls.filter((url) => url !== bestMatch.imageUrl),
    ];
  }

  /* NO CORRECT MATCH */

  const startIndex = projectIndex % allUrls.length;

  return [...allUrls.slice(startIndex), ...allUrls.slice(0, startIndex)];
}

