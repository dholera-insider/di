"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const EventConsultationPopup = dynamic(() => import("./EventConsultationPopup"), {
  ssr: false,
  loading: () => null,
});

function PageVisitPopup() {
  const [status, setStatus] = useState("waiting");
  const closePopup = useCallback(() => setStatus("closed"), []);

  useEffect(() => {
    let observer;

    const showPopup = () => {
      // Let a form the visitor opened themselves finish before showing this one.
      if (document.querySelector('[role="dialog"], [aria-modal="true"]')) {
        if (!observer) {
          observer = new MutationObserver(showPopup);
          observer.observe(document.body, { childList: true, subtree: true });
        }
        return;
      }

      observer?.disconnect();
      setStatus("open");
    };

    const timer = window.setTimeout(showPopup, 2000);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      {/* Reserve the first two seconds so the scroll form cannot overlap. */}
      {status !== "closed" && <span hidden data-event-popup-pending="true" />}
      {status === "open" && <EventConsultationPopup onClose={closePopup} />}
    </>
  );
}

export default function HomePopupController() {
  const pathname = usePathname();

  // Each page visit starts a fresh delay and cancels the previous page's popup.
  return pathname ? <PageVisitPopup key={pathname} /> : null;
}
