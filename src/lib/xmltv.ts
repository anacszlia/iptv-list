import { XMLParser } from 'fast-xml-parser';

import { parseXmltvDate } from '@/src/lib/time';
import type { GuideChannel, GuideData, Programme } from '@/src/types';

type XmlNode = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  textNodeName: 'text',
  trimValues: true,
  parseTagValue: false,
  isArray: (name, jpath) => {
    if (name === 'channel') return jpath === 'tv.channel';
    return ['programme', 'display-name', 'category', 'icon'].includes(name);
  },
});

function attr(value: unknown): string {
  if (Array.isArray(value)) return String(value[0] ?? '');
  return value == null ? '' : String(value);
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string' || typeof value === 'number') {
    const text = String(value).trim();
    return text || undefined;
  }
  if (typeof value === 'object' && value !== null && 'text' in value) {
    return textOf((value as XmlNode).text);
  }
  return undefined;
}

function iconOf(value: unknown): string | undefined {
  const first = asArray(value as XmlNode | XmlNode[] | undefined)[0];
  if (!first) return undefined;
  if (typeof first === 'string') return first;
  const src = first.src;
  return typeof src === 'string' ? src : undefined;
}

export function parseXmltv(xml: string, source: string): GuideData {
  const parsed = parser.parse(xml) as { tv?: XmlNode };
  const tv = parsed.tv;
  if (!tv) {
    throw new Error('Arquivo XMLTV inválido.');
  }

  const channels: GuideChannel[] = asArray(tv.channel as XmlNode | XmlNode[] | undefined).map((channel) => ({
    id: attr(channel.id),
    names: asArray(channel['display-name'] as unknown).map((name) => textOf(name) ?? '').filter(Boolean),
    icon: iconOf(channel.icon),
  })).filter((channel) => channel.id);

  const programmes: Programme[] = [];
  for (const item of asArray(tv.programme as XmlNode | XmlNode[] | undefined)) {
    const start = parseXmltvDate(attr(item.start));
    const stop = parseXmltvDate(attr(item.stop));
    const channelId = attr(item.channel);
    const title = textOf(item.title);
    if (!start || !stop || !channelId || !title) continue;

    programmes.push({
      channelId,
      start,
      stop,
      title,
      subtitle: textOf(item['sub-title']),
      description: textOf(item.desc),
      category: textOf(asArray(item.category as unknown)[0]),
      icon: iconOf(item.icon),
    });
  }

  return {
    source,
    fetchedAt: Date.now(),
    channels,
    programmes,
  };
}
