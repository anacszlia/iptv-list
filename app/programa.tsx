import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import { TmdbPanel } from '@/components/TmdbPanel';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useTmdbMovie } from '@/src/hooks/useTmdbMovie';
import { isMovieProgramme } from '@/src/lib/movie-title';
import { formatDay, formatRange } from '@/src/lib/time';
import { useApp } from '@/src/store/AppProvider';

export default function ProgramaScreen() {
  const params = useLocalSearchParams<{ channelId: string; start: string }>();
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const channelId = String(params.channelId ?? '');
  const start = Number(params.start);
  const channel = app.getChannel(channelId);
  const programme = app.findProgramme(channelId, start);
  const [busy, setBusy] = useState(false);
  const movieLookup = Boolean(channel && programme && isMovieProgramme(channel, programme));
  const tmdb = useTmdbMovie(programme, movieLookup);

  if (!channel || !programme) {
    return <ScreenState empty="Programa não encontrado na grade atual." />;
  }

  const live = programme.start <= app.now && app.now < programme.stop;
  const reminderOn = app.hasReminder(channel.id, programme.start);
  const favoriteOn = app.isFavoriteProgramme(channel.id, programme.start);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: programme.title }} />
      <Text style={[styles.kicker, { color: colors.tint }]}>
        {channel.number} · {channel.name}
        {live ? ' · AO VIVO' : ''}
      </Text>
      <Text style={styles.title}>{programme.title}</Text>
      {programme.subtitle ? <Text style={styles.subtitle}>{programme.subtitle}</Text> : null}
      <Text style={{ color: colors.muted }}>
        {formatDay(programme.start)} · {formatRange(programme.start, programme.stop)}
      </Text>
      {programme.category ? <Text style={{ color: colors.muted }}>{programme.category}</Text> : null}
      <Text style={styles.description}>
        {programme.description ?? 'Este guia público não trouxe a sinopse deste programa.'}
      </Text>
      {movieLookup ? <TmdbPanel {...tmdb} /> : null}

      <View style={styles.actions}>
        <Pressable
          onPress={() => app.toggleFavoriteProgramme(channel.id, programme)}
          style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={{ fontWeight: '700' }}>{favoriteOn ? 'Remover dos salvos' : 'Salvar programa'}</Text>
        </Pressable>
        <Pressable
          disabled={busy || programme.start <= app.now}
          onPress={async () => {
            try {
              setBusy(true);
              await app.toggleReminder(channel, programme);
            } catch (error) {
              Alert.alert('Lembrete', error instanceof Error ? error.message : 'Não foi possível agendar.');
            } finally {
              setBusy(false);
            }
          }}
          style={[
            styles.button,
            {
              backgroundColor: programme.start <= app.now ? colors.border : colors.tint,
              borderColor: programme.start <= app.now ? colors.border : colors.tint,
            },
          ]}>
          <Text style={{ color: programme.start <= app.now ? colors.muted : '#fff', fontWeight: '700' }}>
            {programme.start <= app.now
              ? 'Programa já começou'
              : reminderOn
                ? 'Cancelar lembrete'
                : `Lembrar ${app.settings.leadMinutes} min antes`}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10, paddingBottom: 40 },
  kicker: { fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 16, fontWeight: '600' },
  description: { fontSize: 16, lineHeight: 24, marginTop: 8 },
  actions: { gap: 10, marginTop: 12 },
  button: { borderWidth: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
});
