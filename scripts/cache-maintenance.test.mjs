import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createImageCandidates } from "../src/lib/mega-project-images.mjs";
import { megaProjects } from "../src/lib/mega-projects.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const { transformSync } = require("next/dist/build/swc");

function compile(relative, mocks) {
  const { code } = transformSync(readFileSync(path.join(root, relative), "utf8"), {
    filename: relative,
    jsc: { parser: { syntax: "ecmascript", jsx: true }, transform: { react: { runtime: "automatic" } } },
    module: { type: "commonjs" },
  });
  const mod = { exports: {} };
  new Function("require", "module", "exports", code)(
    (name) => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith("@/app/assets/") && name.endsWith(".webp")) {
        assert.ok(existsSync(path.join(root, "src", name.slice(2))), `Missing image: ${name}`);
        return { src: `/_next/static/media/${path.basename(name)}` };
      }
      return require(name);
    }, mod, mod.exports,
  );
  return mod.exports;
}

function fixture(t) {
  const directory = mkdtempSync(path.join(tmpdir(), "di-cache-test-"));
  t.after(() => {
    assert.ok(path.basename(directory).startsWith("di-cache-test-"));
    assert.equal(path.resolve(path.dirname(directory)), path.resolve(tmpdir()));
    rmSync(directory, { recursive: true, force: true });
  });
  const files = [".next/cache/webpack/pack", ".next/cache/swc/pack", ".next/cache/eslint/data",
    ".next/cache/images/photo", ".next/cache/fetch-cache/post", ".next/server/page.js",
    ".next/static/chunk.js", ".next/BUILD_ID", "node_modules/package/index.js", "public/photo.webp"];
  for (const file of files) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), "keep-or-regenerate");
  }
  mkdirSync(path.join(directory, "scripts"));
  copyFileSync(path.join(root, "scripts/clean-cache.mjs"), path.join(directory, "scripts/clean-cache.mjs"));
  return {
    directory,
    exists: (relative) => existsSync(path.join(directory, relative)),
    run: (...args) => spawnSync(process.execPath, [path.join(directory, "scripts/clean-cache.mjs"), ...args], {
      cwd: tmpdir(), encoding: "utf8",
    }),
  };
}

test("cache preview is read-only; cleanup preserves runtime data and build output", (t) => {
  const f = fixture(t);
  assert.equal(f.run("--dry-run").status, 0);
  assert.ok(f.exists(".next/cache/webpack/pack"));
  assert.equal(f.run().status, 0);
  assert.equal(f.exists(".next/cache/webpack"), false);
  assert.equal(f.exists(".next/cache/swc"), false);
  assert.equal(f.exists(".next/cache/eslint"), false);
  for (const file of [".next/cache/images/photo", ".next/cache/fetch-cache/post", ".next/server/page.js",
    ".next/static/chunk.js", ".next/BUILD_ID", "node_modules/package/index.js", "public/photo.webp"]) {
    assert.ok(f.exists(file), `${file} must survive default cleanup`);
  }
  assert.equal(f.run().status, 0, "repeated cleanup tolerates absent cache directories");
});

test("runtime cleanup needs an explicit flag and preserves the built site", (t) => {
  const f = fixture(t);
  assert.equal(f.run("--runtime", "--dry-run").status, 0);
  assert.ok(f.exists(".next/cache/images/photo"));
  assert.equal(f.run("--runtime").status, 0);
  assert.equal(f.exists(".next/cache/images"), false);
  assert.equal(f.exists(".next/cache/fetch-cache"), false);
  assert.ok(f.exists(".next/server/page.js"));
  assert.ok(f.exists(".next/static/chunk.js"));
  assert.ok(f.exists(".next/BUILD_ID"));
});

test("unknown cleanup options fail before deleting files", (t) => {
  const f = fixture(t);
  assert.notEqual(f.run("--all").status, 0);
  assert.ok(f.exists(".next/cache/webpack/pack"));
});

test("cleanup rejects linked descendants and linked parent directories", (t) => {
  const f = fixture(t);
  const protectedDirectory = path.join(f.directory, "protected");
  mkdirSync(protectedDirectory);
  writeFileSync(path.join(protectedDirectory, "keep"), "protected");
  const link = path.join(f.directory, ".next/cache/webpack/linked");
  try {
    symlinkSync(protectedDirectory, link, "junction");
  } catch (error) {
    if (error.code === "EPERM" || error.code === "EACCES") return t.skip("Directory links are unavailable");
    throw error;
  }
  assert.notEqual(f.run().status, 0);
  assert.ok(f.exists("protected/keep"));
  rmSync(link);
  const cache = path.join(f.directory, ".next/cache");
  rmSync(cache, { recursive: true, force: true });
  symlinkSync(protectedDirectory, cache, "junction");
  assert.notEqual(f.run().status, 0);
  assert.ok(f.exists("protected/keep"));
});

test("Mega Projects preserve slug matches, aliases, fallback order and empty states", () => {
  const images = [
    { title: "Other image", imageUrl: "other.jpg" },
    { slug: megaProjects[1].href.split("/").pop(), title: "Different title", imageUrl: "tata.jpg" },
    { title: "Administrative and Business Centre Dholera", imageUrl: "abcd.jpg" },
  ];
  assert.equal(createImageCandidates(megaProjects[1], 1, images)[0], "tata.jpg");
  assert.equal(createImageCandidates(megaProjects[0], 0, images)[0], "abcd.jpg");
  assert.deepEqual(createImageCandidates({ title: "Unknown" }, 1, images), ["tata.jpg", "abcd.jpg", "other.jpg"]);
  assert.deepEqual(createImageCandidates(megaProjects[0], 0, []), []);
});

test("Mega Projects render with cached, resized images before browser hydration", async () => {
  const requests = [];
  const builder = require("@sanity/image-url")({ projectId: "example", dataset: "production" });
  const { default: Slider } = compile("src/app/about-dholera-sir/MegaProjects.jsx", {
    "next/cache": { unstable_cache: (callback, keys, options) => {
      assert.deepEqual(keys, ["mega-project-images"]);
      assert.deepEqual(options, { revalidate: 300, tags: ["posts"] });
      return callback;
    } },
    "@/sanity/lib/client": { client: { withConfig: (config) => {
      assert.deepEqual(config, { useCdn: false, perspective: "published", maxRetries: 0, timeout: 3000 });
      return { fetch: async (...args) => {
        requests.push(args);
        return Array.from({ length: 5 }, (_, index) => ({
          slug: index === 0 ? megaProjects[0].href.split("/").pop() : `other-${index}`,
          imageUrl: `https://cdn.sanity.io/images/example/production/abc12${index}-1600x900.jpg`,
        }));
      } };
    } } },
    "@/sanity/lib/image": { urlFor: (image) => builder.image(image) },
    "@/lib/mega-projects.mjs": { megaProjects },
    "@/lib/mega-project-images.mjs": await import("../src/lib/mega-project-images.mjs"),
    "./MegaProjectsSliderClient": { default: () => null },
  });
  const result = await Slider();
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0][2], { cache: "force-cache", next: { revalidate: 3600, tags: ["posts"] } });
  assert.equal(result.props.projects.length, megaProjects.length);
  assert.ok(result.props.projects.every((project) => project.imageCandidates.length === 3));
  assert.ok(result.props.projects.every((project) => project.imageCandidates.at(-1) === project.fallbackImageSrc));
  const image = new URL(result.props.projects[0].imageCandidates[0]);
  assert.equal(image.searchParams.get("w"), "900");
  assert.equal(image.searchParams.get("auto"), "format");
});

test("CMS refresh authenticates, invalidates public content, and stays uncached", async (t) => {
  const previous = process.env.REVALIDATE_SECRET;
  t.after(() => {
    if (previous === undefined) delete process.env.REVALIDATE_SECRET;
    else process.env.REVALIDATE_SECRET = previous;
  });
  const tags = [];
  const { POST } = compile("src/app/api/revalidate/route.js", {
    "next/cache": { revalidateTag: (tag) => tags.push(tag) },
    "next/server": { NextResponse: { json: (body, options) => Response.json(body, options) } },
  });
  const request = (secret) => ({ nextUrl: new URL(`https://example.com/api/revalidate?secret=${secret}`) });
  delete process.env.REVALIDATE_SECRET;
  assert.equal((await POST(request(""))).status, 401);
  process.env.REVALIDATE_SECRET = "fixture-secret";
  assert.equal((await POST(request("wrong"))).status, 401);
  assert.deepEqual(tags, []);
  const response = await POST(request("fixture-secret"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(tags, ["posts", "updates"]);
});

test("event feeds share the public content cache without a second CDN cache", async () => {
  const requests = [];
  const { getEventArticles } = compile("src/app/dholera-events/event-articles.js", {
    "@/sanity/lib/client": { client: { withConfig: (config) => {
      assert.deepEqual(config, { useCdn: false, perspective: "published" });
      return { fetch: async (...args) => { requests.push(args); return []; } };
    } } },
  });
  await getEventArticles("fixture-event");
  assert.equal(requests[0][1].slug, "fixture-event");
  assert.deepEqual(requests[0][2], { cache: "force-cache", next: { revalidate: 60, tags: ["posts"] } });
});

test("every sitemap feed is invalidated by the CMS refresh tag", async () => {
  const requests = [];
  const { default: sitemap } = compile("src/app/sitemap.js", {
    "@/sanity/lib/client": { client: { withConfig: () => ({
      fetch: async (...args) => { requests.push(args); return []; },
    }) } },
    "@/lib/article-routes.mjs": await import("../src/lib/article-routes.mjs"),
    "@/lib/public-static-pages.mjs": await import("../src/lib/public-static-pages.mjs"),
  });
  assert.ok((await sitemap()).length > 0);
  assert.equal(requests.length, 3);
  for (const [, , options] of requests) {
    assert.deepEqual(options, { cache: "force-cache", next: { revalidate: 60, tags: ["posts"] } });
  }
});
