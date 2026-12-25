import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { fetchGuide, readCachedGuide } from '@/src/api/epg';
import { resolveTmdbApiKey } from '@/src/api/tmdb';
import { collectTeamProgrammes, type TeamProgramme } from '@/src/lib/football';
import { programmesByGuideId, resolveSkyChannels } from '@/src/lib/match';
import { getNowNext } from '@/src/lib/now';
import { programmeKey } from '@/src/lib/time';
import {
  cancelReminderNotification,
  requestNotificationPermission,
  rescheduleReminders,
  scheduleReminderNotification,
} from '@/src/notifications/reminders';
import { DEFAULT_SETTINGS, storage } from '@/src/store/storage';
import type {
  FavoriteProgramme,
  GuideData,
  NowNext,
  Programme,
  Reminder,
  ResolvedChannel,
  Settings,
} from '@/src/types';

type AppContextValue = {
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  stale: boolean;
  source: string | null;
  updatedAt: number | null;
  now: number;
  channels: ResolvedChannel[];
  settings: Settings;
  tmdbApiKey: string;
  favoriteChannelIds: string[];
  favoriteProgrammes: FavoriteProgramme[];
  reminders: Reminder[];
  teamProgrammes: TeamProgramme[];
  getChannel: (id: string) => ResolvedChannel | undefined;
  getProgrammes: (channelId: string) => Programme[];
  getNowNext: (channelId: string) => NowNext;
  findProgramme: (channelId: string, start: number) => Programme | undefined;
  refresh: (force?: boolean) => Promise<void>;
  toggleFavoriteChannel: (channelId: string) => Promise<void>;
  toggleFavoriteProgramme: (channelId: string, programme: Programme) => Promise<void>;
  isFavoriteChannel: (channelId: string) => boolean;
  isFavoriteProgramme: (channelId: string, start: number) => boolean;
  hasReminder: (channelId: string, start: number) => boolean;
  toggleReminder: (channel: ResolvedChannel, programme: Programme) => Promise<void>;
  updateLeadMinutes: (leadMinutes: Settings['leadMinutes']) => Promise<void>;
  setFavoriteTeam: (teamId: string | null) => Promise<void>;
  setRemindTeamMatches: (enabled: boolean) => Promise<void>;
  setTmdbApiKey: (apiKey: string) => Promise<void>;
  askPermission: () => Promise<boolean>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [guide, setGuide] = useState<GuideData | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [favoriteChannelIds, setFavoriteChannelIds] = useState<string[]>([]);
  const [favoriteProgrammes, setFavoriteProgrammes] = useState<FavoriteProgramme[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  const channels = useMemo(() => (guide ? resolveSkyChannels(guide) : resolveSkyChannels({
    source: '',
    fetchedAt: 0,
    channels: [],
    programmes: [],
  })), [guide]);

  const programmesMap = useMemo(() => programmesByGuideId(guide?.programmes ?? []), [guide]);

  const getProgrammes = useCallback(
    (channelId: string) => {
      const channel = channels.find((item) => item.id === channelId);
      if (!channel?.guideId) return [];
      return programmesMap.get(channel.guideId) ?? [];
    },
    [channels, programmesMap],
  );

  const teamProgrammes = useMemo(
    () => collectTeamProgrammes(channels, getProgrammes, settings.favoriteTeamId, now),
    [channels, getProgrammes, now, settings.favoriteTeamId],
  );

  const persistReminders = useCallback(async (next: Reminder[]) => {
    setReminders(next);
    await storage.setReminders(next);
  }, []);

  const persistSettings = useCallback(async (next: Settings) => {
    setSettings(next);
    await storage.setSettings(next);
  }, []);

  const syncTeamReminders = useCallback(
    async (
      nextSettings: Settings,
      currentReminders: Reminder[],
      currentChannels: ResolvedChannel[],
      programmes: Programme[],
    ) => {
      const manual = currentReminders.filter((item) => item.source !== 'team');
      for (const reminder of currentReminders.filter((item) => item.source === 'team')) {
        await cancelReminderNotification(reminder.notificationId ?? reminder.id);
      }

      if (!nextSettings.remindTeamMatches || !nextSettings.favoriteTeamId) {
        await persistReminders(manual);
        return;
      }

      const granted = Platform.OS === 'web' ? false : await requestNotificationPermission();
      if (!granted) {
        await persistReminders(manual);
        return;
      }

      const nextMap = programmesByGuideId(programmes);
      const upcoming = collectTeamProgrammes(
        currentChannels,
        (channelId) => {
          const channel = currentChannels.find((item) => item.id === channelId);
          if (!channel?.guideId) return [];
          return nextMap.get(channel.guideId) ?? [];
        },
        nextSettings.favoriteTeamId,
        Date.now(),
      ).filter((item) => item.programme.start > Date.now());

      const teamReminders: Reminder[] = [];
      for (const item of upcoming) {
        const key = programmeKey(item.channel.id, item.programme.start);
        if (manual.some((reminder) => reminder.key === key)) continue;
        const reminder: Reminder = {
          id: `team-${key.replace('|', '-')}`,
          key,
          channelId: item.channel.id,
          channelName: item.channel.name,
          title: item.programme.title,
          start: item.programme.start,
          notifyAt: item.programme.start - nextSettings.leadMinutes * 60_000,
          source: 'team',
        };
        const notificationId = await scheduleReminderNotification(reminder);
        teamReminders.push({ ...reminder, notificationId });
      }

      await persistReminders([...manual, ...teamReminders]);
    },
    [persistReminders],
  );

  const refresh = useCallback(async (force = false) => {
    setRefreshing(true);
    try {
      const result = await fetchGuide(force);
      setGuide(result.guide);
      setStale(result.stale);
      setError(result.stale ? 'Sem conexão. Mostrando a última grade salva.' : null);
      const currentReminders = await storage.getReminders();
      const synced = await rescheduleReminders(currentReminders);
      const nextChannels = resolveSkyChannels(result.guide);
      const storedSettings = await storage.getSettings();
      await syncTeamReminders(storedSettings, synced, nextChannels, result.guide.programmes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar a programação.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [syncTeamReminders]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const [cached, storedSettings, storedChannels, storedProgrammes, storedReminders] = await Promise.all([
        readCachedGuide(),
        storage.getSettings(),
        storage.getFavoriteChannels(),
        storage.getFavoriteProgrammes(),
        storage.getReminders(),
      ]);

      if (!mounted) return;
      if (cached) setGuide(cached);
      setSettings(storedSettings);
      setFavoriteChannelIds(storedChannels);
      setFavoriteProgrammes(storedProgrammes);
      setReminders(storedReminders);
      await refresh(false);

      if (!storedSettings.askedPermission) {
        await requestNotificationPermission();
        const nextSettings = { ...storedSettings, askedPermission: true };
        setSettings(nextSettings);
        await storage.setSettings(nextSettings);
      }
    })();

    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [refresh]);

  const getChannel = useCallback((id: string) => channels.find((channel) => channel.id === id), [channels]);

  const value = useMemo<AppContextValue>(() => ({
    loading,
    refreshing,
    error,
    stale,
    source: guide?.source ?? null,
    updatedAt: guide?.fetchedAt ?? null,
    now,
    channels,
    settings,
    tmdbApiKey: resolveTmdbApiKey(settings.tmdbApiKey),
    favoriteChannelIds,
    favoriteProgrammes,
    reminders,
    teamProgrammes,
    getChannel,
    getProgrammes,
    getNowNext: (channelId) => getNowNext(getProgrammes(channelId), now),
    findProgramme: (channelId, start) => getProgrammes(channelId).find((item) => item.start === start),
    refresh,
    toggleFavoriteChannel: async (channelId) => {
      const next = favoriteChannelIds.includes(channelId)
        ? favoriteChannelIds.filter((id) => id !== channelId)
        : [...favoriteChannelIds, channelId];
      setFavoriteChannelIds(next);
      await storage.setFavoriteChannels(next);
    },
    toggleFavoriteProgramme: async (channelId, programme) => {
      const key = programmeKey(channelId, programme.start);
      const exists = favoriteProgrammes.some((item) => item.key === key);
      const next = exists
        ? favoriteProgrammes.filter((item) => item.key !== key)
        : [...favoriteProgrammes, { key, channelId, start: programme.start, title: programme.title }];
      setFavoriteProgrammes(next);
      await storage.setFavoriteProgrammes(next);
    },
    isFavoriteChannel: (channelId) => favoriteChannelIds.includes(channelId),
    isFavoriteProgramme: (channelId, start) => favoriteProgrammes.some((item) => item.key === programmeKey(channelId, start)),
    hasReminder: (channelId, start) => reminders.some((item) => item.key === programmeKey(channelId, start)),
    toggleReminder: async (channel, programme) => {
      const key = programmeKey(channel.id, programme.start);
      const existing = reminders.find((item) => item.key === key);
      if (existing) {
        await cancelReminderNotification(existing.notificationId ?? existing.id);
        await persistReminders(reminders.filter((item) => item.key !== key));
        return;
      }

      const granted = await requestNotificationPermission();
      if (!granted) {
        throw new Error(
          Platform.OS === 'web'
            ? 'Os lembretes funcionam no app do celular, pelo Expo Go ou em um build nativo.'
            : 'Ative as notificações para criar lembretes.',
        );
      }

      const reminder: Reminder = {
        id: key.replace('|', '-'),
        key,
        channelId: channel.id,
        channelName: channel.name,
        title: programme.title,
        start: programme.start,
        notifyAt: programme.start - settings.leadMinutes * 60_000,
        source: 'manual',
      };
      const notificationId = await scheduleReminderNotification(reminder);
      await persistReminders([...reminders, { ...reminder, notificationId }]);
    },
    updateLeadMinutes: async (leadMinutes) => {
      const nextSettings = { ...settings, leadMinutes };
      await persistSettings(nextSettings);
      const updated = reminders.map((reminder) => ({
        ...reminder,
        notifyAt: reminder.start - leadMinutes * 60_000,
      }));
      const synced = await rescheduleReminders(updated);
      await syncTeamReminders(nextSettings, synced, channels, guide?.programmes ?? []);
    },
    setFavoriteTeam: async (teamId) => {
      const nextSettings = { ...settings, favoriteTeamId: teamId };
      await persistSettings(nextSettings);
      await syncTeamReminders(nextSettings, reminders, channels, guide?.programmes ?? []);
    },
    setRemindTeamMatches: async (enabled) => {
      if (enabled) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          throw new Error(
            Platform.OS === 'web'
              ? 'Os avisos do time funcionam no app do celular, pelo Expo Go ou em um build nativo.'
              : 'Ative as notificações para avisar os jogos do seu time.',
          );
        }
      }
      const nextSettings = { ...settings, remindTeamMatches: enabled };
      await persistSettings(nextSettings);
      await syncTeamReminders(nextSettings, reminders, channels, guide?.programmes ?? []);
    },
    setTmdbApiKey: async (apiKey) => {
      await persistSettings({ ...settings, tmdbApiKey: apiKey.trim() });
    },
    askPermission: requestNotificationPermission,
  }), [
    loading,
    refreshing,
    error,
    stale,
    guide,
    now,
    channels,
    settings,
    favoriteChannelIds,
    favoriteProgrammes,
    reminders,
    teamProgrammes,
    getChannel,
    getProgrammes,
    refresh,
    persistReminders,
    persistSettings,
    syncTeamReminders,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp precisa estar dentro de AppProvider.');
  }
  return context;
}
