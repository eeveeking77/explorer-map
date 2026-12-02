import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';

import type { PhotoImportResult } from '@/core';
import { useAppData } from '@/data/AppDataProvider';
import { backupVisitsIfEnabled } from '@/lib/backup';
import type { ScanProgress } from '@/photos/PhotoMetadataSource';
import { runPhotoImport, runSampleImport, type ImportOutcome } from '@/photos/runPhotoImport';
import { AppText, Button, Card, Screen, StatRow, colors, spacing } from '@/ui';

type Phase =
  | { kind: 'idle' }
  | { kind: 'scanning'; progress: ScanProgress | null }
  | { kind: 'processing' }
  | { kind: 'denied'; canAskAgain: boolean }
  | { kind: 'done'; result: PhotoImportResult; limited: boolean }
  | { kind: 'error'; message: string };

export default function ImportScreen() {
  const router = useRouter();
  const { state, setPhotoImport, completeOnboarding, recordSync } = useAppData();
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const finish = (outcome: ImportOutcome) => {
    if (outcome.kind === 'cancelled') return setPhase({ kind: 'idle' });
    if (outcome.kind === 'denied') return setPhase({ kind: 'denied', canAskAgain: outcome.canAskAgain });
    setPhotoImport(outcome.result);
    setPhase({ kind: 'done', result: outcome.result, limited: outcome.limited });
    void backupVisitsIfEnabled(outcome.result.visits, state.settings.cloudBackup).then(
      (r) => r.attempted && recordSync(r.error),
    );
  };

  const start = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: 'scanning', progress: null });
    try {
      const outcome = await runPhotoImport({
        signal: controller.signal,
        onProgress: (progress) => setPhase({ kind: 'scanning', progress }),
        onProcessing: () => setPhase({ kind: 'processing' }),
      });
      // Ignore results from a scan that was superseded by a newer one.
      if (abortRef.current === controller) finish(outcome);
    } catch (e) {
      setPhase({ kind: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  };

  const goToMap = () => {
    completeOnboarding();
    router.replace('/map');
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText variant="title">Build your map from your photos</AppText>
        <AppText color={colors.textMuted}>
          We'll use the location and time attached to your photos to understand where you've been. Your photos never
          leave your phone — only their location and date are read, on this device.
        </AppText>
      </View>

      {phase.kind === 'idle' && (
        <View style={styles.actions}>
          <Button title="Import photos" onPress={start} />
          {__DEV__ && (
            <Button title="Use sample NYC photos (dev)" variant="secondary" onPress={() => finish(runSampleImport())} />
          )}
          <Button title="Not now" variant="ghost" onPress={goToMap} />
        </View>
      )}

      {phase.kind === 'scanning' && (
        <Card>
          <View style={styles.row}>
            <ActivityIndicator color={colors.primary} />
            <AppText variant="heading">Scanning your photos…</AppText>
          </View>
          {phase.progress && (
            <StatRow
              stats={[
                { label: `of ${phase.progress.total.toLocaleString('en-US')} scanned`, value: phase.progress.scanned },
                { label: 'with location', value: phase.progress.withLocation },
              ]}
            />
          )}
          <Button title="Cancel" variant="ghost" onPress={() => abortRef.current?.abort()} />
        </Card>
      )}

      {phase.kind === 'processing' && (
        <Card>
          <View style={styles.row}>
            <ActivityIndicator color={colors.primary} />
            <AppText variant="heading">Finding your NYC places…</AppText>
          </View>
        </Card>
      )}

      {phase.kind === 'denied' && (
        <Card>
          <AppText variant="heading">Photo access is off</AppText>
          <AppText color={colors.textMuted}>
            Your map is built from photo locations, so we need access to your library. You can still explore without
            it.
          </AppText>
          {phase.canAskAgain ? (
            <Button title="Try again" onPress={start} />
          ) : (
            <Button title="Open Settings" onPress={() => Linking.openSettings()} />
          )}
          <Button title="Continue without photos" variant="ghost" onPress={goToMap} />
        </Card>
      )}

      {phase.kind === 'error' && (
        <Card>
          <AppText variant="heading">Something went wrong</AppText>
          <AppText color={colors.textMuted}>{phase.message}</AppText>
          <Button title="Try again" onPress={start} />
        </Card>
      )}

      {phase.kind === 'done' && (
        <>
          <Card>
            <AppText variant="heading">Found</AppText>
            <StatRow
              stats={[
                { label: 'photos', value: phase.result.stats.scanned },
                { label: 'with location', value: phase.result.stats.withLocation },
                { label: 'NYC places', value: phase.result.stats.places },
              ]}
            />
            {phase.result.stats.places === 0 && (
              <AppText color={colors.textMuted}>
                We didn't find photos taken in NYC yet. Your map will fill in as you explore.
              </AppText>
            )}
            {phase.limited && (
              <AppText variant="caption" color={colors.textMuted}>
                You shared only some photos. Allow full access in Settings for a more complete map.
              </AppText>
            )}
          </Card>
          <Button title="See my map" onPress={goToMap} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xxxl },
  header: { gap: spacing.md },
  actions: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
