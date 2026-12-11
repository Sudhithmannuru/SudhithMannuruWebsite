"use client";

import { travel } from "@/data/content";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function TravelGallery() {
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const photo = index === null ? null : travel[index];

  useEffect(() => {
    if (index === null) {
      wasOpen.current = false;
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!wasOpen.current) {
      closeRef.current?.focus();
      wasOpen.current = true;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIndex(null);
      if (event.key === "ArrowRight") {
        setIndex((current) => (current === null ? current : (current + 1) % travel.length));
      }
      if (event.key === "ArrowLeft") {
        setIndex((current) => (current === null ? current : (current - 1 + travel.length) % travel.length));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [index]);

  function step(delta: number) {
    setIndex((current) => {
      if (current === null) return current;
      return (current + delta + travel.length) % travel.length;
    });
  }

  return (
    <section id="travel" className="border-t border-white/10" aria-labelledby="travel-title">
      <div className="frame py-16">
        <h2 id="travel-title" className="text-3xl font-semibold text-white">
          Travel
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-[var(--muted)]">
          New York, the Keys, Miami, San Juan, the Bay Area, and Banff.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {travel.map((stop, stopIndex) => (
            <button
              key={stop.id}
              type="button"
              onClick={() => setIndex(stopIndex)}
              aria-label={`Open the ${stop.place} photo. ${stop.caption}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl text-left"
            >
              <Image
                src={stop.image}
                alt=""
                fill
                className="object-cover transition duration-500 group-hover:scale-[1.03]"
                sizes="(min-width: 768px) 24rem, 50vw"
              />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent px-3 pt-12 pb-3">
                <span className="block text-sm font-semibold text-white sm:text-base">{stop.place}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {photo && index !== null ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#0b1220]/94"
          role="dialog"
          aria-modal="true"
          aria-labelledby="travel-dialog-title"
          onClick={() => setIndex(null)}
        >
          <div className="flex justify-end p-4" onClick={(event) => event.stopPropagation()}>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setIndex(null)}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#1a1408]"
            >
              Close
            </button>
          </div>
          <div className="relative mx-auto min-h-0 w-full max-w-3xl flex-1" onClick={(event) => event.stopPropagation()}>
            <Image key={photo.id} src={photo.image} alt={photo.alt} fill className="object-contain" sizes="(min-width: 768px) 48rem, 100vw" />
          </div>
          <div
            className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 px-4 py-4 sm:px-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div>
              <p className="text-sm font-semibold text-[var(--accent)]">{photo.region}</p>
              <h3 id="travel-dialog-title" className="mt-1 text-2xl font-semibold text-white">
                {photo.place}
              </h3>
              <p className="mt-1 max-w-xl text-[var(--muted)]">{photo.caption}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => step(-1)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white">
                Previous
              </button>
              <button type="button" onClick={() => step(1)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white">
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
