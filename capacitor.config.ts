import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.daftarbasta.app',
  appName: 'دفتر البسطة',

  webDir: 'capacitor-web',

  server: {
    url: 'https://daftar-al-basta.vercel.app',
  },
};

export default config;