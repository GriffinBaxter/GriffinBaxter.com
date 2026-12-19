"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const MARQUEE_GAP = 28;
const MARQUEE_SPEED = 65;

export function SiteMarquee({
  title,
  accent,
  hideOnMobile = false,
}: {
  title: string | null;
  accent: string;
  hideOnMobile?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstSpanRef = useRef<HTMLSpanElement>(null);
  const [metrics, setMetrics] = useState({ copies: 24, duration: 24 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const span = firstSpanRef.current;
    if (!container || !span || !title) return;

    const measure = () => {
      const containerWidth = container.clientWidth;
      const spanWidth = span.getBoundingClientRect().width;
      if (containerWidth <= 0 || spanWidth <= 0) return;

      const copies = Math.max(
        2,
        Math.ceil(containerWidth / (spanWidth + MARQUEE_GAP)) + 1,
      );
      const groupWidth = copies * (spanWidth + MARQUEE_GAP);
      const duration = Math.max(7, groupWidth / MARQUEE_SPEED);
      setMetrics((previous) =>
        previous.copies === copies &&
        Math.abs(previous.duration - duration) < 0.05
          ? previous
          : { copies, duration },
      );
    };

    const frame = window.requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(span);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [title]);

  return (
    <div
      ref={containerRef}
      className={`site-marquee${hideOnMobile ? " site-marquee--mobile-hidden" : ""}`}
      aria-hidden="true"
      style={
        {
          "--site-accent": accent,
          "--site-marquee-gap": `${String(MARQUEE_GAP)}px`,
        } as CSSProperties
      }
    >
      {title ? (
        <div
          key={title}
          className="site-marquee__track"
          style={{ animationDuration: `${metrics.duration.toFixed(2)}s` }}
        >
          {[0, 1].map((groupIndex) => (
            <div className="site-marquee__group" key={groupIndex}>
              {Array.from({ length: metrics.copies }, (_, index) => (
                <span
                  className="site-marquee__item"
                  key={index}
                  ref={
                    groupIndex === 0 && index === 0 ? firstSpanRef : undefined
                  }
                >
                  <span className="site-marquee__title">{title}</span>
                  <span className="site-marquee__star" aria-hidden="true">
                    ✳
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
