import { FOOTBALL_TEAM_BY_ID, type FootballTeam } from '@/src/data/football-teams';
import { normalizeName } from '@/src/lib/match';
import type { Programme, ResolvedChannel } from '@/src/types';

const MATCH_SEPARATOR = /\s(?:x|vs\.?|versus)\s/i;
const NOT_FOOTBALL = /\b(nbb|basquete|basket|volei|vôlei|boxe|nfl|futebol americano|tenis|tênis|futsal)\b/i;

export type TeamProgramme = {
  channel: ResolvedChannel;
  programme: Programme;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mentionsTeam(text: string, team: FootballTeam): boolean {
  const haystack = ` ${normalizeName(text)} `;
  return team.aliases.some((alias) => {
    const needle = normalizeName(alias);
    if (!needle) return false;
    return new RegExp(`(?:^| )${escapeRegExp(needle)}(?: |$)`).test(haystack);
  });
}

export function isFootballMatch(programme: Programme): boolean {
  const text = `${programme.title} ${programme.subtitle ?? ''} ${programme.category ?? ''}`;
  if (NOT_FOOTBALL.test(text)) return false;
  return MATCH_SEPARATOR.test(text);
}

export function programmeHasTeam(programme: Programme, team: FootballTeam): boolean {
  if (!isFootballMatch(programme)) return false;
  return mentionsTeam(`${programme.title} ${programme.subtitle ?? ''} ${programme.description ?? ''}`, team);
}

export function getTeamById(teamId: string | null | undefined): FootballTeam | null {
  if (!teamId) return null;
  return FOOTBALL_TEAM_BY_ID[teamId] ?? null;
}

export function collectTeamProgrammes(
  channels: ResolvedChannel[],
  getProgrammes: (channelId: string) => Programme[],
  teamId: string | null | undefined,
  now: number,
): TeamProgramme[] {
  const team = getTeamById(teamId);
  if (!team) return [];

  const items: TeamProgramme[] = [];
  for (const channel of channels) {
    if (channel.category !== 'esportes' && channel.category !== 'abertos') continue;
    for (const programme of getProgrammes(channel.id)) {
      if (programme.stop <= now) continue;
      if (!programmeHasTeam(programme, team)) continue;
      items.push({ channel, programme });
    }
  }

  return items.sort((a, b) => a.programme.start - b.programme.start);
}
