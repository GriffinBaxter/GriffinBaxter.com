import Link from "next/link";
import MobileMenu from "./mobile-menu";

export enum NavigationPage {
  Home,
  Projects,
  Contact,
}

const navigationPageDetails: Record<
  NavigationPage,
  { title: string; href: string }
> = {
  [NavigationPage.Home]: { title: "Home", href: "/" },
  [NavigationPage.Projects]: { title: "Projects", href: "/projects" },
  [NavigationPage.Contact]: { title: "Contact", href: "/contact" },
};

const navbarLink = (
  page: NavigationPage,
  currentPage: NavigationPage,
  mobile = false,
) => {
  const isCurrentPage = page === currentPage;

  return (
    <li>
      <Link
        href={navigationPageDetails[page].href}
        aria-current={isCurrentPage ? "page" : undefined}
        className={`block rounded-field transition-colors ${
          mobile ? "px-3 py-2 text-sm" : "px-3 py-1.5 text-sm"
        } ${
          isCurrentPage
            ? "bg-white/15 font-semibold text-white"
            : "text-neutral-content/80 hover:bg-white/10 hover:text-neutral-content"
        }`}
      >
        {navigationPageDetails[page].title}
      </Link>
    </li>
  );
};

interface Props {
  currentPage: NavigationPage;
}

export default function Navbar({ currentPage }: Props) {
  const links = (className: string, mobile = false) => (
    <ul className={className}>
      {navbarLink(NavigationPage.Home, currentPage, mobile)}
      {navbarLink(NavigationPage.Projects, currentPage, mobile)}
      {navbarLink(NavigationPage.Contact, currentPage, mobile)}
    </ul>
  );

  return (
    <header className="mb-10 w-full bg-neutral text-neutral-content">
      <nav
        aria-label="Primary"
        className="mx-auto flex min-h-16 max-w-300 items-center gap-2 p-2"
      >
        <div className="flex flex-1">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-field px-4 text-xl font-semibold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Griffin Baxter
          </Link>
        </div>

        <MobileMenu>{links("flex flex-col gap-1", true)}</MobileMenu>

        <div className="hidden flex-none md:block">
          {links("flex items-center gap-1")}
        </div>
      </nav>
    </header>
  );
}
