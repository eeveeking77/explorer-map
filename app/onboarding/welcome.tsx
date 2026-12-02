import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAppData } from '@/data/AppDataProvider';
import { AppText, Button, Screen, colors, spacing } from '@/ui';

export default function WelcomeScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAppData();

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.hero}>
        <AppText variant="display">Your city.{'\n'}Your map.{'\n'}Your next adventure.</AppText>
        <AppText color={colors.textMuted}>
          Import your photos to build your personal map, then we'll help you discover places you haven't explored
          yet.
        </AppText>
      </View>

      <View style={styles.actions}>
        <Button title="Build my map" onPress={() => router.push('/onboarding/import')} />
        <Button
          title="Skip for now"
          variant="ghost"
          onPress={() => {
            completeOnboarding();
            router.replace('/map');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'space-between' },
  hero: { gap: spacing.lg, marginTop: spacing.xxxl },
  actions: { gap: spacing.sm },
});
