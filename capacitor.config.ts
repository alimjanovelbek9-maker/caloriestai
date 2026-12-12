import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ai.caloriest.app',
  appName: 'Caloriest AI',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
