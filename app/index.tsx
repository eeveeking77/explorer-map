import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAppData } from '@/data/AppDataProvider';
import { colors } from '@/ui';

/** Decides where a launch lands: onboarding the first time, the map after. */
export default function Index() {
  const { hydrated, state } = useAppData();

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={state.hasOnboarded ? '/map' : '/onboarding/welcome'} />;
}
