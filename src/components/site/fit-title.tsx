"use client";

import { Fragment, useLayoutEffect, useRef } from "react";

interface Props {
  as?: "h1" | "h2" | "span";
  className?: string;
  text: string;
}

export function SiteFitTitle({
  as: Component = "span",
  className,
  text,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const words = text.trim().split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    let cancelled = false;
    let frame = 0;
    let lastWidth = -1;

    const fit = () => {
      frame = 0;
      if (cancelled) return;
      const available = node.getBoundingClientRect().width;
      lastWidth = available;
      if (available <= 0) return;

      node.style.removeProperty("font-size");
      const baseSize = Number.parseFloat(getComputedStyle(node).fontSize);
      const wordNodes = node.querySelectorAll<HTMLElement>(
        ".site-fit-title__word",
      );
      let widest = 0;
      for (const word of wordNodes) {
        widest = Math.max(widest, word.getBoundingClientRect().width);
      }
      if (widest <= available || widest <= 0 || !Number.isFinite(baseSize)) {
        return;
      }

      const fittedSize = (baseSize * Math.max(available - 0.5, 0)) / widest;
      node.style.fontSize = `${fittedSize.toFixed(2)}px`;
    };

    const scheduleFit = () => {
      if (cancelled || frame) return;
      frame = window.requestAnimationFrame(fit);
    };

    fit();

    const observer = new ResizeObserver(() => {
      const width = node.getBoundingClientRect().width;
      if (Math.abs(width - lastWidth) < 0.1) return;
      fit();
    });
    observer.observe(node);

    const fonts = document.fonts;
    const onFontsDone = () => {
      scheduleFit();
    };
    fonts.addEventListener("loadingdone", onFontsDone);
    void fonts.ready.then(() => {
      scheduleFit();
    });

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      fonts.removeEventListener("loadingdone", onFontsDone);
    };
  }, [text]);

  const content = words.map((word, index) => (
    <Fragment key={`${word}-${String(index)}`}>
      {index > 0 ? " " : null}
      <span className="site-fit-title__word">{word}</span>
    </Fragment>
  ));

  const setNode = (node: HTMLElement | null) => {
    ref.current = node;
  };

  return Component === "h1" ? (
    <h1 ref={setNode} className={className}>
      {content}
    </h1>
  ) : Component === "h2" ? (
    <h2 ref={setNode} className={className}>
      {content}
    </h2>
  ) : (
    <span ref={setNode} className={className}>
      {content}
    </span>
  );
}
