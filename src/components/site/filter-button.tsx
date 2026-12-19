"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface Props {
  pressed: boolean;
  layoutId: string;
  onClick: () => void;
  children: ReactNode;
}

export function SiteFilterButton({
  pressed,
  layoutId,
  onClick,
  children,
}: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      aria-pressed={pressed}
      className="site-filter-button"
      onClick={onClick}
    >
      {pressed ? (
        <motion.span
          layoutId={layoutId}
          className="site-filter-button__bg"
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 460,
                  damping: 38,
                  mass: 0.7,
                }
          }
        />
      ) : null}
      <span className="site-filter-button__label">{children}</span>
    </button>
  );
}
