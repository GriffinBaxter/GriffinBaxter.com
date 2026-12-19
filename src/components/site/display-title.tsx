import { Fragment } from "react";

interface Props {
  as?: "h1" | "h2" | "span";
  className?: string;
  text: string;
}

function wordSegments(word: string): string[] {
  const parts = word.split(/([-/])/).filter(Boolean);
  const segments: string[] = [];
  for (let index = 0; index < parts.length; index += 2) {
    segments.push(`${parts[index] ?? ""}${parts[index + 1] ?? ""}`);
  }
  return segments;
}

export function SiteDisplayTitle({
  as: Component = "span",
  className,
  text,
}: Props) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const classes = ["site-display-title", className].filter(Boolean).join(" ");
  const content = words.map((word, wordIndex) => (
    <Fragment key={`${word}-${String(wordIndex)}`}>
      {wordIndex > 0 ? " " : null}
      {wordSegments(word).map((segment, segmentIndex) => (
        <Fragment key={`${segment}-${String(segmentIndex)}`}>
          {segmentIndex > 0 ? <wbr /> : null}
          <span className="site-display-title__word">{segment}</span>
        </Fragment>
      ))}
    </Fragment>
  ));

  return Component === "h1" ? (
    <h1 className={classes}>{content}</h1>
  ) : Component === "h2" ? (
    <h2 className={classes}>{content}</h2>
  ) : (
    <span className={classes}>{content}</span>
  );
}
