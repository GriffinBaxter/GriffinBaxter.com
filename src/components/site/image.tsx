import Image from "next/image";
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
  return (
    <Image
      src={uploadThingUrl(id)}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      loading={preload ? "eager" : "lazy"}
      unoptimized={isLocalPreview}
      className={className}
      style={{ objectFit }}
    />
  );
}
