const NZ_TIME_ZONE = "Pacific/Auckland";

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

const nzLocalPattern =
  /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})[T ](?<hour>\d{2}):(?<minute>\d{2})(?::(?<second>\d{2}))?$/u;
const offsetPattern =
  /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})[T ](?<hour>\d{2}):(?<minute>\d{2})(?::(?<second>\d{2})(?:\.(?<fraction>\d{1,3}))?)?(?<zone>[Zz]|[+-]\d{2}:\d{2})$/u;

const invalidDate = () => new Date(Number.NaN);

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

const utcTimestamp = (
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  millisecond = 0,
): number => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second, millisecond);
  return date.getTime();
};

const isValidDateTimeParts = (
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): boolean => {
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return false;
  }

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return day <= (daysInMonth[month - 1] ?? 0);
};

export const parseNzDate = (value: string | Date): Date => {
  if (value instanceof Date) return value;

  const nzMatch = nzLocalPattern.exec(value);
  if (nzMatch?.groups) {
    const year = Number(nzMatch.groups.year);
    const month = Number(nzMatch.groups.month);
    const day = Number(nzMatch.groups.day);
    const hour = Number(nzMatch.groups.hour);
    const minute = Number(nzMatch.groups.minute);
    const second = nzMatch.groups.second ? Number(nzMatch.groups.second) : 0;

    if (!isValidDateTimeParts(year, month, day, hour, minute, second)) {
      return invalidDate();
    }

    const utcGuess = utcTimestamp(year, month, day, hour, minute, second);
    const initialOffset = getNzOffset(new Date(utcGuess));
    let timestamp = utcGuess - initialOffset;
    const correctedOffset = getNzOffset(new Date(timestamp));

    if (correctedOffset !== initialOffset) {
      timestamp = utcGuess - correctedOffset;
    }

    return new Date(timestamp);
  }

  const offsetMatch = offsetPattern.exec(value);
  if (offsetMatch?.groups) {
    const year = Number(offsetMatch.groups.year);
    const month = Number(offsetMatch.groups.month);
    const day = Number(offsetMatch.groups.day);
    const hour = Number(offsetMatch.groups.hour);
    const minute = Number(offsetMatch.groups.minute);
    const second = offsetMatch.groups.second
      ? Number(offsetMatch.groups.second)
      : 0;
    const millisecond = offsetMatch.groups.fraction
      ? Number(offsetMatch.groups.fraction.padEnd(3, "0"))
      : 0;

    if (!isValidDateTimeParts(year, month, day, hour, minute, second)) {
      return invalidDate();
    }

    const zoneText = offsetMatch.groups.zone ?? "";
    if (!zoneText) return invalidDate();
    const zone = zoneText.toUpperCase();
    let offsetMinutes = 0;
    if (zone !== "Z") {
      const sign = zone.startsWith("-") ? -1 : 1;
      const [offsetHourText = "0", offsetMinuteText = "0"] = zone
        .slice(1)
        .split(":");
      const offsetHour = Number(offsetHourText);
      const offsetMinute = Number(offsetMinuteText);
      if (offsetHour > 23 || offsetMinute > 59) return invalidDate();
      offsetMinutes = sign * (offsetHour * 60 + offsetMinute);
    }

    const timestamp =
      utcTimestamp(year, month, day, hour, minute, second, millisecond) -
      offsetMinutes * 60_000;
    return new Date(timestamp);
  }

  return invalidDate();
};

const yearFormatter = new Intl.DateTimeFormat("en-NZ", {
  year: "numeric",
  timeZone: NZ_TIME_ZONE,
});

export const formatYear = (isoDate: string): string =>
  yearFormatter.format(new Date(isoDate));
