import AsyncStorage from '@react-native-async-storage/async-storage';

import { cleanMovieTitle, extractMovieYear } from '@/src/lib/movie-title';
import { normalizeName } from '@/src/lib/match';
import type { Programme, TmdbMovie } from '@/src/types';

const CACHE_PREFIX = 'sky.tmdb.';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

type TmdbSearchResult = {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  poster_path?: string | null;
};

type TmdbMovieDetails = TmdbSearchResult & {
  overview?: string;
  runtime?: number | null;
  backdrop_path?: string | null;
  genres?: { name: string }[];
  credits?: {
    crew?: { job?: string; name?: string }[];
  };
};

function envApiKey(): string {
  return process.env.EXPO_PUBLIC_TMDB_API_KEY ?? '';
}

export function resolveTmdbApiKey(storedKey: string | undefined): string {
  return (storedKey ?? '').trim() || envApiKey().trim();
}

function cacheKey(title: string, year: string | null): string {
  return `${CACHE_PREFIX}${normalizeName(title)}:${year ?? ''}`;
}

async function tmdbGet<T>(path: string, apiKey: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set('language', 'pt-BR');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (apiKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${apiKey}`;
  } else {
    url.searchParams.set('api_key', apiKey);
  }

  const response = await fetch(url.toString(), { headers });
  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Chave do TMDB inválida.' : `TMDB indisponível (${response.status}).`);
  }
  return (await response.json()) as T;
}

function scoreResult(query: string, year: string | null, item: TmdbSearchResult): number {
  const title = normalizeName(item.title ?? '');
  const original = normalizeName(item.original_title ?? '');
  const wanted = normalizeName(query);
  let score = 0;
  if (title === wanted || original === wanted) score += 50;
  else if (title.includes(wanted) || wanted.includes(title) || original.includes(wanted)) score += 25;
  if (year && item.release_date?.startsWith(year)) score += 20;
  score += Math.min(item.vote_count ?? 0, 200) / 50;
  return score;
}

function mapMovie(details: TmdbMovieDetails): TmdbMovie {
  const director = details.credits?.crew?.find((person) => person.job === 'Director')?.name ?? null;
  return {
    id: details.id,
    title: details.title || details.original_title || 'Filme',
    originalTitle: details.original_title || details.title || '',
    overview: details.overview?.trim() || '',
    year: details.release_date ? details.release_date.slice(0, 4) : null,
    runtime: details.runtime ?? null,
    voteAverage: details.vote_average ?? 0,
    voteCount: details.vote_count ?? 0,
    genres: (details.genres ?? []).map((genre) => genre.name),
    posterUrl: details.poster_path ? `${IMAGE_BASE}/w342${details.poster_path}` : null,
    backdropUrl: details.backdrop_path ? `${IMAGE_BASE}/w780${details.backdrop_path}` : null,
    director,
  };
}

export async function fetchTmdbMovie(programme: Programme, apiKey: string): Promise<TmdbMovie | null> {
  if (!apiKey) return null;

  const title = cleanMovieTitle(programme.title);
  const year = extractMovieYear(programme);
  const key = cacheKey(title, year);

  try {
    const cached = await AsyncStorage.getItem(key);
    if (cached) return JSON.parse(cached) as TmdbMovie;
  } catch {
    // Ignore cache read errors and hit the network.
  }

  const search = await tmdbGet<{ results?: TmdbSearchResult[] }>('/search/movie', apiKey, {
    query: title,
    include_adult: 'false',
    region: 'BR',
    ...(year ? { year } : {}),
  });

  const ranked = [...(search.results ?? [])].sort((a, b) => scoreResult(title, year, b) - scoreResult(title, year, a));
  const best = ranked[0];
  if (!best) return null;

  const details = await tmdbGet<TmdbMovieDetails>(`/movie/${best.id}`, apiKey, {
    append_to_response: 'credits',
  });
  const movie = mapMovie(details);

  try {
    await AsyncStorage.setItem(key, JSON.stringify(movie));
  } catch {
    // Cache is best-effort.
  }

  return movie;
}
