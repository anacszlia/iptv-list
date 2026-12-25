import { Image } from 'expo-image';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import type { TmdbMovie } from '@/src/types';

type Props = {
  movie: TmdbMovie | null;
  loading: boolean;
  error: string | null;
  hasKey: boolean;
};

export function TmdbPanel({ movie, loading, error, hasKey }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];

  if (!hasKey) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.title}>TMDB</Text>
        <Text style={{ color: colors.muted }}>
          Cadastre a chave gratuita do TMDB em Ajustes para ver nota, pôster, elenco técnico e sinopse.
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ActivityIndicator color={colors.tint} />
        <Text style={{ color: colors.muted }}>Buscando dados do filme no TMDB…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.title}>TMDB</Text>
        <Text style={{ color: colors.muted }}>{error}</Text>
      </View>
    );
  }

  if (!movie) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.title}>TMDB</Text>
        <Text style={{ color: colors.muted }}>Não encontrei este filme no TMDB.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.row}>
        {movie.posterUrl ? (
          <Image source={movie.posterUrl} style={styles.poster} contentFit="cover" />
        ) : (
          <View style={[styles.poster, { backgroundColor: colors.border }]} />
        )}
        <View style={styles.meta}>
          <Text style={styles.title}>{movie.title}</Text>
          {movie.originalTitle && movie.originalTitle !== movie.title ? (
            <Text style={{ color: colors.muted }}>{movie.originalTitle}</Text>
          ) : null}
          <Text style={[styles.score, { color: colors.tint }]}>
            {movie.voteAverage.toFixed(1)} / 10
          </Text>
          <Text style={{ color: colors.muted }}>
            {movie.voteCount} votos no TMDB
            {movie.year ? ` · ${movie.year}` : ''}
            {movie.runtime ? ` · ${movie.runtime} min` : ''}
          </Text>
          {movie.genres.length ? <Text style={{ color: colors.muted }}>{movie.genres.join(' · ')}</Text> : null}
          {movie.director ? <Text style={{ color: colors.muted }}>Direção: {movie.director}</Text> : null}
        </View>
      </View>
      {movie.overview ? <Text style={styles.overview}>{movie.overview}</Text> : null}
      <Text style={[styles.credit, { color: colors.muted }]}>
        Dados e avaliação fornecidos pelo TMDB. Este app não é endossado pelo TMDB.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  poster: { width: 96, height: 144, borderRadius: 10 },
  meta: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: '800' },
  score: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  overview: { fontSize: 15, lineHeight: 22 },
  credit: { fontSize: 11 },
});
