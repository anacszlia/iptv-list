import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { formatRange } from '@/src/lib/time';
import type { Programme } from '@/src/types';

type Props = {
  channelId: string;
  programme: Programme;
  live?: boolean;
};

export function ProgrammeRow({ channelId, programme, live }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];

  return (
    <Pressable
      onPress={() => router.push(`/programa?channelId=${encodeURIComponent(channelId)}&start=${programme.start}`)}
      style={[styles.row, { borderColor: colors.border, backgroundColor: live ? colors.card : 'transparent' }]}>
        <Text style={[styles.time, { color: live ? colors.tint : colors.muted }]}>{formatRange(programme.start, programme.stop)}</Text>
        <View style={styles.body}>
          <Text style={styles.title}>{programme.title}</Text>
          {programme.subtitle ? (
            <Text style={[styles.subtitle, { color: colors.muted }]} numberOfLines={1}>
              {programme.subtitle}
            </Text>
          ) : null}
        </View>
        {live ? <Text style={[styles.live, { color: colors.tint }]}>AO VIVO</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  time: {
    width: 92,
    fontSize: 12,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
  },
  live: {
    fontSize: 11,
    fontWeight: '800',
  },
});
