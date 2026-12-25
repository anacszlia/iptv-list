const XMLTV_DATE =
  /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-]\d{2}):?(\d{2}))?/;

export function parseXmltvDate(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.trim().match(XMLTV_DATE);
  if (!match) return null;

  const [, year, month, day, hour, minute, second, tzHour, tzMinute] = match;
  const utc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  if (!tzHour || tzMinute === undefined) {
    return utc;
  }

  const sign = tzHour.startsWith('-') ? -1 : 1;
  const offsetMinutes = sign * (Math.abs(Number(tzHour)) * 60 + Number(tzMinute));
  return utc - offsetMinutes * 60_000;
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDay(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
}

export function formatRange(start: number, stop: number): string {
  return `${formatTime(start)} – ${formatTime(stop)}`;
}

export function startOfLocalDay(timestamp = Date.now()): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function endOfLocalDay(timestamp = Date.now()): number {
  return startOfLocalDay(timestamp) + 24 * 60 * 60 * 1000;
}

export function programmeKey(channelId: string, start: number): string {
  return `${channelId}|${start}`;
}
