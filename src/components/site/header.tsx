import Link from "next/link";
import { SiteSearch } from "./search";
import { ThemeToggle } from "./theme-toggle";

export type SiteSection = "home" | "projects" | "project" | "about";

const navItems: {
  label: string;
  href: string;
  sections: SiteSection[];
  className?: string;
}[] = [
  { label: "Home", href: "/", sections: ["home"], className: "site-nav__home" },
  {
    label: "Projects",
    href: "/projects",
    sections: ["projects", "project"],
  },
  { label: "About", href: "/about", sections: ["about"] },
];

interface Props {
  section: SiteSection;
}

export function SiteHeader({ section }: Props) {
  const listingNavigation = section === "home" || section === "projects";

  return (
    <header className="site-top" style={{ viewTransitionName: "site-header" }}>
      <Link
        href="/"
        className="site-brand"
        transitionTypes={listingNavigation ? ["listing"] : undefined}
      >
        Griffin Baxter
      </Link>
      <nav aria-label="Primary">
        {navItems.map((item) => {
          const current = item.sections.includes(section);
          const listingItem = item.href === "/" || item.href === "/projects";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={item.className}
              transitionTypes={
                listingNavigation && listingItem ? ["listing"] : undefined
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="site-top__tools">
        <SiteSearch />
        <ThemeToggle />
      </div>
    </header>
  );
}
