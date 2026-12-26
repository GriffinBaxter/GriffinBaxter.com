import { serializeJsonLd } from "../html";

interface Props {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export default function StructuredData({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
