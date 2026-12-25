import { StyleSheet, View } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export function ProgressBar({ progress }: { progress: number }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];

  return (
    <View style={[styles.track, { backgroundColor: colors.border }]}>
      <View style={[styles.fill, { width: `${Math.round(progress * 100)}%`, backgroundColor: colors.tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
