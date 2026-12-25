import { SKY_CHANNELS } from '@/src/data/sky-channels';
import type { GuideChannel, GuideData, Programme, ResolvedChannel } from '@/src/types';

export function normalizeName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/^br\s+/, '')
    .replace(/^sao paulo sp\s+/, '')
    .replace(/\b(hd|sd|fhd|uhd)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isRegionalVariant(name: string): boolean {
  return /\/[a-z]{2}\b/i.test(name) || /sao paulo|belo horizonte|rio de janeiro/i.test(normalizeName(name));
}

function scoreChannel(guide: GuideChannel, defIds: string[], aliases: string[]): number {
  if (defIds.includes(guide.id)) {
    return 100 - defIds.indexOf(guide.id);
  }

  const names = guide.names.map(normalizeName);
  const aliasSet = aliases.map(normalizeName);
  const exact = names.some((name) => aliasSet.includes(name));
  if (!exact) return 0;

  let score = 70;
  if (guide.id.endsWith('.br')) score += 15;
  if (guide.names.some(isRegionalVariant)) score -= 25;
  return score;
}

export function resolveSkyChannels(guide: GuideData): ResolvedChannel[] {
  return SKY_CHANNELS.map((def) => {
    let best: GuideChannel | null = null;
    let bestScore = 0;

    for (const channel of guide.channels) {
      const score = scoreChannel(channel, def.xmltvIds, def.aliases);
      if (score > bestScore) {
        best = channel;
        bestScore = score;
      }
    }

    return {
      ...def,
      guideId: best?.id ?? null,
      guideName: best?.names[0] ?? null,
      icon: best?.icon,
    };
  });
}

export function programmesByGuideId(programmes: Programme[]): Map<string, Programme[]> {
  const map = new Map<string, Programme[]>();
  for (const programme of programmes) {
    const list = map.get(programme.channelId);
    if (list) list.push(programme);
    else map.set(programme.channelId, [programme]);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.start - b.start);
  }
  return map;
}

export function compactGuide(guide: GuideData, channels: ResolvedChannel[]): GuideData {
  const keep = new Set(channels.map((channel) => channel.guideId).filter((id): id is string => Boolean(id)));
  return {
    ...guide,
    channels: guide.channels.filter((channel) => keep.has(channel.id)),
    programmes: guide.programmes.filter((programme) => keep.has(programme.channelId)),
  };
}
