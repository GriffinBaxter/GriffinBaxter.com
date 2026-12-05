import Link from "next/link";
import type { Metadata } from "next";
import Navbar, { NavigationPage } from "../components/navbar";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <>
      <Navbar currentPage={NavigationPage.Home} />
      <main
        id="main-content"
        className="container mx-auto flex max-w-300 flex-1 flex-col items-center justify-center px-8 pb-16 text-center"
      >
        <h1 className="text-3xl font-bold text-balance sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-base text-base-content/70">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-field bg-neutral px-4 text-sm font-semibold text-neutral-content transition hover:brightness-95 active:translate-y-px"
        >
          Back home
        </Link>
      </main>
    </>
  );
}
