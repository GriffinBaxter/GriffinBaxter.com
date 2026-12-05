const NZ_TIME_ZONE = "Pacific/Auckland";

const dateFormatter = new Intl.DateTimeFormat("en-NZ", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: NZ_TIME_ZONE,
});

const nzPartsFormatter = new Intl.DateTimeFormat("en-NZ", {
  timeZone: NZ_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const getNzOffset = (date: Date): number => {
  const parts = nzPartsFormatter.formatToParts(date);
  const values: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return asUtc - date.getTime();
};

export const parseNzDate = (value: string | Date): Date => {
  if (value instanceof Date) return value;

  const match =
    /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})[T ](?<hour>\d{2}):(?<minute>\d{2})(?::(?<second>\d{2}))?$/u.exec(
      value,
    );

  if (!match?.groups) {
    return new Date(value);
  }

  const { year, month, day, hour, minute, second = "0" } = match.groups;
  const utcGuess = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  let timestamp = utcGuess - getNzOffset(new Date(utcGuess));
  const correctedOffset = getNzOffset(new Date(timestamp));

  if (correctedOffset !== getNzOffset(new Date(utcGuess))) {
    timestamp = utcGuess - correctedOffset;
  }

  return new Date(timestamp);
};

export const formatDate = (isoDate: string): string =>
  dateFormatter.format(new Date(isoDate));

export const getReadingTime = (html: string): number => {
  const text = html
    .replace(/<[^>]*>/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();

  if (!text) return 1;

  const wordCount = text.split(" ").length;
  return Math.max(1, Math.ceil(wordCount / 200));
};
