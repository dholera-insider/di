"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { upcomingEvent } from "../dholera-events/upcoming-event";

const ContactForm = dynamic(() => import("./Contactform"), {
  ssr: false,
});

const eligiblePages = new Set([
  "/",
  "/dholera-sir-updates",
  "/gallery",
  "/about-us",
  "/about-dholera-sir",
  "/dholera-sir-blogs",
  "/investor/bahrain",
  "/investor/dubai",
  "/investor/oman",
  "/investor/kuwait",
  "/investor/singapore",
  "/investor/qatar",
  "/investor/hong-kong",
  "/investor/saudi-arabia",
]);

function hasOpenDialog() {
  return document.querySelector('[role="dialog"]') ||
    document.querySelector('[aria-modal="true"]');
}

function PagePopup({ isHomePage }) {
  const [activePopup, setActivePopup] = useState(null);
  const [eventCompleted, setEventCompleted] = useState(!isHomePage);
  const hasScrollTriggered = useRef(false);
  const lockedScrollY = useRef(0);
  const eventClosedAt = useRef(0);
  const eventClosedScrollY = useRef(0);
  const isOpen = activePopup !== null;

  const handleClose = () => {
    if (activePopup === "event") {
      eventClosedAt.current = Date.now();
      eventClosedScrollY.current = lockedScrollY.current;
      setEventCompleted(true);
    }
    setActivePopup(null);
  };

  useEffect(() => {
    if (!isHomePage) return;

    let timer;
    const showEvent = () => {
      // Wait for a visitor's current dialog or mobile menu to close.
      if (document.hidden || hasOpenDialog()) {
        timer = window.setTimeout(showEvent, 1000);
        return;
      }
      setActivePopup("event");
    };

    timer = window.setTimeout(showEvent, 5000);
    return () => window.clearTimeout(timer);
  }, [isHomePage]);

  useEffect(() => {
    if (!isOpen) return;

    const { body, documentElement } = document;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    lockedScrollY.current = scrollY;
    const popupPath = window.location.pathname;
    const previousRootOverflow = documentElement.style.overflow;
    const previousBodyStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    const paddingRight = parseFloat(window.getComputedStyle(body).paddingRight) || 0;

    // Fix the body as well as hiding overflow to prevent mobile touch scrolling.
    documentElement.style.overflow = "hidden";
    Object.assign(body.style, {
      overflow: "hidden",
      position: "fixed",
      top: `-${scrollY}px`,
      left: `-${scrollX}px`,
      width: "100%",
    });
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${paddingRight + scrollbarWidth}px`;
    }

    return () => {
      documentElement.style.overflow = previousRootOverflow;
      Object.assign(body.style, previousBodyStyles);

      // Let navigation manage the destination page's scroll position.
      if (window.location.pathname === popupPath) {
        window.scrollTo({ top: scrollY, left: scrollX, behavior: "instant" });
      }
    };
  }, [isOpen]);

  // On home, the event comes first. Then wait eight seconds and another
  // 160px of downward scrolling before allowing the regular 30% prompt.
  useEffect(() => {
    if (!eventCompleted) return;

    let frameId = null;

    const checkScroll = () => {
      frameId = null;

      if (hasScrollTriggered.current) {
        return;
      }

      const documentElement = document.documentElement;
      const scrollTop = window.scrollY || documentElement.scrollTop || 0;
      const scrollableHeight =
        documentElement.scrollHeight - window.innerHeight;

      if (scrollableHeight <= 0) {
        return;
      }

      const scrollPercentage = scrollTop / scrollableHeight;

      if (scrollPercentage < 0.3) {
        return;
      }

      if (isHomePage && (
        Date.now() - eventClosedAt.current < 8000 ||
        scrollTop < eventClosedScrollY.current + 160
      )) {
        return;
      }

      // Avoid opening over any existing modal.
      if (hasOpenDialog()) {
        return;
      }

      hasScrollTriggered.current = true;
      setActivePopup("expert");

      // No further scroll checks are needed on this page.
      window.removeEventListener("scroll", handleScroll);
    };

    const handleScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(checkScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    // A visitor may scroll further before the cooldown finishes.
    const cooldownTimer = isHomePage
      ? window.setTimeout(checkScroll, 8000)
      : null;

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.clearTimeout(cooldownTimer);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [isHomePage, eventCompleted]);

  return isOpen ? (
    <ContactForm
      key={activePopup}
      onClose={handleClose}
      {...(activePopup === "event" ? {
        title: upcomingEvent.popupHeading,
        eventDetails: upcomingEvent,
      } : {})}
    />
  ) : null;
}

export default function TimedContactForm() {
  const pathname = usePathname();
  const path = pathname?.replace(/\/+$/, "") || "/";

  const isEligible =
    Boolean(pathname) &&
    (eligiblePages.has(path) || path.startsWith("/investor/"));

  // Reset the popup and scroll trigger when the pathname changes.
  return isEligible ? <PagePopup key={path} isHomePage={path === "/"} /> : null;
}
