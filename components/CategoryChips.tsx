import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { CATEGORY_LABELS, CATEGORY_ORDER, type ChannelCategory } from '@/src/types';

const ALL = 'todos';

type Props = {
  value: ChannelCategory | typeof ALL;
  onChange: (value: ChannelCategory | typeof ALL) => void;
};

export function CategoryChips({ value, onChange }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme];
  const options: (ChannelCategory | typeof ALL)[] = [ALL, ...CATEGORY_ORDER];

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
              {option === ALL ? 'Todos' : CATEGORY_LABELS[option]}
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
    maxHeight: 56,
  },
  row: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
