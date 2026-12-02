import Link from "next/link";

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
  return (
    <li>
      <Link
        href={navigationPageDetails[page].href}
        className={`block rounded-field transition-colors ${
          mobile ? "px-2 py-1 text-xs leading-normal" : "px-3 py-1.5 text-sm"
        } ${
          page === currentPage
            ? "text-blue-900 md:text-blue-100 dark:text-blue-100"
            : "text-gray-500 hover:bg-base-content/10 md:text-neutral-content/80 md:hover:text-neutral-content dark:text-neutral-content/80 dark:hover:text-neutral-content"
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
    <div className="mb-10 w-full bg-neutral">
      <div className="mx-auto flex min-h-16 max-w-300 items-center gap-2 bg-neutral p-2 text-neutral-content">
        <div className="flex flex-1">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-field px-4 text-xl font-semibold text-neutral-content transition-colors hover:bg-white/10"
          >
            Griffin Baxter
          </Link>
        </div>
        <details className="relative flex-none md:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-neutral-content transition-colors hover:bg-white/10 [&::-webkit-details-marker]:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h7"
              />
            </svg>
          </summary>
          {links(
            "absolute top-0 right-full z-50 flex w-52 flex-col rounded-box bg-base-100 p-2 text-base-content shadow-sm",
            true,
          )}
        </details>
        <div className="hidden flex-none md:block">
          {links("flex items-center gap-1")}
        </div>
      </div>
    </div>
  );
}
