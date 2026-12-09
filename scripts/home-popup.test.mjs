// Run: node --test scripts/home-popup.test.mjs
// All network requests and CAPTCHA are mocked; no real leads are created.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { JSDOM } = require("jsdom");
const { transformSync } = require("next/dist/build/swc");
const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
  url: "https://www.dholerainsider.com/",
});
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent", "MutationObserver"]) {
  globalThis[name] = dom.window[name];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
HTMLElement.prototype.scrollIntoView = () => {};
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
    (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name), mod, mod.exports,
  );
  return mod.exports;
}

const phoneModule = compile("src/app/components/InternationalPhoneInput.jsx", {
  "react-phone-input-2/lib/style.css": {},
});
const Icon = ({ size, ...props }) => React.createElement("svg", { width: size, height: size, ...props });
const EventPopup = compile("src/app/components/EventConsultationPopup.jsx", {
  "lucide-react": { CalendarDays: Icon, Check: Icon, Clock: Icon, Phone: Icon, UserRound: Icon, X: Icon },
  "./InternationalPhoneInput": phoneModule,
  "./EventConsultationPopup.module.css": new Proxy({}, { get: (_, name) => name === "__esModule" ? false : String(name) }),
}).default;

let pathname = "/";
const navigation = { usePathname: () => pathname };
const HomePopupController = compile("src/app/components/HomePopupController.jsx", {
  "next/navigation": navigation,
  "next/dynamic": () => EventPopup,
}).default;
const TimedContactForm = compile("src/app/components/TimedContactForm.jsx", {
  "next/navigation": navigation,
  "next/dynamic": () => ({ onClose }) => React.createElement("div", { role: "dialog", "aria-label": "Scroll form" },
    React.createElement("button", { onClick: onClose, "aria-label": "Close scroll form" }, "Close")),
}).default;

async function mount(t, initialPath = "/", { strict = false } = {}) {
  pathname = initialPath;
  document.head.innerHTML = "";
  document.body.innerHTML = '<button id="previous-focus">Previous focus</button><div id="root"></div>';
  document.body.style.cssText = "";
  document.documentElement.style.cssText = "";
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 3000 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
  Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
  window.localStorage.setItem("popupShown", "true");
  window.sessionStorage.setItem("popupShownThisSession", "true");
  const previousSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = "test-site-key";
  window.dataLayer = [];
  const requests = [];
  const verifications = [];
  window.grecaptcha = {
    render: (_, options) => { verifications.push(options); return 0; },
    reset: () => {},
  };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "/api/country") return Response.json({ country: "in" });
    assert.equal(url, "/api/lead");
    requests.push(JSON.parse(options.body));
    return Response.json({ success: true });
  });
  t.mock.method(window, "scrollTo", () => {});
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  const schedule = (callback, delay = 0) => {
    const id = ++nextId;
    timers.set(id, { callback, time: now + delay });
    return id;
  };
  t.mock.method(window, "setTimeout", schedule);
  t.mock.method(window, "clearTimeout", (id) => timers.delete(id));
  window.requestAnimationFrame = (callback) => schedule(callback, 16);
  window.cancelAnimationFrame = (id) => timers.delete(id);
  const root = createRoot(document.getElementById("root"));
  const render = () => {
    const app = React.createElement(React.Fragment, null,
      React.createElement(HomePopupController), React.createElement(TimedContactForm));
    root.render(strict ? React.createElement(React.StrictMode, null, app) : app);
  };
  t.after(async () => {
    await act(() => root.unmount());
    delete window.grecaptcha;
    if (previousSiteKey === undefined) delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    else process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = previousSiteKey;
  });
  await act(render);
  const advance = async (milliseconds) => act(async () => {
    now += milliseconds;
    for (const [id, timer] of [...timers]) {
      if (timer.time <= now && timers.delete(id)) timer.callback();
    }
  });
  return {
    advance, requests, verifications,
    navigate: async (path) => { pathname = path; await act(render); },
    scroll: async () => {
      await act(() => { window.scrollY = 1000; window.dispatchEvent(new Event("scroll")); });
      await advance(16);
    },
    close: async () => act(() => document.querySelector('[aria-label="Close consultation form"]').click()),
  };
}

const eventDialog = () => document.querySelector('[aria-labelledby="event-consultation-title"]');
const scrollDialog = () => document.querySelector('[aria-label="Scroll form"]');

test("home waits two seconds even when scrolling and ignores previous visit storage", async (t) => {
  const page = await mount(t);
  await page.scroll();
  assert.equal(eventDialog(), null);
  assert.equal(scrollDialog(), null);
  await page.advance(1983);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
  assert.equal(scrollDialog(), null);
  assert.equal(eventDialog().querySelector("img, picture"), null);
  const eventPanel = eventDialog().querySelector('[aria-labelledby="event-consultation-heading"]');
  assert.match(eventPanel.textContent, /Dholera Investors Day/);
  assert.equal(eventPanel.querySelector('time[datetime="2026-12-12"]').textContent, "12th Dec 2026");
  assert.match(eventPanel.textContent, /Sector 48, Gurgaon/);
  assert.match(eventPanel.textContent, /10:00 AM – 7:00 PM IST/);
});

test("every page shows the event after two seconds and every return starts a fresh visit", async (t) => {
  const page = await mount(t, "/about-us");
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
  await page.close();
  await page.navigate("/");
  await page.advance(2000);
  assert.ok(eventDialog());
  await page.close();
  await page.advance(5000);
  assert.equal(eventDialog(), null);
  await page.navigate("/gallery");
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
  await page.navigate("/");
  assert.equal(eventDialog(), null);
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
});

test("leaving before the delay cancels the timer, including in Strict Mode", async (t) => {
  const page = await mount(t, "/", { strict: true });
  await page.advance(1000);
  await page.navigate("/contact");
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
  await page.navigate("/");
  assert.equal(eventDialog(), null);
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.equal(document.querySelectorAll('[role="dialog"]').length, 1);
});

test("the existing scroll form works after dismissing the event and on other pages", async (t) => {
  const page = await mount(t);
  await page.advance(2000);
  await page.scroll();
  assert.ok(eventDialog());
  assert.equal(scrollDialog(), null);
  await page.close();
  await page.scroll();
  assert.ok(scrollDialog());
  assert.equal(document.body.style.position, "fixed");
  await act(() => document.querySelector('[aria-label="Close scroll form"]').click());
  assert.equal(document.body.style.position, "");
  await page.navigate("/about-us");
  await page.scroll();
  assert.equal(scrollDialog(), null);
  assert.equal(eventDialog(), null);
  await page.advance(1984);
  assert.ok(eventDialog());
  await page.close();
  await page.scroll();
  assert.ok(scrollDialog());
});

test("a manually opened dialog finishes before the event appears", async (t) => {
  const page = await mount(t);
  const existing = document.createElement("div");
  existing.setAttribute("role", "dialog");
  await act(async () => { document.body.appendChild(existing); });
  await page.advance(2000);
  assert.equal(eventDialog(), null);
  await act(async () => { existing.remove(); });
  assert.ok(eventDialog());
});

test("navigation cancels an event waiting for another dialog", async (t) => {
  const page = await mount(t);
  const existing = document.createElement("div");
  existing.setAttribute("role", "dialog");
  await act(async () => { document.body.appendChild(existing); });
  await page.advance(2000);
  await page.navigate("/gallery");
  await act(async () => { existing.remove(); });
  assert.equal(eventDialog(), null);
  await page.advance(1999);
  assert.equal(eventDialog(), null);
  await page.advance(1);
  assert.ok(eventDialog());
});

test("listing, article, investor, contact, event, and policy pages all get a fresh popup", async (t) => {
  const page = await mount(t);
  for (const path of [
    "/dholera-sir-blogs", "/dholera-sir-blogs/test-article",
    "/about-dholera-sir/test-update", "/investor/dubai", "/contact",
    "/dholera-events", "/policies/privacy-policies",
  ]) {
    await page.navigate(path);
    assert.equal(eventDialog(), null, path);
    await page.advance(1999);
    assert.equal(eventDialog(), null, path);
    await page.advance(1);
    assert.equal(document.querySelectorAll('[role="dialog"]').length, 1, path);
    assert.ok(eventDialog(), path);
  }
});

test("the event preserves page scrolling, focus, and Escape dismissal", async (t) => {
  const page = await mount(t);
  const previousFocus = document.getElementById("previous-focus");
  previousFocus.focus();
  window.scrollY = 450;
  await page.advance(2000);
  assert.equal(document.body.style.overflow, "");
  assert.equal(document.body.style.position, "");
  assert.equal(document.documentElement.style.overflow, "");
  assert.equal(window.scrollY, 450);
  assert.equal(document.activeElement, eventDialog());
  await act(() => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
  assert.equal(eventDialog(), null);
  assert.equal(document.activeElement, previousFocus);
});

test("the real event form verifies and sends one lead, then displays success", async (t) => {
  const page = await mount(t);
  await page.advance(2000);
  for (const [name, value] of [["fullName", "  Test Investor  "], ["phone", "+91 98765 43210"]]) {
    const input = document.querySelector(`input[name="${name}"]`);
    await act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  await act(async () => { document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  assert.equal(page.requests.length, 0);
  assert.equal(page.verifications.length, 1);
  await act(() => page.verifications[0].callback("test-captcha-token"));
  assert.deepEqual(page.requests, [{ fullName: "Test Investor", phone: "+919876543210", recaptchaToken: "test-captcha-token" }]);
  assert.match(eventDialog().textContent, /Thank you!/);
  assert.deepEqual(window.dataLayer, [{ event: "lead_form", form_name: "investor_meetup_consultation" }]);
});
