import { gunzipSync, strFromU8 } from 'fflate';
import { XMLParser } from 'fast-xml-parser';

const SKY_IDS = [
  'GloboSP.br',
  'SporTV.br',
  'TelecinePremium.br',
  'HBO.br',
  'Premiere2.br',
  'Combate.br',
];

function parseXmltvDate(value) {
  const match = String(value ?? '')
    .trim()
    .match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-]\d{2}):?(\d{2}))?/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second, tzHour, tzMinute] = match;
  const utc = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
  if (!tzHour) return utc;
  const sign = tzHour.startsWith('-') ? -1 : 1;
  return utc - sign * (Math.abs(+tzHour) * 60 + +tzMinute) * 60_000;
}

async function load(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const xml = bytes[0] === 0x1f && bytes[1] === 0x8b ? strFromU8(gunzipSync(bytes)) : strFromU8(bytes);
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    textNodeName: 'text',
    parseTagValue: false,
    isArray: (name, jpath) => {
      if (name === 'channel') return jpath === 'tv.channel';
      return ['programme', 'display-name'].includes(name);
    },
  });
  return parser.parse(xml).tv;
}

const tv = await load('https://free-epg.de/api/epg/br.xml.gz');
const channels = tv.channel ?? [];
const programmes = tv.programme ?? [];
const now = Date.now();

console.log(`channels=${channels.length} programmes=${programmes.length}`);

for (const id of SKY_IDS) {
  const channel = channels.find((item) => item.id === id);
  const current = programmes.find((item) => {
    const channelId = Array.isArray(item.channel) ? item.channel[0] : item.channel;
    if (channelId !== id) return false;
    const start = parseXmltvDate(item.start);
    const stop = parseXmltvDate(item.stop);
    return start && stop && start <= now && now < stop;
  });
  const title = current?.title?.text ?? current?.title ?? 'SEM PROGRAMA AGORA';
  console.log(`${id} | ${channel ? 'ok' : 'missing'} | ${title}`);
}
