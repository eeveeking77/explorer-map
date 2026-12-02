import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { describeCluster, NYC_DEFAULT_REGION, regionForPoints, toVisitedAreas, toVisitedPlaces } from '@/core';
import { useAppData } from '@/data/AppDataProvider';
import { useForegroundLocation } from '@/location/useForegroundLocation';
import { PersonalMap, type PersonalMapHandle } from '@/map/PersonalMap';
import { AppText, Button, Card, StatRow, colors, radius, shadow, spacing } from '@/ui';

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useAppData();
  const mapRef = useRef<PersonalMapHandle>(null);
  const { status: locationStatus, locate } = useForegroundLocation();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const photoImport = state.photoImport;
  const clusters = photoImport?.clusters ?? [];

  const visitedAreas = useMemo(() => toVisitedAreas(clusters), [clusters]);
  const visitedPlaces = useMemo(() => toVisitedPlaces(clusters, { limit: 60 }), [clusters]);
  // Used once, when the map mounts. Later imports re-fit the camera below.
  const [initialRegion] = useState(() => regionForPoints(clusters.map((c) => c.center)) ?? NYC_DEFAULT_REGION);
  const selected = selectedId ? clusters.find((c) => c.id === selectedId) : undefined;

  const showWholeMap = () => {
    if (clusters.length) mapRef.current?.fitToPoints(clusters.map((c) => c.center));
    else mapRef.current?.centerOnLocation(NYC_DEFAULT_REGION, NYC_DEFAULT_REGION.latitudeDelta);
  };

  const lastImportRef = useRef(photoImport?.importedAt);
  useEffect(() => {
    if (photoImport?.importedAt === lastImportRef.current) return;
    lastImportRef.current = photoImport?.importedAt;
    setSelectedId(null);
    showWholeMap();
    // showWholeMap reads the latest clusters; re-run only when a new import lands.
  }, [photoImport?.importedAt]);

  const centerOnMe = async () => {
    const here = await locate();
    if (here) mapRef.current?.centerOnLocation(here);
  };

  return (
    <View style={styles.container}>
      <PersonalMap
        ref={mapRef}
        visitedAreas={visitedAreas}
        visitedPlaces={visitedPlaces}
        initialRegion={initialRegion}
        showsUserLocation={locationStatus === 'granted'}
        onSelectPlace={setSelectedId}
      />

      <View style={[styles.topControls, { top: insets.top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show my whole map"
          style={styles.roundButton}
          onPress={showWholeMap}
        >
          <Ionicons name="scan-outline" size={20} color={colors.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Center on my location" style={styles.roundButton} onPress={centerOnMe}>
          <Ionicons name="locate-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.bottom}>
        {selected ? (
          <Card elevated>
            <AppText variant="heading">{selected.neighborhood ?? 'Visited place'}</AppText>
            <AppText color={colors.textMuted}>{describeCluster(selected)}</AppText>
          </Card>
        ) : photoImport && photoImport.stats.places > 0 ? (
          <Card elevated>
            <AppText variant="heading">Your NYC</AppText>
            <StatRow
              stats={[
                { label: 'places', value: photoImport.stats.places },
                { label: 'neighborhoods', value: photoImport.stats.neighborhoods },
                { label: 'geotagged photos', value: photoImport.stats.inNyc },
              ]}
            />
            <Button title="Discover somewhere new" onPress={() => router.navigate('/discover')} />
          </Card>
        ) : (
          <Card elevated>
            <AppText variant="heading">Your map is empty</AppText>
            <AppText color={colors.textMuted}>Import your photos to see the parts of NYC you've already explored.</AppText>
            <Button title="Import photos" onPress={() => router.push('/onboarding/import')} />
          </Card>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topControls: { position: 'absolute', right: spacing.lg, gap: spacing.sm },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  bottom: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
});
