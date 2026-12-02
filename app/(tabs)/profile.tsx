import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';

import { useAppData } from '@/data/AppDataProvider';
import { backupVisitsIfEnabled } from '@/lib/backup';
import { isSupabaseConfigured } from '@/lib/supabase';
import { deleteRemoteData } from '@/lib/visitSync';
import { AppText, Button, Card, Screen, StatRow, colors, spacing } from '@/ui';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function ProfileScreen() {
  const router = useRouter();
  const { state, setCloudBackup, recordSync, clearAllLocalData } = useAppData();
  const [busy, setBusy] = useState(false);
  const photoImport = state.photoImport;

  const toggleBackup = async (enabled: boolean) => {
    setCloudBackup(enabled);
    if (enabled && photoImport) {
      const r = await backupVisitsIfEnabled(photoImport.visits, true);
      if (r.attempted) recordSync(r.error);
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete all your data?',
      'This removes your imported places, visits and settings from this phone' +
        (isSupabaseConfigured ? ' and from the cloud' : '') +
        '. Your photos are not touched. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await deleteRemoteData();
            } catch (e) {
              Alert.alert('Cloud data not deleted', e instanceof Error ? e.message : String(e));
              setBusy(false);
              return;
            }
            await clearAllLocalData();
            setBusy(false);
            router.replace('/onboarding/welcome');
          },
        },
      ],
    );

  return (
    <Screen scroll edges={['top']}>
      <AppText variant="title">Profile</AppText>

      <Card>
        <AppText variant="heading">Imported data</AppText>
        {photoImport ? (
          <>
            <StatRow
              stats={[
                { label: 'photos scanned', value: photoImport.stats.scanned },
                { label: 'NYC photos', value: photoImport.stats.inNyc },
                { label: 'visits', value: photoImport.visits.length },
              ]}
            />
            <AppText variant="caption" color={colors.textMuted}>
              Last import {formatDate(photoImport.importedAt)}
            </AppText>
          </>
        ) : (
          <AppText color={colors.textMuted}>Nothing imported yet.</AppText>
        )}
        <Button
          title={photoImport ? 'Re-import photos' : 'Import photos'}
          variant="secondary"
          onPress={() => router.push('/onboarding/import')}
        />
      </Card>

      <Card>
        <AppText variant="heading">Preferences</AppText>
        <AppText color={colors.textMuted}>Not set yet. You'll answer a few quick questions before your first picks.</AppText>
      </Card>

      <Card>
        <AppText variant="heading">Tracking</AppText>
        <AppText color={colors.textMuted}>Off. Background tracking for outings arrives in a later build, and will always be opt-in.</AppText>
      </Card>

      <Card>
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <AppText variant="heading">Cloud backup</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {isSupabaseConfigured
                ? 'Back up your visits (approximate location and time). Photos are never uploaded.'
                : 'Not available in this build (no Supabase project configured).'}
            </AppText>
          </View>
          <Switch
            value={state.settings.cloudBackup}
            onValueChange={toggleBackup}
            disabled={!isSupabaseConfigured}
            trackColor={{ true: colors.primary }}
          />
        </View>
        {state.lastSync && (
          <AppText variant="caption" color={state.lastSync.error ? colors.danger : colors.textMuted}>
            {state.lastSync.error ? `Last backup failed: ${state.lastSync.error}` : `Last backup ${formatDate(state.lastSync.at)}`}
          </AppText>
        )}
      </Card>

      <Card>
        <AppText variant="heading">Privacy</AppText>
        <AppText color={colors.textMuted}>
          • We read only the location and date of your photos, on this phone.{'\n'}• Photos are never uploaded.{'\n'}•
          Your map is stored on this device unless you turn on cloud backup.{'\n'}• Nothing is shared or public.
        </AppText>
      </Card>

      <Button title="Delete all my data" variant="danger" loading={busy} onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xs },
});
