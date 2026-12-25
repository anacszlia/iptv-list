import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { CategoryChips } from '@/components/CategoryChips';
import { MovieGroupChips } from '@/components/MovieGroupChips';
import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { groupMovieChannels } from '@/src/lib/movie-groups';
import { formatTime } from '@/src/lib/time';
import { useApp } from '@/src/store/AppProvider';
import type { ChannelCategory, MovieGroup, ResolvedChannel } from '@/src/types';

export default function GradeScreen() {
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

  if (app.loading && !app.updatedAt) return <ScreenState loading />;
  if (!app.updatedAt && app.error) return <ScreenState error={app.error} onRetry={() => app.refresh(true)} />;

  const refreshControl = (
    <RefreshControl refreshing={app.refreshing} onRefresh={() => app.refresh(true)} tintColor={colors.tint} />
  );

  const renderRow = (item: ResolvedChannel) => {
    const slot = app.getNowNext(item.id);
    return (
      <Pressable
        onPress={() => router.push(`/canal/${item.id}`)}
        style={[styles.row, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.number, { color: colors.tint }]}>{item.number}</Text>
        <View style={styles.body}>
          <Text style={styles.name}>{item.name}</Text>
          <Text numberOfLines={1} style={{ color: colors.muted }}>
            {slot.now ? `${formatTime(slot.now.start)}  ${slot.now.title}` : 'Sem informação'}
          </Text>
          <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12 }}>
            {slot.next ? `Depois: ${formatTime(slot.next.start)}  ${slot.next.title}` : ' '}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CategoryChips
        value={category}
        onChange={(value) => {
          setCategory(value);
          setMovieGroup('todos');
        }}
      />
      {category === 'filmes' ? <MovieGroupChips value={movieGroup} onChange={setMovieGroup} /> : null}
      {category === 'filmes' ? (
        <ScrollView style={styles.flex} refreshControl={refreshControl}>
          {movieSections.map((section) => (
            <View key={section.group}>
              <View style={[styles.sectionWrap, { backgroundColor: colors.background }]}>
                <Text style={[styles.section, { color: colors.muted }]}>{section.title}</Text>
              </View>
              {section.data.map((item) => (
                <View key={item.id}>{renderRow(item)}</View>
              ))}
            </View>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          refreshControl={refreshControl}
          renderItem={({ item }) => renderRow(item)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  number: { width: 42, fontWeight: '800' },
  body: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700' },
  sectionWrap: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  section: { fontSize: 13, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
});
