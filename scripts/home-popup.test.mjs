// Run: node --test scripts/home-popup.test.mjs
// Uses a simulated browser and clock; no live forms or CRM requests.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { JSDOM } = require("jsdom");
const { transformSync } = require("next/dist/build/swc");
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://www.dholerainsider.com/", pretendToBeVisual: true,
});
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent"]) {
  globalThis[name] = dom.window[name];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = require("react");
const { act } = React;
const { createRoot } = require("react-dom/client");

function compile(filename, mocks = {}) {
  const { code } = transformSync(readFileSync(new URL("../" + filename, import.meta.url), "utf8"), {
    filename,
    jsc: { parser: { syntax: "ecmascript", jsx: true }, target: "es2022", transform: { react: { runtime: "automatic" } } },
    module: { type: "commonjs" },
  });
  const mod = { exports: {} };
  new Function("require", "module", "exports", code)(
    name => Object.hasOwn(mocks, name) ? mocks[name] : require(name), mod, mod.exports,
  );
  return mod.exports;
}

let pathname = "/";
const { upcomingEvent } = compile("src/app/dholera-events/upcoming-event.js");
function Dialog({ onClose, title = "Talk to an Expert", eventDetails }) {
  return React.createElement("div", { role: "dialog", "aria-modal": true },
    React.createElement("h2", null, title),
    eventDetails && React.createElement("p", null, `${eventDetails.date} | ${eventDetails.location}`),
    React.createElement("button", { onClick: onClose }, "Close"));
}
const TimedContactForm = compile("src/app/components/TimedContactForm.jsx", {
  "next/navigation": { usePathname: () => pathname },
  "next/dynamic": () => Dialog,
  "../dholera-events/upcoming-event": { upcomingEvent },
}).default;

async function mount(t, { path = "/", strict = false, scrollY = 0 } = {}) {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 100000 });
  pathname = path;
  dom.reconfigure({ url: `https://www.dholerainsider.com${path}` });
  document.body.innerHTML = '<div id="root"></div>';
  document.body.style.cssText = "overflow: auto; padding-right: 8px;";
  document.documentElement.style.overflow = "auto";
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 1264 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
  window.scrollY = scrollY;
  window.scrollX = 0;
  document.documentElement.scrollTop = scrollY;
  t.mock.method(window, "scrollTo", ({ top, left }) => {
    window.scrollY = top;
    window.scrollX = left;
    document.documentElement.scrollTop = top;
  });
  t.mock.method(window, "requestAnimationFrame", callback => setTimeout(callback, 16));
  t.mock.method(window, "cancelAnimationFrame", id => clearTimeout(id));
  const root = createRoot(document.getElementById("root"));
  const render = () => root.render(strict
    ? React.createElement(React.StrictMode, null, React.createElement(TimedContactForm))
    : React.createElement(TimedContactForm));
  await act(render);
  t.after(async () => {
    await act(() => root.unmount());
    t.mock.timers.reset();
  });
  return {
    title: () => document.querySelector('[role="dialog"] h2')?.textContent,
    tick: async ms => act(() => t.mock.timers.tick(ms)),
    close: async () => act(() => document.querySelector('[role="dialog"] button').click()),
    scroll: async top => act(() => {
      window.scrollY = top;
      document.documentElement.scrollTop = top;
      window.dispatchEvent(new Event("scroll"));
      t.mock.timers.tick(16);
    }),
    navigate: async nextPath => act(() => {
      pathname = nextPath;
      dom.reconfigure({ url: `https://www.dholerainsider.com${nextPath}` });
      render();
    }),
  };
}

test("the homepage event opens at five seconds with the confirmed details, including Strict Mode", async t => {
  const popup = await mount(t, { strict: true });
  await popup.tick(4999);
  assert.equal(popup.title(), undefined);
  await popup.tick(1);
  assert.equal(popup.title(), "India's biggest Investor event");
  assert.match(document.body.textContent, /9 January 2027 \| Sector 63, Noida/);
  assert.equal(document.querySelectorAll('[role="dialog"]').length, 1);
  await popup.tick(20000);
  assert.equal(popup.title(), "India's biggest Investor event");
});

test("fast scrolling cannot open the expert popup before the event", async t => {
  const popup = await mount(t);
  await popup.scroll(2000);
  assert.equal(popup.title(), undefined);
  await popup.tick(5000);
  assert.equal(popup.title(), "India's biggest Investor event");
  await popup.scroll(3000);
  assert.equal(popup.title(), "India's biggest Investor event");
});

test("after event dismissal, both eight seconds and more scrolling are required", async t => {
  const popup = await mount(t, { scrollY: 1400 });
  await popup.tick(5000);
  // Mobile body locking can reset window.scrollY while the dialog is open.
  window.scrollY = 0;
  await popup.close();
  assert.equal(window.scrollY, 1400, "the page returns to the event's original scroll position");
  await popup.tick(8000);
  assert.equal(popup.title(), undefined, "the cooldown alone must not open another popup");
  await popup.scroll(1559);
  assert.equal(popup.title(), undefined, "a small restored or incidental scroll must not trigger it");
  await popup.scroll(1560);
  assert.equal(popup.title(), "Talk to an Expert");
  await popup.close();
  await popup.scroll(4000);
  await popup.tick(20000);
  assert.equal(popup.title(), undefined, "both automatic popups are shown once per homepage visit");
});

test("scrolling during the cooldown opens the expert popup only when eight seconds have elapsed", async t => {
  const popup = await mount(t);
  await popup.tick(5000);
  await popup.close();
  await popup.scroll(1400);
  await popup.tick(7983);
  assert.equal(popup.title(), undefined);
  await popup.tick(1);
  assert.equal(popup.title(), "Talk to an Expert");
});

test("the expert popup still requires the regular 30 percent scroll depth", async t => {
  const popup = await mount(t);
  await popup.tick(5000);
  await popup.close();
  await popup.tick(8000);
  await popup.scroll(1199);
  assert.equal(popup.title(), undefined);
  await popup.scroll(1200);
  assert.equal(popup.title(), "Talk to an Expert");
});

test("the event waits for another dialog to close instead of covering it", async t => {
  const popup = await mount(t);
  const other = document.createElement("div");
  other.setAttribute("role", "dialog");
  document.body.appendChild(other);
  await popup.tick(5000);
  assert.equal(popup.title(), undefined);
  assert.equal(document.querySelectorAll('[role="dialog"]').length, 1);
  other.remove();
  await popup.tick(1000);
  assert.equal(popup.title(), "India's biggest Investor event");
});

test("the later expert popup also waits while another dialog is open", async t => {
  const popup = await mount(t);
  await popup.tick(5000);
  await popup.close();
  const other = document.createElement("div");
  other.setAttribute("aria-modal", "true");
  document.body.appendChild(other);
  assert.equal(document.querySelector('[aria-modal="true"]'), other);
  await popup.scroll(1400);
  await popup.tick(8000);
  assert.equal(popup.title(), undefined);
  other.remove();
  await popup.scroll(1500);
  assert.equal(popup.title(), "Talk to an Expert");
});

test("other eligible pages retain the existing scroll popup without an event timer", async t => {
  const popup = await mount(t, { path: "/about-us" });
  await popup.tick(15000);
  assert.equal(popup.title(), undefined);
  await popup.scroll(1200);
  assert.equal(popup.title(), "Talk to an Expert");
  await popup.close();
  await popup.scroll(3000);
  assert.equal(popup.title(), undefined);
});

test("ineligible pages do not show either automatic popup", async t => {
  const popup = await mount(t, { path: "/contact" });
  await popup.tick(20000);
  await popup.scroll(3000);
  assert.equal(popup.title(), undefined);
});

test("navigation cancels the homepage timer and resets it for a new homepage visit", async t => {
  const popup = await mount(t);
  await popup.tick(2000);
  await popup.navigate("/contact");
  await popup.tick(10000);
  assert.equal(popup.title(), undefined);
  await popup.navigate("/");
  await popup.tick(4999);
  assert.equal(popup.title(), undefined);
  await popup.tick(1);
  assert.equal(popup.title(), "India's biggest Investor event");
});

test("closing the event restores body styles and keeps the visitor's scroll position", async t => {
  const popup = await mount(t, { scrollY: 900 });
  await popup.tick(5000);
  assert.equal(document.body.style.position, "fixed");
  assert.equal(document.body.style.top, "-900px");
  assert.equal(document.body.style.paddingRight, "24px");
  assert.equal(document.documentElement.style.overflow, "hidden");
  await popup.close();
  assert.equal(document.body.style.position, "");
  assert.equal(document.body.style.overflow, "auto");
  assert.equal(document.body.style.paddingRight, "8px");
  assert.equal(document.documentElement.style.overflow, "auto");
  assert.equal(window.scrollY, 900);
});
