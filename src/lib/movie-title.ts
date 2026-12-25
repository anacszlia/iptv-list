import type { Programme, ResolvedChannel } from '@/src/types';

const SESSION_PREFIX =
  /^(sess[aã]o\s+[\wÀ-ÿ ]+|tela quente|cinema especial|temperatura m[aá]xima|coruj[aã]o|supercine|domingo maior|sessao da tarde)\s*:\s*/i;

export function isMovieProgramme(channel: ResolvedChannel, programme: Programme | null | undefined): boolean {
  if (!programme) return false;
  if (channel.group === 'series') return false;
  if (channel.category === 'filmes') return true;
  const category = `${programme.category ?? ''} ${programme.title}`.toLowerCase();
  return /\b(filme|movie|cinema|longa)\b/.test(category);
}

export function extractMovieYear(programme: Programme): string | null {
  const blob = `${programme.title} ${programme.subtitle ?? ''} ${programme.description ?? ''}`;
  const match = blob.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : null;
}

export function cleanMovieTitle(title: string): string {
  return title
    .replace(SESSION_PREFIX, '')
    .replace(/\s*\((?:19|20)\d{2}\)\s*$/, '')
    .replace(/\s+-\s+o filme$/i, '')
    .trim();
}
