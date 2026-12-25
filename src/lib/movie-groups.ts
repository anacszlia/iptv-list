import { MOVIE_GROUP_LABELS, MOVIE_GROUP_ORDER, type MovieGroup, type ResolvedChannel } from '@/src/types';

export type MovieSection = {
  title: string;
  group: MovieGroup;
  data: ResolvedChannel[];
};

export function groupMovieChannels(channels: ResolvedChannel[], group?: MovieGroup | 'todos'): MovieSection[] {
  return MOVIE_GROUP_ORDER.filter((item) => !group || group === 'todos' || item === group)
    .map((item) => ({
      title: MOVIE_GROUP_LABELS[item],
      group: item,
      data: channels
        .filter((channel) => channel.group === item)
        .sort((a, b) => Number(a.number) - Number(b.number)),
    }))
    .filter((section) => section.data.length > 0);
}
