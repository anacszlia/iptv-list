import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { ProgrammeRow } from '@/components/ProgrammeRow';
import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { programmesForDay } from '@/src/lib/now';
import { useApp } from '@/src/store/AppProvider';

export default function CanalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const channel = app.getChannel(String(id));
  const programmes = programmesForDay(app.getProgrammes(String(id)), app.now);

  if (!channel) {
    return <ScreenState empty="Canal não encontrado." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: channel.name }} />
      <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.number, { color: colors.tint }]}>Canal {channel.number}</Text>
        <Text style={styles.name}>{channel.name}</Text>
        <Text style={{ color: colors.muted }}>
          {channel.guideId ? `Guia: ${channel.guideName}` : 'Sem informação neste guia público'}
        </Text>
        <Pressable
          onPress={() => app.toggleFavoriteChannel(channel.id)}
          style={[styles.button, { backgroundColor: colors.tint }]}>
          <Text style={styles.buttonText}>
            {app.isFavoriteChannel(channel.id) ? 'Remover dos favoritos' : 'Favoritar canal'}
          </Text>
        </Pressable>
      </View>
      <FlatList
        data={programmes}
        keyExtractor={(item) => `${item.channelId}-${item.start}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<ScreenState empty="Sem informação de programação para hoje." />}
        renderItem={({ item }) => (
          <ProgrammeRow
            channelId={channel.id}
            programme={item}
            live={item.start <= app.now && app.now < item.stop}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { margin: 16, padding: 16, borderRadius: 16, borderWidth: 1, gap: 6 },
  number: { fontWeight: '800' },
  name: { fontSize: 24, fontWeight: '800' },
  button: { alignSelf: 'flex-start', marginTop: 8, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
});
