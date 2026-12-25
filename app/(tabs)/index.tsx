import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { CategoryChips } from '@/components/CategoryChips';
import { ChannelNowCard } from '@/components/ChannelNowCard';
import { MovieGroupChips } from '@/components/MovieGroupChips';
import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { groupMovieChannels } from '@/src/lib/movie-groups';
import { useApp } from '@/src/store/AppProvider';
import type { ChannelCategory, MovieGroup } from '@/src/types';

export default function AgoraScreen() {
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const [category, setCategory] = useState<ChannelCategory | 'todos'>('todos');
  const [movieGroup, setMovieGroup] = useState<MovieGroup | 'todos'>('todos');

  const data = useMemo(() => {
    const list = category === 'todos' ? app.channels : app.channels.filter((channel) => channel.category === category);
    return [...list].sort((a, b) => Number(a.number) - Number(b.number));
  }, [app.channels, category]);

  const movieSections = useMemo(
    () => groupMovieChannels(app.channels.filter((channel) => channel.category === 'filmes'), movieGroup),
    [app.channels, movieGroup],
  );

  if (app.loading && !app.updatedAt) {
    return <ScreenState loading />;
  }

  if (!app.updatedAt && app.error) {
    return <ScreenState error={app.error} onRetry={() => app.refresh(true)} />;
  }

  const refreshControl = (
    <RefreshControl refreshing={app.refreshing} onRefresh={() => app.refresh(true)} tintColor={colors.tint} />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>SKY Brasil</Text>
        <Text style={styles.title}>O que está passando agora</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {app.stale ? 'Grade em cache. ' : ''}
          Toque em um canal para ver a programação completa.
        </Text>
      </View>
      {app.error ? <Text style={[styles.banner, { color: colors.tint }]}>{app.error}</Text> : null}
      <CategoryChips
        value={category}
        onChange={(value) => {
          setCategory(value);
          setMovieGroup('todos');
        }}
      />
      {category === 'filmes' ? <MovieGroupChips value={movieGroup} onChange={setMovieGroup} /> : null}
      {category === 'filmes' ? (
        <ScrollView style={styles.flex} contentContainerStyle={styles.list} refreshControl={refreshControl}>
          {movieSections.map((section) => (
            <View key={section.group} style={styles.sectionBlock}>
              <Text style={[styles.section, { color: colors.muted }]}>{section.title}</Text>
              {section.data.map((item) => (
                <ChannelNowCard
                  key={item.id}
                  channel={item}
                  slot={app.getNowNext(item.id)}
                  favorite={app.isFavoriteChannel(item.id)}
                />
              ))}
            </View>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={refreshControl}
          renderItem={({ item }) => (
            <ChannelNowCard channel={item} slot={app.getNowNext(item.id)} favorite={app.isFavoriteChannel(item.id)} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  sectionBlock: { gap: 12 },
  hero: { paddingHorizontal: 16, paddingTop: 12, gap: 4 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1, color: '#E10600' },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 14 },
  banner: { paddingHorizontal: 16, paddingTop: 8, fontWeight: '600' },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  section: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 4,
  },
});
