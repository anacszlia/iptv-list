import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ChannelNowCard } from '@/components/ChannelNowCard';
import { ScreenState } from '@/components/ScreenState';
import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { getTeamById } from '@/src/lib/football';
import { formatDay, formatTime } from '@/src/lib/time';
import { useApp } from '@/src/store/AppProvider';

export default function FavoritosScreen() {
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const favoriteChannels = app.channels.filter((channel) => app.favoriteChannelIds.includes(channel.id));
  const team = getTeamById(app.settings.favoriteTeamId);

  if (app.loading && !app.updatedAt) return <ScreenState loading />;

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      data={favoriteChannels}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.section}>Meu time</Text>
          {team ? (
            <>
              <Text style={{ color: colors.muted }}>
                Programação de {team.name} na grade atual. Os jogos ficam salvos aqui enquanto o time estiver favoritado.
              </Text>
              {app.teamProgrammes.length === 0 ? (
                <Text style={{ color: colors.muted }}>Nenhum jogo de {team.name} encontrado nos próximos horários.</Text>
              ) : (
                app.teamProgrammes.map((item) => {
                  const live = item.programme.start <= app.now && app.now < item.programme.stop;
                  return (
                    <Pressable
                      key={`${item.channel.id}-${item.programme.start}`}
                      onPress={() =>
                        router.push(
                          `/programa?channelId=${encodeURIComponent(item.channel.id)}&start=${item.programme.start}`,
                        )
                      }
                      style={[styles.saved, { backgroundColor: colors.card, borderColor: colors.border }]}>
                      <Text style={styles.savedTitle}>{item.programme.title}</Text>
                      <Text style={{ color: colors.muted }}>
                        {item.channel.number} · {item.channel.name} · {formatDay(item.programme.start)} ·{' '}
                        {formatTime(item.programme.start)}
                        {live ? ' · AO VIVO' : ''}
                      </Text>
                    </Pressable>
                  );
                })
              )}
            </>
          ) : (
            <>
              <Text style={{ color: colors.muted }}>Escolha o seu time para acompanhar e favoritar os jogos.</Text>
              <Pressable
                onPress={() => router.push('/ajustes')}
                style={[styles.button, { backgroundColor: colors.tint }]}>
                <Text style={styles.buttonText}>Escolher time</Text>
              </Pressable>
            </>
          )}

          <Text style={[styles.section, { marginTop: 12 }]}>Canais favoritos</Text>
          {favoriteChannels.length === 0 ? (
            <Text style={{ color: colors.muted }}>Marque um canal com a estrela na tela do canal.</Text>
          ) : null}
        </View>
      }
      renderItem={({ item }) => <ChannelNowCard channel={item} slot={app.getNowNext(item.id)} favorite />}
      ListFooterComponent={
        <View style={styles.footer}>
          <Text style={styles.section}>Programas salvos</Text>
          {app.favoriteProgrammes.length === 0 ? (
            <Text style={{ color: colors.muted }}>Salve um programa na tela de detalhes.</Text>
          ) : (
            app.favoriteProgrammes.map((item) => {
              const channel = app.getChannel(item.channelId);
              return (
                <Pressable
                  key={item.key}
                  onPress={() =>
                    router.push(`/programa?channelId=${encodeURIComponent(item.channelId)}&start=${item.start}`)
                  }
                  style={[styles.saved, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={styles.savedTitle}>{item.title}</Text>
                  <Text style={{ color: colors.muted }}>
                    {channel?.name ?? 'Canal'} · {formatTime(item.start)}
                  </Text>
                </Pressable>
              );
            })
          )}

          <Text style={[styles.section, { marginTop: 20 }]}>Lembretes</Text>
          {app.reminders.length === 0 ? (
            <Text style={{ color: colors.muted }}>Nenhum lembrete agendado.</Text>
          ) : (
            app.reminders
              .slice()
              .sort((a, b) => a.start - b.start)
              .map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    router.push(`/programa?channelId=${encodeURIComponent(item.channelId)}&start=${item.start}`)
                  }
                  style={[styles.saved, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={styles.savedTitle}>{item.title}</Text>
                  <Text style={{ color: colors.muted }}>
                    {item.channelName} · aviso às {formatTime(item.notifyAt)}
                    {item.source === 'team' ? ' · jogo do time' : ''}
                  </Text>
                </Pressable>
              ))
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 4 },
  footer: { gap: 10, marginTop: 12 },
  section: { fontSize: 18, fontWeight: '800' },
  saved: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
  savedTitle: { fontWeight: '700', fontSize: 15 },
  button: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
