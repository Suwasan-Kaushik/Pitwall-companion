import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pitwall.companion',
  appName: 'PitWall Companion',
  webDir: 'dist',
  ios: {
    contentInset: 'always',
    backgroundColor: '#09090b',
    preferredContentMode: 'mobile',
    scrollEnabled: false, // Disables overscroll bounce for native feel
  },
  plugins: {
    Haptics: {},
    Share: {},
  },
};

export default config;
