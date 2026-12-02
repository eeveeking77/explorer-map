import type { ExpoConfig } from 'expo/config';

const googleMapsAndroidKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;

const config: ExpoConfig = {
  name: 'Explorer Map',
  slug: 'explorer-map',
  scheme: 'explorermap',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.eeveeking77.explorermap',
    supportsTablet: false,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'com.eeveeking77.explorermap',
    // Without this, Android strips GPS data from photos before we can read it.
    permissions: ['ACCESS_MEDIA_LOCATION'],
  },
  plugins: [
    'expo-router',
    [
      'expo-media-library',
      {
        photosPermission:
          'Explorer Map reads the location and time saved with your photos to build your personal map. Your photos stay on your phone.',
        isAccessMediaLocationEnabled: true,
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Explorer Map shows where you are on your personal map and measures how far places are from you.',
      },
    ],
    // iOS uses Apple MapKit (no key needed). Android uses Google Maps and needs a key.
    ['react-native-maps', googleMapsAndroidKey ? { androidGoogleMapsApiKey: googleMapsAndroidKey } : {}],
  ],
  extra: {
    supabaseConfigured: Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL),
  },
};

export default config;
