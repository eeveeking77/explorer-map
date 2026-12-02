import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

import type { LatLng } from '@/core';

export type LocationPermissionStatus = 'unknown' | 'granted' | 'denied';

/**
 * Foreground-only location for "center on me" and the blue dot.
 * Background tracking (Milestone 8) will live in its own module.
 */
export function useForegroundLocation() {
  const [status, setStatus] = useState<LocationPermissionStatus>('unknown');

  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then((p) => setStatus(p.granted ? 'granted' : p.canAskAgain ? 'unknown' : 'denied'))
      .catch(() => setStatus('unknown'));
  }, []);

  /** Asks for permission if needed, then returns the current position. */
  const locate = useCallback(async (): Promise<LatLng | null> => {
    let perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      setStatus('denied');
      return null;
    }
    setStatus('granted');
    const pos =
      (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  }, []);

  return { status, locate };
}
