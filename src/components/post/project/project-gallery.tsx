"use client";

import { getPagination } from "@kaliber/pagination";
import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";

interface Props {
  images: string[];
  title: string;
}

export default function ProjectGallery({ images, title }: Props) {
  const numberOfSlides = images.length;
  const [currentSlide, setCurrentSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const pagination = useMemo(
    () =>
      getPagination({
        padding: 1,
        current: currentSlide + 1,
        max: numberOfSlides,
      }).map((slide) => (slide ? slide - 1 : null)),
    [currentSlide, numberOfSlides],
  );

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const nextIndex = Math.min(Math.max(index, 0), numberOfSlides - 1);
    track.scrollTo({
      left: nextIndex * track.clientWidth,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
    setCurrentSlide(nextIndex);
  };

  const paginationButtonClasses =
    "inline-flex h-9 min-w-9 items-center justify-center border border-base-content/20 bg-base-200 px-2 text-xs font-semibold text-base-content transition-colors first:rounded-l-field last:rounded-r-field hover:bg-base-300 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed sm:h-10 sm:min-w-12 sm:text-sm";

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
              src={
                process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID
                  ? `https://${process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID}.ufs.sh/f/${imageId}`
                  : ""
              }
              alt={`${title} gallery image ${(slideNumber + 1).toString()}`}
              fill
              sizes="(min-width: 1200px) 1152px, 90vw"
              style={{ objectFit: "contain" }}
            />
          </div>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        Slide {(currentSlide + 1).toString()} of {numberOfSlides.toString()}
      </p>

      {numberOfSlides > 1 && (
        <div className="flex w-full flex-wrap justify-center pt-4">
          <button
            aria-label="Previous slide"
            className={paginationButtonClasses}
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
                <button
                  key={`ellipsis-${index.toString()}`}
                  disabled
                  className={`${paginationButtonClasses} border-transparent bg-base-content/10 text-base-content/20`}
                  aria-hidden="true"
                >
                  …
                </button>
              );
            }

            return (
              <button
                key={slideNumber}
                aria-label={`Go to slide ${(slideNumber + 1).toString()}`}
                aria-current={slideNumber === currentSlide}
                className={`${paginationButtonClasses} ${
                  slideNumber === currentSlide ? "bg-base-300" : ""
                }`}
                onClick={() => {
                  goToSlide(slideNumber);
                }}
              >
                {(slideNumber + 1).toString()}
              </button>
            );
          })}
          <button
            aria-label="Next slide"
            className={paginationButtonClasses}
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
      )}
    </section>
  );
}
