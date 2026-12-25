import type { NowNext, Programme } from '@/src/types';

export function getNowNext(programmes: Programme[], at = Date.now()): NowNext {
  const sorted = [...programmes].sort((a, b) => a.start - b.start);
  const now = sorted.find((item) => item.start <= at && at < item.stop) ?? null;
  const next =
    sorted.find((item) => item.start >= (now?.stop ?? at) && item.start > at) ??
    sorted.find((item) => item.start > at) ??
    null;

  let progress = 0;
  if (now && now.stop > now.start) {
    progress = Math.min(1, Math.max(0, (at - now.start) / (now.stop - now.start)));
  }

  return { now, next, progress };
}

export function programmesForDay(programmes: Programme[], day = Date.now()): Programme[] {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + 24 * 60 * 60 * 1000;
  const from = start.getTime();

  return programmes
    .filter((item) => item.start >= from && item.start < end)
    .sort((a, b) => a.start - b.start);
}
