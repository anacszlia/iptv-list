export type ChannelCategory =
  | 'abertos'
  | 'cortesia'
  | 'cultura'
  | 'documentarios'
  | 'esportes'
  | 'filmes'
  | 'infantil'
  | 'noticias'
  | 'publicos'
  | 'variedades';

export type MovieGroup = 'telecine' | 'hbo' | 'cinema' | 'series';

export type SkyChannelDef = {
  id: string;
  name: string;
  number: string;
  category: ChannelCategory;
  group?: MovieGroup;
  xmltvIds: string[];
  aliases: string[];
};

export type GuideChannel = {
  id: string;
  names: string[];
  icon?: string;
};

export type Programme = {
  channelId: string;
  start: number;
  stop: number;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  icon?: string;
};

export type GuideData = {
  source: string;
  fetchedAt: number;
  channels: GuideChannel[];
  programmes: Programme[];
};

export type ResolvedChannel = SkyChannelDef & {
  guideId: string | null;
  guideName: string | null;
  icon?: string;
};

export type NowNext = {
  now: Programme | null;
  next: Programme | null;
  progress: number;
};

export type FavoriteChannel = {
  channelId: string;
};

export type FavoriteProgramme = {
  key: string;
  channelId: string;
  start: number;
  title: string;
};

export type Reminder = {
  id: string;
  key: string;
  channelId: string;
  channelName: string;
  title: string;
  start: number;
  notifyAt: number;
  notificationId?: string;
  source?: 'manual' | 'team';
};

export type Settings = {
  leadMinutes: 5 | 10 | 15;
  askedPermission: boolean;
  favoriteTeamId: string | null;
  remindTeamMatches: boolean;
  tmdbApiKey: string;
};

export type TmdbMovie = {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  year: string | null;
  runtime: number | null;
  voteAverage: number;
  voteCount: number;
  genres: string[];
  posterUrl: string | null;
  backdropUrl: string | null;
  director: string | null;
};

export const MOVIE_GROUP_LABELS: Record<MovieGroup, string> = {
  telecine: 'Telecine',
  hbo: 'HBO',
  cinema: 'Cinema',
  series: 'Séries',
};

export const MOVIE_GROUP_ORDER: MovieGroup[] = ['telecine', 'hbo', 'cinema', 'series'];

export const CATEGORY_LABELS: Record<ChannelCategory, string> = {
  abertos: 'Abertos',
  cortesia: 'Cortesia',
  cultura: 'Cultura',
  documentarios: 'Documentários',
  esportes: 'Esportes',
  filmes: 'Filmes e séries',
  infantil: 'Infantil',
  noticias: 'Notícias',
  publicos: 'Públicos',
  variedades: 'Variedades',
};

export const CATEGORY_ORDER: ChannelCategory[] = [
  'abertos',
  'esportes',
  'filmes',
  'documentarios',
  'noticias',
  'infantil',
  'cultura',
  'variedades',
  'cortesia',
  'publicos',
];
