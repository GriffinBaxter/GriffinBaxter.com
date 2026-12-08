"use client";

import { getPagination } from "./pagination";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { uploadThingUrl, isLocalPreview } from "../../../images";

interface Props {
  images: string[];
  title: string;
}

const paginationButtonClasses =
  "relative inline-flex h-9 min-w-8 items-center justify-center px-1 text-xs font-semibold tabular-nums transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:h-10 sm:min-w-11 sm:px-2 sm:text-sm";
const paginationIdleClasses =
  "text-base-content/80 hover:bg-base-200 hover:text-base-content focus-visible:outline-primary";
const paginationActiveClasses =
  "bg-primary text-primary-content focus-visible:outline-primary-content";

export default function ProjectGallery({ images, title }: Props) {
  const numberOfSlides = images.length;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paginationPageCount, setPaginationPageCount] = useState(5);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTargetRef = useRef<number | null>(null);
  const scrollTimeoutRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const pagination = useMemo(
    () =>
      getPagination({
        current: currentSlide + 1,
        total: numberOfSlides,
        maxPages: paginationPageCount,
      }),
    [currentSlide, numberOfSlides, paginationPageCount],
  );

  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const updatePageCount = () => {
      setPaginationPageCount(media.matches ? 7 : 5);
    };

    updatePageCount();
    media.addEventListener("change", updatePageCount);
    return () => {
      media.removeEventListener("change", updatePageCount);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current !== null) {
        window.clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const nextIndex = Math.min(Math.max(index, 0), numberOfSlides - 1);
    const targetLeft = nextIndex * track.clientWidth;

    setCurrentSlide(nextIndex);

    if (Math.abs(track.scrollLeft - targetLeft) <= 2) return;

    scrollTargetRef.current = nextIndex;
    if (scrollTimeoutRef.current !== null) {
      window.clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = window.setTimeout(() => {
      scrollTargetRef.current = null;
      scrollTimeoutRef.current = null;
    }, 550);

    track.scrollTo({
      left: targetLeft,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Project gallery"
      aria-roledescription="carousel"
      className="pt-6"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goToSlide(currentSlide === 0 ? numberOfSlides - 1 : currentSlide - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goToSlide(currentSlide === numberOfSlides - 1 ? 0 : currentSlide + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          goToSlide(0);
        } else if (event.key === "End") {
          event.preventDefault();
          goToSlide(numberOfSlides - 1);
        }
      }}
      tabIndex={0}
    >
      <div
        ref={trackRef}
        className="flex w-full snap-x snap-mandatory overflow-x-hidden"
        onScroll={(event) => {
          const track = event.currentTarget;
          if (track.clientWidth === 0) return;

          if (scrollTargetRef.current !== null) {
            const targetLeft = scrollTargetRef.current * track.clientWidth;
            if (Math.abs(track.scrollLeft - targetLeft) <= 2) {
              scrollTargetRef.current = null;
            }
            return;
          }

          const index = Math.round(track.scrollLeft / track.clientWidth);
          setCurrentSlide(Math.min(Math.max(index, 0), numberOfSlides - 1));
        }}
      >
        {images.map((imageId, slideNumber) => (
          <div
            key={imageId}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${(slideNumber + 1).toString()} of ${numberOfSlides.toString()}`}
            className="relative flex aspect-video w-full shrink-0 snap-start"
          >
            <Image
              className="mx-auto max-h-168.75"
              src={uploadThingUrl(imageId)}
              alt={`${title} gallery image ${(slideNumber + 1).toString()}`}
              fill
              sizes="(min-width: 1200px) 1152px, 90vw"
              style={{ objectFit: "contain" }}
              unoptimized={isLocalPreview}
            />
          </div>
        ))}
      </div>

      <p aria-live="polite" aria-atomic="true" className="sr-only">
        Slide {(currentSlide + 1).toString()} of {numberOfSlides.toString()}
      </p>

      {numberOfSlides > 1 && (
        <div className="flex justify-center pt-4">
          <div
            role="group"
            aria-label="Gallery pagination"
            className="flex items-stretch divide-x divide-base-content/15 overflow-hidden rounded-field bg-base-100 ring-1 ring-base-content/15 ring-inset"
          >
            <button
              type="button"
              aria-label="Previous slide"
              className={`${paginationButtonClasses} ${paginationIdleClasses}`}
              onClick={() => {
                goToSlide(
                  currentSlide > 0 ? currentSlide - 1 : numberOfSlides - 1,
                );
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m15 18-6-6 6-6"
                />
              </svg>
            </button>

            {pagination.map((slideNumber, index) => {
              if (slideNumber === null) {
                return (
                  <span
                    key={`ellipsis-${index.toString()}`}
                    aria-hidden="true"
                    className={`${paginationButtonClasses} cursor-default text-base-content/40`}
                  >
                    …
                  </span>
                );
              }

              const isCurrent = slideNumber === currentSlide + 1;

              return (
                <button
                  key={slideNumber}
                  type="button"
                  aria-label={`Go to image ${slideNumber.toString()} of ${numberOfSlides.toString()}`}
                  aria-current={isCurrent}
                  className={`${paginationButtonClasses} ${
                    isCurrent ? paginationActiveClasses : paginationIdleClasses
                  }`}
                  onClick={() => {
                    goToSlide(slideNumber - 1);
                  }}
                >
                  {slideNumber.toString()}
                </button>
              );
            })}

            <button
              type="button"
              aria-label="Next slide"
              className={`${paginationButtonClasses} ${paginationIdleClasses}`}
              onClick={() => {
                goToSlide(
                  currentSlide < numberOfSlides - 1 ? currentSlide + 1 : 0,
                );
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m9 18 6-6-6-6"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
