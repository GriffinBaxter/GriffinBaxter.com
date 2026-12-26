"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SiteImage } from "./image";
import { useDialogFocus } from "./use-dialog-focus";
import "./gallery.css";

interface Props {
  images: string[];
  title: string;
}

type Direction = "next" | "prev";

interface GalleryState {
  current: number;
  previous: number | null;
  direction: Direction;
  seq: number;
}

const SWIPE_MS = 280;
const MAIN_SIZES = "(min-width: 1180px) 1100px, 94vw";
const THUMB_SIZES = "(min-width: 1180px) 128px, (min-width: 601px) 16vw, 30vw";

function stepState(
  state: GalleryState,
  delta: number,
  total: number,
): GalleryState {
  if (total <= 1) return state;
  const next = (state.current + delta + total) % total;
  if (next === state.current) return state;
  return {
    current: next,
    previous: state.current,
    direction: delta < 0 ? "prev" : "next",
    seq: state.seq + 1,
  };
}

function selectState(
  state: GalleryState,
  index: number,
  total: number,
): GalleryState {
  if (index === state.current || index < 0 || index >= total) return state;
  return {
    current: index,
    previous: state.current,
    direction: index > state.current ? "next" : "prev",
    seq: state.seq + 1,
  };
}

export function SiteProjectGallery({ images, title }: Props) {
  const [state, setState] = useState<GalleryState>({
    current: 0,
    previous: null,
    direction: "next",
    seq: 0,
  });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const hasMultiple = images.length > 1;
  const total = images.length;
  const currentIndex = state.current < total ? state.current : 0;
  const previousIndex =
    state.previous !== null && state.previous < total ? state.previous : null;
  const currentImage = images[currentIndex] ?? images[0] ?? "";
  const previousImage =
    previousIndex !== null ? (images[previousIndex] ?? null) : null;
  const currentLabel = String(currentIndex + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");
  const isSwiping = previousImage !== null;

  useDialogFocus(lightboxOpen, dialogRef, closeRef);

  useEffect(() => {
    if (state.previous === null) return;
    const seq = state.seq;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => {
        setState((current) =>
          current.seq === seq ? { ...current, previous: null } : current,
        );
      },
      reduced ? 0 : SWIPE_MS + 30,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [state.previous, state.seq]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
        return;
      }
      if (!hasMultiple) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setState((current) => stepState(current, -1, images.length));
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setState((current) => stepState(current, 1, images.length));
      }
    };

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [hasMultiple, images.length, lightboxOpen]);

  if (images.length === 0) return null;

  const step = (delta: number) => {
    setState((current) => stepState(current, delta, images.length));
  };

  const incomingClass = `site-gallery__layer site-gallery__layer--in${
    isSwiping ? ` dir-${state.direction}` : ""
  }`;
  const outgoingClass = `site-gallery__layer site-gallery__layer--out dir-${state.direction}`;

  return (
    <>
      <div className="site-gallery">
        <div className="site-gallery__stage">
          {hasMultiple ? (
            <button
              type="button"
              className="site-gallery__arrow site-gallery__arrow--prev"
              onClick={() => {
                step(-1);
              }}
              aria-label="Previous image"
            >
              ←
            </button>
          ) : null}

          <button
            type="button"
            className="site-gallery__slide"
            onClick={(event) => {
              event.currentTarget.focus();
              setState((current) => ({ ...current, previous: null }));
              setLightboxOpen(true);
            }}
            aria-label={`Open image ${String(currentIndex + 1)} of ${String(total)}: ${title}`}
          >
            <span className="site-gallery__image">
              {previousImage !== null ? (
                <span
                  key={`main-out-${String(state.seq)}`}
                  className={outgoingClass}
                  aria-hidden="true"
                >
                  <SiteImage
                    id={previousImage}
                    alt=""
                    sizes={MAIN_SIZES}
                    objectFit="contain"
                  />
                </span>
              ) : null}
              <span
                key={`main-in-${String(state.seq)}`}
                className={incomingClass}
              >
                <SiteImage
                  id={currentImage}
                  alt={`${title} image ${String(currentIndex + 1)}`}
                  sizes={MAIN_SIZES}
                  objectFit="contain"
                />
              </span>
            </span>
            <span className="site-gallery__caption">
              <span className="site-gallery__label">
                Screenshot {currentLabel}
              </span>
              <span className="site-gallery__open">Open image ↗</span>
            </span>
          </button>

          {hasMultiple ? (
            <button
              type="button"
              className="site-gallery__arrow site-gallery__arrow--next"
              onClick={() => {
                step(1);
              }}
              aria-label="Next image"
            >
              →
            </button>
          ) : null}
        </div>

        {hasMultiple ? (
          <div className="site-gallery__thumbs">
            <div className="site-gallery__thumbs-head">
              <span>Thumbnails</span>
              <span>
                Click to jump · {currentLabel} / {totalLabel}
              </span>
            </div>
            <div
              className="site-gallery__tray"
              role="group"
              aria-label="Gallery thumbnails"
            >
              {images.map((image, index) => {
                const indexLabel = String(index + 1).padStart(2, "0");
                const isCurrent = index === currentIndex;
                return (
                  <button
                    key={`${image}-${String(index)}`}
                    type="button"
                    className={`site-gallery__thumb${isCurrent ? " is-current" : ""}`}
                    aria-label={`Show screenshot ${indexLabel}`}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => {
                      setState((current) =>
                        selectState(current, index, images.length),
                      );
                    }}
                  >
                    <span className="site-gallery__thumb-image">
                      <SiteImage
                        id={image}
                        alt=""
                        sizes={THUMB_SIZES}
                        objectFit="cover"
                      />
                    </span>
                    <span className="site-gallery__thumb-label">
                      {indexLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <p className="site-sr-only" aria-live="polite" aria-atomic="true">
          {`Screenshot ${currentLabel} of ${totalLabel}`}
        </p>
      </div>

      {lightboxOpen
        ? createPortal(
            <div
              ref={dialogRef}
              className="site-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={`${title} image ${String(currentIndex + 1)} of ${String(total)}`}
              tabIndex={-1}
            >
              <div className="site-lightbox__bar">
                <span>
                  {currentLabel} / {totalLabel}
                </span>
                <span className="site-lightbox__title">{title}</span>
                <button
                  ref={closeRef}
                  type="button"
                  className="site-lightbox__close"
                  onClick={() => {
                    setLightboxOpen(false);
                  }}
                >
                  Close
                </button>
              </div>
              <div className="site-lightbox__stage">
                {hasMultiple ? (
                  <button
                    type="button"
                    className="site-lightbox__arrow site-lightbox__arrow--prev"
                    onClick={() => {
                      step(-1);
                    }}
                    aria-label="Previous image"
                  >
                    ←
                  </button>
                ) : null}
                <div className="site-lightbox__image">
                  {previousImage !== null ? (
                    <span
                      key={`lightbox-out-${String(state.seq)}`}
                      className={outgoingClass}
                      aria-hidden="true"
                    >
                      <SiteImage
                        id={previousImage}
                        alt=""
                        sizes="96vw"
                        objectFit="contain"
                      />
                    </span>
                  ) : null}
                  <span
                    key={`lightbox-in-${String(state.seq)}`}
                    className={incomingClass}
                  >
                    <SiteImage
                      id={currentImage}
                      alt={`${title} image ${String(currentIndex + 1)}`}
                      sizes="96vw"
                      objectFit="contain"
                      preload
                    />
                  </span>
                </div>
                {hasMultiple ? (
                  <button
                    type="button"
                    className="site-lightbox__arrow site-lightbox__arrow--next"
                    onClick={() => {
                      step(1);
                    }}
                    aria-label="Next image"
                  >
                    →
                  </button>
                ) : null}
              </div>
              <div className="site-lightbox__foot">
                <span>
                  Image {currentIndex + 1} of {total}
                </span>
                <span className="site-lightbox__keys">
                  {hasMultiple
                    ? "Use ← and → to move · Esc to close"
                    : "Esc to close"}
                </span>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
