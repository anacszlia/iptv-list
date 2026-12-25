import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { formatTime, programmeKey } from '@/src/lib/time';
import { useApp } from '@/src/store/AppProvider';

export default function BuscaScreen() {
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];

    const items: {
      key: string;
      channelId: string;
      channelName: string;
      number: string;
      title: string;
      start: number;
      category?: string;
    }[] = [];

    for (const channel of app.channels) {
      const programmes = app.getProgrammes(channel.id);
      const channelHit = channel.name.toLowerCase().includes(term) || channel.number.includes(term);
      for (const programme of programmes) {
        const haystack = `${programme.title} ${programme.subtitle ?? ''} ${programme.category ?? ''} ${channel.name}`.toLowerCase();
        if (channelHit || haystack.includes(term)) {
          items.push({
            key: programmeKey(channel.id, programme.start),
            channelId: channel.id,
            channelName: channel.name,
            number: channel.number,
            title: programme.title,
            start: programme.start,
            category: programme.category,
          });
        }
      }
    }

    return items.sort((a, b) => a.start - b.start).slice(0, 80);
  }, [app, query]);

  if (app.loading && !app.updatedAt) return <ScreenState loading />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar programa, canal ou categoria"
        placeholderTextColor={colors.muted}
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
      />
      <FlatList
        data={results}
        keyExtractor={(item) => item.key}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.muted }]}>
            {query.trim().length < 2 ? 'Digite pelo menos 2 letras.' : 'Nenhum resultado na grade atual.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/programa?channelId=${encodeURIComponent(item.channelId)}&start=${item.start}`)}
            style={[styles.row, { borderColor: colors.border }]}>
              <Text style={[styles.number, { color: colors.tint }]}>{item.number}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={{ color: colors.muted }}>
                  {item.channelName} · {formatTime(item.start)}
                  {item.category ? ` · ${item.category}` : ''}
                </Text>
              </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  input: {
    margin: 16,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  empty: { textAlign: 'center', marginTop: 32, paddingHorizontal: 24 },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: { width: 42, fontWeight: '800' },
  title: { fontSize: 15, fontWeight: '700' },
});
