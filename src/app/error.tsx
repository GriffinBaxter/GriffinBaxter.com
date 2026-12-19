"use client";

import Link from "next/link";
import { useEffect } from "react";

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="site-status">
      <Link href="/" className="site-status__brand">
        Griffin Baxter
      </Link>
      <h1>Something went wrong</h1>
      <p>Try again, or return home.</p>
      <div className="site-status__actions">
        <button type="button" onClick={reset} className="site-button">
          Try again
        </button>
        <Link href="/">Back home</Link>
      </div>
    </main>
  );
}
