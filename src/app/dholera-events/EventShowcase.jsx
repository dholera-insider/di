"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Images,
  MapPin,
  Play,
  X,
} from "lucide-react";
import { eventGallery, pastEvents } from "./event-data";

const controlClass = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E3AE25]/40 bg-[#FDFCFA] text-[#051A3A] transition-colors hover:bg-[#F6C343] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-[#FDFCFA]";

export default function EventShowcase({ heading }) {
  const track = useRef(null);
  const dialog = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);

  const updateControls = useCallback(() => {
    const element = track.current;
    if (!element) return;
    setCanGoBack(element.scrollLeft > 2);
    setCanGoForward(element.scrollLeft + element.clientWidth < element.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(updateControls);
    observer.observe(element);
    updateControls();
    return () => observer.disconnect();
  }, [updateControls]);

  useEffect(() => {
    if (!selectedEvent) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element.open) element.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (element.open) element.close();
    };
  }, [selectedEvent]);

  function scrollEvents(direction) {
    const element = track.current;
    if (!element) return;
    const card = element.querySelector("article");
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({
      left: direction * ((card?.offsetWidth || element.clientWidth) + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function openEvent(event) {
    const photoIndex = eventGallery.findIndex(({ image }) => image.src === event.image.src);
    setActivePhoto(Math.max(0, photoIndex));
    setSelectedEvent(event);
  }

  function changePhoto(direction) {
    setActivePhoto((index) => (index + direction + eventGallery.length) % eventGallery.length);
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-4 sm:mb-7">
        {heading}
        <div className="flex shrink-0 gap-2 lg:hidden" aria-label="Browse past events">
          <button type="button" onClick={() => scrollEvents(-1)} disabled={!canGoBack} aria-label="Previous events" aria-controls="event-cards" className={controlClass}><ArrowLeft aria-hidden="true" className="h-4 w-4" /></button>
          <button type="button" onClick={() => scrollEvents(1)} disabled={!canGoForward} aria-label="Next events" aria-controls="event-cards" className={controlClass}><ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
        </div>
        <span className="hidden text-xs font-medium text-[#6C7484] lg:block">Conversations that bring us together</span>
      </div>

      <div id="event-cards" ref={track} onScroll={updateControls} role="region" aria-label="Past investor meetups" tabIndex={0} className="-m-2 flex snap-x snap-mandatory gap-5 overflow-x-auto p-2 pb-4 [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#051A3A] sm:gap-6 lg:overflow-x-visible [&::-webkit-scrollbar]:hidden">
        {pastEvents.map((event) => (
          <article key={event.id} className="group flex w-full shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-[#051A3A]/15 bg-[#FDFCFA] shadow-[0_5px_18px_rgba(5,26,58,0.025)] transition-[border-color,box-shadow] hover:border-[#E3AE25]/60 hover:shadow-[0_10px_28px_rgba(5,26,58,0.07)] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
            <button type="button" onClick={() => openEvent(event)} aria-haspopup="dialog" aria-label={`View ${event.title}, ${event.date}`} className="flex h-full w-full flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#051A3A]">
              <div className="relative aspect-[1.85] w-full overflow-hidden bg-[#FAF8F3]">
                <Image src={event.image} alt={`Investor discussion at ${event.title}`} fill placeholder="blur" sizes="(min-width: 1280px) 390px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 95vw" className="object-cover object-[center_58%] transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FDFCFA]/90 text-[#051A3A] shadow-sm transition-colors group-hover:bg-[#F6C343]"><ArrowUpRight aria-hidden="true" className="h-4 w-4" /></span>
              </div>
              <div className="flex w-full flex-1 flex-col px-5 pb-4 pt-4">
                <span className="mb-3 inline-flex w-fit items-center gap-2 rounded bg-[#F6C343]/15 px-2 py-1 text-[11px] font-bold leading-5"><CalendarDays aria-hidden="true" className="h-3.5 w-3.5 text-[#051A3A]/70" /><time dateTime={event.dateTime}>{event.date}</time></span>
                <h3 className="text-[17px] font-extrabold leading-[1.4] tracking-[-0.025em] lg:text-lg">{event.title}</h3>
                <p className="mb-4 mt-2.5 flex items-start gap-2 text-xs leading-[1.7] text-[#6C7484]"><MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#051A3A]/65" />{event.location}</p>
                <span className="mt-auto flex items-center justify-between border-t border-[#051A3A]/10 pt-3 text-xs font-bold">Explore the event <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" /></span>
              </div>
            </button>
          </article>
        ))}
      </div>

      <dialog ref={dialog} aria-labelledby="event-detail-title" onClose={() => setSelectedEvent(null)} onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }} onKeyDown={(event) => { if (event.key === "ArrowLeft") { event.preventDefault(); changePhoto(-1); } if (event.key === "ArrowRight") { event.preventDefault(); changePhoto(1); } }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto overscroll-contain rounded-2xl bg-[#FDFCFA] p-0 text-[#051A3A] shadow-2xl backdrop:bg-[#051A3A]/80 backdrop:backdrop-blur-sm">
        {selectedEvent && (
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-[#051A3A]/10 px-5 py-3 sm:px-7">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]"><Images aria-hidden="true" className="h-4 w-4" />Meetup memories</span>
              <button type="button" onClick={() => dialog.current.close()} aria-label="Close event details" className={controlClass}><X aria-hidden="true" className="h-4 w-4" /></button>
            </div>
            <div className="relative aspect-[4/3] bg-[#051A3A] sm:aspect-[16/9]">
              <Image src={eventGallery[activePhoto].image} alt={eventGallery[activePhoto].alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />
              {eventGallery.length > 1 && (
                <>
                  <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
                    <button type="button" onClick={() => changePhoto(-1)} aria-label="Previous photo" className={controlClass}><ArrowLeft aria-hidden="true" className="h-4 w-4" /></button>
                    <button type="button" onClick={() => changePhoto(1)} aria-label="Next photo" className={controlClass}><ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
                  </div>
                  <span role="status" aria-live="polite" aria-atomic="true" className="absolute bottom-3 right-4 rounded-full bg-[#051A3A]/85 px-3 py-1.5 text-xs font-semibold tabular-nums text-white">{activePhoto + 1} / {eventGallery.length}</span>
                </>
              )}
            </div>
            <div className="p-5 sm:p-7">
              <p className="mb-2 text-xs font-bold text-[#6C7484]"><time dateTime={selectedEvent.dateTime}>{selectedEvent.date}</time> · {selectedEvent.city}</p>
              <h2 id="event-detail-title" className="text-xl font-extrabold leading-snug sm:text-2xl">{selectedEvent.title}</h2>
              <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#6C7484]"><MapPin aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />{selectedEvent.location}</p>
              <p className="mt-4 text-sm leading-7 text-[#6C7484]">{selectedEvent.description}</p>
              {selectedEvent.collaboration && <p className="mt-3 text-xs leading-6 text-[#6C7484]">{selectedEvent.collaboration}</p>}
              <p className="mt-4 text-xs leading-6 text-[#6C7484]">Photos from our investor meetup collection.</p>
              {selectedEvent.video && <a href={selectedEvent.video} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#F6C343] px-4 py-2.5 text-xs font-extrabold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051A3A]">Watch event highlights <Play aria-hidden="true" className="h-3.5 w-3.5" /><span className="sr-only"> (opens in a new tab)</span></a>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
