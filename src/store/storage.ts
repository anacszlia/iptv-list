import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavoriteProgramme, Reminder, Settings } from '@/src/types';

const KEYS = {
  favoriteChannels: 'sky.favoriteChannels',
  favoriteProgrammes: 'sky.favoriteProgrammes',
  reminders: 'sky.reminders',
  settings: 'sky.settings',
};

export const DEFAULT_SETTINGS: Settings = {
  leadMinutes: 10,
  askedPermission: false,
  favoriteTeamId: null,
  remindTeamMatches: false,
  tmdbApiKey: '',
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getFavoriteChannels: () => readJson<string[]>(KEYS.favoriteChannels, []),
  setFavoriteChannels: (value: string[]) => writeJson(KEYS.favoriteChannels, value),
  getFavoriteProgrammes: () => readJson<FavoriteProgramme[]>(KEYS.favoriteProgrammes, []),
  setFavoriteProgrammes: (value: FavoriteProgramme[]) => writeJson(KEYS.favoriteProgrammes, value),
  getReminders: () => readJson<Reminder[]>(KEYS.reminders, []),
  setReminders: (value: Reminder[]) => writeJson(KEYS.reminders, value),
  getSettings: async () => ({ ...DEFAULT_SETTINGS, ...(await readJson<Partial<Settings>>(KEYS.settings, {})) }),
  setSettings: (value: Settings) => writeJson(KEYS.settings, value),
};
