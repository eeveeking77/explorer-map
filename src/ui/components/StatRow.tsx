import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '../theme';
import { AppText } from './AppText';

export type Stat = { label: string; value: number | string };

const format = (v: number | string) => (typeof v === 'number' ? v.toLocaleString('en-US') : v);

export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <View style={styles.row}>
      {stats.map((s) => (
        <View key={s.label} style={styles.stat} accessible accessibilityLabel={`${format(s.value)} ${s.label}`}>
          <AppText variant="stat">{format(s.value)}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {s.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.lg },
  stat: { flex: 1 },
});
