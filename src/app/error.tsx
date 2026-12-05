"use client";

import Link from "next/link";
import { useEffect } from "react";
import Navbar, { NavigationPage } from "../components/navbar";

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Navbar currentPage={NavigationPage.Home} />
      <main
        id="main-content"
        className="container mx-auto flex max-w-300 flex-1 flex-col items-center justify-center px-8 pb-16 text-center"
      >
        <h1 className="text-3xl font-bold text-balance sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-base text-base-content/70">
          Try again, or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-field bg-neutral px-4 text-sm font-semibold text-neutral-content transition hover:brightness-95 active:translate-y-px"
            onClick={reset}
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-field border border-base-300 px-4 text-sm font-semibold transition-colors hover:bg-base-200"
          >
            Back home
          </Link>
        </div>
      </main>
    </>
  );
}
