import { forwardRef, memo, useImperativeHandle, useRef } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';

import { NYC_DEFAULT_REGION, regionForPoints, type LatLng, type MapArea, type MapPlace, type MapRegion } from '@/core';
import { colors } from '@/ui';

/**
 * The only file in the app that knows about the map SDK.
 *
 * react-native-maps renders Apple MapKit on iOS and the Google Maps SDK on
 * Android (we deliberately don't pass `provider`, so each platform uses its
 * native default). Screens pass provider-neutral view models from
 * `@/core/map/viewModels` and drive the camera through `PersonalMapHandle`.
 */

export type PersonalMapProps = {
  visitedAreas?: readonly MapArea[];
  visitedPlaces?: readonly MapPlace[];
  recommendations?: readonly MapPlace[];
  route?: readonly LatLng[];
  initialRegion?: MapRegion;
  showsUserLocation?: boolean;
  onSelectPlace?: (placeId: string | null) => void;
  style?: StyleProp<ViewStyle>;
};

/** Imperative camera control — the spec's `PersonalMapController`. */
export type PersonalMapHandle = {
  centerOnLocation: (location: LatLng, zoomDelta?: number) => void;
  fitToPoints: (points: readonly LatLng[]) => void;
};

const ANIMATION_MS = 450;

export const PersonalMap = memo(
  forwardRef<PersonalMapHandle, PersonalMapProps>(function PersonalMap(
    {
      visitedAreas = [],
      visitedPlaces = [],
      recommendations = [],
      route,
      initialRegion = NYC_DEFAULT_REGION,
      showsUserLocation = false,
      onSelectPlace,
      style,
    },
    ref,
  ) {
    const mapRef = useRef<MapView>(null);

    useImperativeHandle(
      ref,
      (): PersonalMapHandle => ({
        centerOnLocation: (location, zoomDelta = 0.02) =>
          mapRef.current?.animateToRegion(
            { ...location, latitudeDelta: zoomDelta, longitudeDelta: zoomDelta },
            ANIMATION_MS,
          ),
        fitToPoints: (points) => {
          const region = regionForPoints(points);
          if (region) mapRef.current?.animateToRegion(region, ANIMATION_MS);
        },
      }),
      [],
    );

    return (
      <MapView
        ref={mapRef}
        style={[styles.map, style]}
        initialRegion={initialRegion}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        showsPointsOfInterest={false}
        showsCompass={false}
        toolbarEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        onPress={(e) => {
          // Taps on markers also bubble a map press on some platforms; ignore those.
          if ((e.nativeEvent as { action?: string }).action !== 'marker-press') onSelectPlace?.(null);
        }}
      >
        {visitedAreas.map((a) => (
          <Circle
            key={a.id}
            center={a.center}
            radius={a.radiusMeters}
            fillColor={colors.visitedFill}
            strokeColor={colors.visitedStroke}
            strokeWidth={1}
          />
        ))}

        {route && route.length > 1 ? (
          <Polyline coordinates={[...route]} strokeColor={colors.route} strokeWidth={4} />
        ) : null}

        {visitedPlaces.map((p) => (
          <Marker
            key={p.id}
            identifier={p.id}
            coordinate={p.coordinate}
            title={p.title}
            description={p.subtitle}
            pinColor={colors.visited}
            tracksViewChanges={false}
            onPress={() => onSelectPlace?.(p.id)}
          />
        ))}

        {recommendations.map((p) => (
          <Marker
            key={p.id}
            identifier={p.id}
            coordinate={p.coordinate}
            title={p.title}
            description={p.subtitle}
            pinColor={colors.recommended}
            tracksViewChanges={false}
            onPress={() => onSelectPlace?.(p.id)}
          />
        ))}
      </MapView>
    );
  }),
);

const styles = StyleSheet.create({
  map: { flex: 1 },
});
