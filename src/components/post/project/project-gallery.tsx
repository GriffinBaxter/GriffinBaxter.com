"use client";

import { getPagination } from "@kaliber/pagination";
import { useEffect, useState } from "react";
import Image from "next/image";

interface Props {
  images: string[];
}

export default function ProjectGallery({ images }: Props) {
  const numberOfSlides = images.length;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [pagination, setPagination] = useState<(number | null)[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPagination(
      getPagination({
        padding: 1,
        current: currentSlide + 1,
        max: numberOfSlides,
      }).map((slide) => (slide ? slide - 1 : null)),
    );
  }, [currentSlide, numberOfSlides]);

  const paginationButtonClasses =
    "-ml-px inline-flex h-8 w-8 items-center justify-center border border-base-content/20 bg-base-200 text-xs font-semibold text-base-content transition-colors first:ml-0 hover:bg-base-300 sm:h-10 sm:w-12 sm:text-sm";

  return (
    <>
      <div className="flex w-full snap-x snap-mandatory overflow-x-hidden pt-6">
        {images.map((imageId, slideNumber) => {
          return (
            <div
              id={`slide${slideNumber.toString()}`}
              key={imageId}
              className="relative flex aspect-video w-full shrink-0 snap-start"
            >
              <Image
                className="mx-auto max-h-168.75"
                src={
                  process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID
                    ? `https://${process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID}.ufs.sh/f/${imageId}`
                    : ""
                }
                alt={`Gallery Image (Slide ${(slideNumber + 1).toString()})`}
                fill={true}
                style={{ objectFit: "contain" }}
              />
            </div>
          );
        })}
      </div>
      {numberOfSlides > 1 && (
        <div className="flex w-full flex-wrap justify-center pt-4">
          <button
            aria-label="Previous slide"
            className={`${paginationButtonClasses} rounded-l-field`}
            onClick={() => {
              const newSlide =
                currentSlide > 0 ? currentSlide - 1 : numberOfSlides - 1;
              document
                .getElementById(`slide${newSlide.toString()}`)
                ?.scrollIntoView({ behavior: "instant" });
              setCurrentSlide(newSlide);
            }}
          >
            ❮
          </button>
          {pagination.map((slideNumber, index) => {
            if (slideNumber === null) {
              return (
                <button
                  key={index}
                  disabled
                  className={`${paginationButtonClasses} border-transparent bg-base-content/10 text-base-content/20`}
                >
                  ...
                </button>
              );
            } else {
              return (
                <button
                  key={index}
                  aria-label={`Go to slide ${(slideNumber + 1).toString()}`}
                  aria-current={slideNumber === currentSlide}
                  className={`${paginationButtonClasses} ${
                    slideNumber === currentSlide ? "bg-base-300" : ""
                  }`}
                  onClick={() => {
                    document
                      .getElementById(`slide${slideNumber.toString()}`)
                      ?.scrollIntoView({ behavior: "instant" });
                    setCurrentSlide(slideNumber);
                  }}
                >
                  {(slideNumber + 1).toString()}
                </button>
              );
            }
          })}
          <button
            aria-label="Next slide"
            className={`${paginationButtonClasses} rounded-r-field`}
            onClick={() => {
              const newSlide =
                currentSlide < numberOfSlides - 1 ? currentSlide + 1 : 0;
              document
                .getElementById(`slide${newSlide.toString()}`)
                ?.scrollIntoView({ behavior: "instant" });
              setCurrentSlide(newSlide);
            }}
          >
            ❯
          </button>
        </div>
      )}
    </>
  );
}
