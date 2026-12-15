import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = '@chat_offline/app_settings_v1';

const DEFAULT_SETTINGS = {
  themeMode: 'light',
  autoSync: true,
};

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw);
    return {
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      autoSync: typeof parsed.autoSync === 'boolean' ? parsed.autoSync : true,
    };
  } catch (error) {
    console.warn('Gagal membaca pengaturan dari AsyncStorage:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(nextSettings) {
  const payload = {
    themeMode: nextSettings.themeMode === 'dark' ? 'dark' : 'light',
    autoSync: typeof nextSettings.autoSync === 'boolean' ? nextSettings.autoSync : true,
  };

  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('Gagal menyimpan pengaturan ke AsyncStorage:', error);
  }

  return payload;
}
