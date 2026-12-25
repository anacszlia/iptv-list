import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Text } from '@/components/Themed';
import { ProgressBar } from '@/components/ProgressBar';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useTmdbMovie } from '@/src/hooks/useTmdbMovie';
import { isMovieProgramme } from '@/src/lib/movie-title';
import { formatTime } from '@/src/lib/time';
import type { NowNext, ResolvedChannel } from '@/src/types';

type Props = {
  channel: ResolvedChannel;
  slot: NowNext;
  favorite?: boolean;
};

export function ChannelNowCard({ channel, slot, favorite }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const current = slot.now;
  const movieLookup = isMovieProgramme(channel, current);
  const { movie } = useTmdbMovie(current, movieLookup);

  return (
    <Pressable
      onPress={() => router.push(`/canal/${channel.id}`)}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.header}>
          <View style={[styles.number, { backgroundColor: colors.tint }]}>
            <Text style={styles.numberText}>{channel.number}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.channelName}>{channel.name}</Text>
            <Text style={[styles.meta, { color: colors.muted }]}>
              {current ? `${formatTime(current.start)} · agora` : 'Sem informação'}
            </Text>
          </View>
          {favorite ? <Text style={{ color: colors.tint }}>★</Text> : null}
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {current?.title ?? 'Sem informação de programação'}
        </Text>
        {movie ? (
          <Text style={[styles.rating, { color: colors.tint }]}>
            TMDB {movie.voteAverage.toFixed(1)} · {movie.voteCount} votos
            {movie.year ? ` · ${movie.year}` : ''}
          </Text>
        ) : null}
        {current ? <ProgressBar progress={slot.progress} /> : null}
        <Text style={[styles.next, { color: colors.muted }]} numberOfLines={1}>
          {slot.next ? `A seguir: ${slot.next.title} · ${formatTime(slot.next.start)}` : 'Sem próximo programa na grade'}
        </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  number: {
    minWidth: 46,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  numberText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
  },
  headerText: {
    flex: 1,
  },
  channelName: {
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
  },
  next: {
    fontSize: 13,
  },
});
