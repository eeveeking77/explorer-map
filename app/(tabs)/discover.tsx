import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAppData } from '@/data/AppDataProvider';
import { AppText, Button, Card, Screen, colors, radius, spacing } from '@/ui';

/**
 * Milestones 4–7 (preference cards, constraints, scoring, compare) land
 * here. For now it shows what the recommender will start from, so the
 * personalization is visible and grounded in the user's own data.
 */
export default function DiscoverScreen() {
  const router = useRouter();
  const { state } = useAppData();
  const top = state.photoImport?.neighborhoods.slice(0, 6) ?? [];

  return (
    <Screen scroll edges={['top']}>
      <AppText variant="title">Your weekend picks</AppText>

      {top.length > 0 ? (
        <Card>
          <AppText variant="heading">What we know so far</AppText>
          <AppText color={colors.textMuted}>You spend the most time in:</AppText>
          <View style={styles.chips}>
            {top.map((n) => (
              <View key={n.name} style={styles.chip}>
                <AppText variant="caption">
                  {n.name} · {n.photoCount}
                </AppText>
              </View>
            ))}
          </View>
          <AppText color={colors.textMuted}>
            Next, a few quick "this or that" questions will tell us what kind of outing you're in the mood for. Then
            we'll pick three NYC places you haven't explored yet.
          </AppText>
        </Card>
      ) : (
        <Card>
          <AppText variant="heading">Start with your map</AppText>
          <AppText color={colors.textMuted}>
            Recommendations are built from where you've already been. Import your photos first.
          </AppText>
          <Button title="Import photos" onPress={() => router.push('/onboarding/import')} />
        </Card>
      )}

      <Button title="Get my picks — coming in the next build" disabled onPress={() => {}} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
});
