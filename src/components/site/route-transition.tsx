"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <ViewTransition
      key={pathname}
      name="page-content"
      share="page-swap"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
