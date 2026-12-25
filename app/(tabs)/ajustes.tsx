import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { FOOTBALL_TEAMS } from '@/src/data/football-teams';
import { getPermissionStatus } from '@/src/notifications/reminders';
import { useApp } from '@/src/store/AppProvider';
import type { Settings } from '@/src/types';

const OPTIONS: Settings['leadMinutes'][] = [5, 10, 15];

export default function AjustesScreen() {
  const app = useApp();
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const [permission, setPermission] = useState('undetermined');
  const [tmdbKey, setTmdbKey] = useState('');

  useEffect(() => {
    getPermissionStatus().then(setPermission).catch(() => setPermission('undetermined'));
  }, [app.settings.askedPermission]);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Meu time</Text>
      <Text style={{ color: colors.muted }}>
        Os jogos do time escolhido aparecem em Favoritos. Você também pode receber aviso antes de cada partida.
      </Text>
      <View style={styles.wrap}>
        {FOOTBALL_TEAMS.map((team) => {
          const selected = app.settings.favoriteTeamId === team.id;
          return (
            <Pressable
              key={team.id}
              onPress={() => app.setFavoriteTeam(selected ? null : team.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.tint : colors.card,
                  borderColor: selected ? colors.tint : colors.border,
                },
              ]}>
              <Text style={{ color: selected ? '#fff' : colors.text, fontWeight: '700' }}>{team.name}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={async () => {
          try {
            await app.setRemindTeamMatches(!app.settings.remindTeamMatches);
          } catch (error) {
            Alert.alert('Jogos do time', error instanceof Error ? error.message : 'Não foi possível atualizar os avisos.');
          }
        }}
        style={[
          styles.chip,
          {
            alignSelf: 'flex-start',
            backgroundColor: app.settings.remindTeamMatches ? colors.tint : colors.card,
            borderColor: app.settings.remindTeamMatches ? colors.tint : colors.border,
          },
        ]}>
        <Text style={{ color: app.settings.remindTeamMatches ? '#fff' : colors.text, fontWeight: '700' }}>
          {app.settings.remindTeamMatches ? 'Avisos dos jogos ligados' : 'Avisar jogos do meu time'}
        </Text>
      </Pressable>

      <Text style={styles.title}>TMDB</Text>
      <Text style={{ color: colors.muted }}>
        A chave gratuita fica em themoviedb.org, na área de API. Ela é usada só neste aparelho para buscar nota, pôster e
        ficha de cada filme.
      </Text>
      {app.settings.tmdbApiKey ? (
        <Text style={{ color: colors.muted }}>Já existe uma chave salva neste aparelho.</Text>
      ) : null}
      <TextInput
        value={tmdbKey}
        onChangeText={setTmdbKey}
        placeholder={app.settings.tmdbApiKey ? 'Cole uma nova chave para substituir' : 'Cole a chave ou o token de leitura'}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
      />
      <Pressable
        onPress={() => app.setTmdbApiKey(tmdbKey)}
        style={[styles.button, { backgroundColor: colors.tint }]}>
        <Text style={styles.buttonText}>Salvar chave do TMDB</Text>
      </Pressable>

      <Text style={styles.title}>Lembretes</Text>
      <Text style={{ color: colors.muted }}>
        O aviso chega alguns minutos antes do programa começar, mesmo com o app fechado.
      </Text>

      <View style={styles.row}>
        {OPTIONS.map((minutes) => {
          const selected = app.settings.leadMinutes === minutes;
          return (
            <Pressable
              key={minutes}
              onPress={() => app.updateLeadMinutes(minutes)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.tint : colors.card,
                  borderColor: selected ? colors.tint : colors.border,
                },
              ]}>
              <Text style={{ color: selected ? '#fff' : colors.text, fontWeight: '700' }}>{minutes} min</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.cardTitle}>Notificações</Text>
        <Text style={{ color: colors.muted }}>
          Status: {permission === 'granted' ? 'permitidas' : 'desativadas ou ainda não pedidas'}
        </Text>
        <Pressable
          onPress={async () => {
            const granted = await app.askPermission();
            setPermission(granted ? 'granted' : 'denied');
          }}
          style={[styles.button, { backgroundColor: colors.tint }]}>
          <Text style={styles.buttonText}>Pedir permissão</Text>
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.cardTitle}>Grade</Text>
        <Text style={{ color: colors.muted }}>
          Fonte: {app.source ?? 'ainda não carregada'}
          {app.updatedAt ? ` · atualizada ${new Date(app.updatedAt).toLocaleString('pt-BR')}` : ''}
        </Text>
        <Text style={{ color: colors.muted }}>
          A SKY não oferece API pública. O app usa um guia XMLTV público e calcula o que está no ar pelo horário.
        </Text>
        <Pressable onPress={() => app.refresh(true)} style={[styles.button, { backgroundColor: colors.tint }]}>
          <Text style={styles.buttonText}>Atualizar agora</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 8 },
  row: { flexDirection: 'row', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  button: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
});
