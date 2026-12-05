import { pageMetadata } from "../../components/metadata";
import Navbar, { NavigationPage } from "../../components/navbar";
import Divider from "../../components/divider";
import ContactClient from "./contact-client";
import { Suspense } from "react";

export const metadata = pageMetadata({
  title: "Contact",
  path: "/contact",
});

export default function Page() {
  return (
    <>
      <Navbar currentPage={NavigationPage.Contact} />

      <main
        id="main-content"
        className="container mx-auto flex max-w-300 flex-1 flex-col items-center px-8 pb-8"
      >
        <h1 className="py-8 text-center text-3xl font-bold sm:text-5xl">
          Contact
        </h1>
        <Divider />
        <Suspense
          fallback={
            <p className="py-10 text-base-content/70">Loading contact form…</p>
          }
        >
          <ContactClient />
        </Suspense>
      </main>
    </>
  );
}
