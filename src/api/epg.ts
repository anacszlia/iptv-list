import AsyncStorage from '@react-native-async-storage/async-storage';
import { gunzipSync, strFromU8 } from 'fflate';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { compactGuide, resolveSkyChannels } from '@/src/lib/match';
import { parseXmltv } from '@/src/lib/xmltv';
import type { GuideData } from '@/src/types';

const CACHE_FILE = 'sky-epg-cache-v5.json';
const CACHE_KEY = 'sky.epgCache.v5';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const SOURCES = [
  { id: 'free-epg', url: 'https://free-epg.de/api/epg/br.xml.gz' },
  { id: 'epg-pw', url: 'https://epg.pw/xmltv/epg_BR.xml.gz' },
];

function cacheFile() {
  return new File(Paths.document, CACHE_FILE);
}

function decodeXml(buffer: Uint8Array): string {
  if (buffer.length >= 2 && buffer[0] === 0x1f && buffer[1] === 0x8b) {
    return strFromU8(gunzipSync(buffer));
  }
  return strFromU8(buffer);
}

async function downloadXml(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Falha ao baixar o guia (${response.status}).`);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  const xml = decodeXml(bytes);
  if (!xml.includes('<tv')) {
    throw new Error('O arquivo baixado não é um guia XMLTV.');
  }
  return xml;
}

export async function readCachedGuide(): Promise<GuideData | null> {
  try {
    const raw =
      Platform.OS === 'web'
        ? await AsyncStorage.getItem(CACHE_KEY)
        : cacheFile().exists
          ? await cacheFile().text()
          : null;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuideData;
    if (!parsed?.programmes?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeCachedGuide(guide: GuideData): Promise<void> {
  try {
    const raw = JSON.stringify(guide);
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(CACHE_KEY, raw);
      return;
    }
    const file = cacheFile();
    if (!file.exists) {
      file.create({ intermediates: true, overwrite: true });
    }
    await file.write(raw);
  } catch {
    // Cache is best-effort; the in-memory guide still works if writing fails.
  }
}

export function isCacheFresh(guide: GuideData | null, now = Date.now()): boolean {
  return Boolean(guide && now - guide.fetchedAt < CACHE_TTL_MS);
}

function mergeGuides(primary: GuideData, secondary: GuideData): GuideData {
  const channelIds = new Set(primary.channels.map((channel) => channel.id));
  const programmeKeys = new Set(primary.programmes.map((programme) => `${programme.channelId}|${programme.start}`));
  return {
    source: `${primary.source}+${secondary.source}`,
    fetchedAt: Date.now(),
    channels: [...primary.channels, ...secondary.channels.filter((channel) => !channelIds.has(channel.id))],
    programmes: [
      ...primary.programmes,
      ...secondary.programmes.filter((programme) => !programmeKeys.has(`${programme.channelId}|${programme.start}`)),
    ],
  };
}

async function loadSource(source: { id: string; url: string }): Promise<GuideData> {
  const xml = await downloadXml(source.url);
  return parseXmltv(xml, source.id);
}

export async function fetchGuide(force = false): Promise<{ guide: GuideData; fromCache: boolean; stale: boolean }> {
  const cached = await readCachedGuide();
  if (!force && isCacheFresh(cached)) {
    return { guide: cached!, fromCache: true, stale: false };
  }

  const sources = Platform.OS === 'web' ? [...SOURCES].reverse() : SOURCES;
  const errors: string[] = [];
  let merged: GuideData | null = null;

  for (const source of sources) {
    try {
      const parsed = await loadSource(source);
      merged = merged ? mergeGuides(merged, parsed) : parsed;
      const resolved = resolveSkyChannels(merged);
      const missing = resolved.filter((channel) => channel.xmltvIds.length > 0 && !channel.guideId);
      if (missing.length === 0) break;
    } catch (error) {
      errors.push(`${source.id}: ${error instanceof Error ? error.message : 'erro desconhecido'}`);
    }
  }

  if (merged) {
    const resolved = resolveSkyChannels(merged);
    const compact = compactGuide(merged, resolved);
    if (compact.programmes.length) {
      await writeCachedGuide(compact);
      return { guide: compact, fromCache: false, stale: false };
    }
    errors.push('O guia não trouxe programas para os canais da SKY.');
  }

  if (cached) {
    return { guide: cached, fromCache: true, stale: true };
  }

  throw new Error(errors.join(' | ') || 'Não foi possível carregar a programação.');
}
