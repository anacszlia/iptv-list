import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { MOVIE_GROUP_LABELS, MOVIE_GROUP_ORDER, type MovieGroup } from '@/src/types';

const ALL = 'todos';

type Props = {
  value: MovieGroup | typeof ALL;
  onChange: (value: MovieGroup | typeof ALL) => void;
};

export function MovieGroupChips({ value, onChange }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const options: (MovieGroup | typeof ALL)[] = [ALL, ...MOVIE_GROUP_ORDER];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? colors.tint : colors.card,
                borderColor: selected ? colors.tint : colors.border,
              },
            ]}>
            <Text style={{ color: selected ? '#fff' : colors.text, fontWeight: '700', fontSize: 13 }}>
              {option === ALL ? 'Todos os filmes' : MOVIE_GROUP_LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: {
    flexGrow: 0,
    maxHeight: 52,
  },
  row: {
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
    alignItems: 'center',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});
