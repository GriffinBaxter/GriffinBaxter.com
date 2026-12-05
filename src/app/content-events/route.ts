import fs from "node:fs";
import { getContentDir, isLocalContent } from "../../content-source";

export const dynamic = "force-dynamic";

export function GET() {
  if (!isLocalContent()) return new Response("Not found", { status: 404 });

  const contentDir = getContentDir();
  const encoder = new TextEncoder();
  let watcher: fs.FSWatcher | undefined;
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  let debounce: ReturnType<typeof setTimeout> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = (value: string) => {
        try {
          controller.enqueue(encoder.encode(value));
        } catch {
          // The client disconnected between the event and the write.
        }
      };

      send(": connected\n\n");

      const onChange = () => {
        if (debounce) clearTimeout(debounce);
        debounce = setTimeout(() => {
          send("data: change\n\n");
        }, 100);
      };

      try {
        watcher = fs.watch(contentDir, { recursive: true }, onChange);
      } catch (error) {
        console.error("Failed to watch local content:", error);
      }

      keepAlive = setInterval(() => {
        send(": keepalive\n\n");
      }, 20_000);
    },
    cancel() {
      watcher?.close();
      if (keepAlive) clearInterval(keepAlive);
      if (debounce) clearTimeout(debounce);
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream",
    },
  });
}
