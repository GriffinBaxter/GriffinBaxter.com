import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main-content" className="site-status">
      <Link href="/" className="site-status__brand">
        Griffin Baxter
      </Link>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <div className="site-status__actions">
        <Link href="/" className="site-button">
          Back home
        </Link>
      </div>
    </main>
  );
}
