import type { ReactNode } from "react";
import type { SiteData } from "../../site-data";
import { SiteFooter } from "./footer";
import { SiteHeader, type SiteSection } from "./header";
import { RouteTransition } from "./route-transition";

interface Props {
  data: SiteData;
  section: SiteSection;
  footer?: boolean;
  children: ReactNode;
}

export function SiteShell({ data, section, footer = false, children }: Props) {
  return (
    <div className="site">
      <a href="#main-content" className="site-skip-link">
        Skip to content
      </a>
      <SiteHeader section={section} />
      <RouteTransition>{children}</RouteTransition>
      {footer ? <SiteFooter profile={data.profile} /> : null}
    </div>
  );
}
