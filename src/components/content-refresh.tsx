"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ContentRefresh() {
  const router = useRouter();

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_CONTENT_SOURCE !== "local") return;
    if (new URLSearchParams(window.location.search).get("embed") === "1") {
      return;
    }
    const events = new EventSource("/content-events");
    events.onmessage = () => {
      router.refresh();
    };
    return () => {
      events.close();
    };
  }, [router]);

  return null;
}
