"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { isLocalPreview, uploadThingUrl } from "../../images";

interface Props {
  id: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
  objectFit?: "cover" | "contain";
}

export function SiteImage({
  id,
  alt,
  sizes = "(min-width: 1200px) 50vw, 100vw",
  preload = false,
  className,
  objectFit = "cover",
}: Props) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    setLoaded(Boolean(image?.complete && image.naturalWidth > 0));
  }, [id]);

  return (
    <>
      <span
        aria-hidden="true"
        className={`site-image-skeleton${loaded ? " is-hidden" : ""}`}
      />
      <Image
        ref={imageRef}
        src={uploadThingUrl(id)}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        unoptimized={isLocalPreview}
        className={["site-image", className].filter(Boolean).join(" ")}
        style={{ objectFit }}
        data-loaded={loaded ? "true" : "false"}
        onLoad={() => {
          setLoaded(true);
        }}
      />
    </>
  );
}
