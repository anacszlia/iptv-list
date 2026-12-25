import { useEffect, useState } from 'react';

import { fetchTmdbMovie } from '@/src/api/tmdb';
import { useApp } from '@/src/store/AppProvider';
import type { Programme, TmdbMovie } from '@/src/types';

type TmdbState = {
  requestKey: string;
  movie: TmdbMovie | null;
  error: string | null;
};

export function useTmdbMovie(programme: Programme | null | undefined, enabled: boolean) {
  const { tmdbApiKey } = useApp();
  const requestKey =
    enabled && programme && tmdbApiKey ? `${programme.title}|${programme.start}|${tmdbApiKey}` : '';
  const [state, setState] = useState<TmdbState>({ requestKey: '', movie: null, error: null });

  useEffect(() => {
    if (!requestKey || !programme) return;

    let mounted = true;
    fetchTmdbMovie(programme, tmdbApiKey)
      .then((result) => {
        if (mounted) setState({ requestKey, movie: result, error: null });
      })
      .catch((err) => {
        if (mounted) {
          setState({
            requestKey,
            movie: null,
            error: err instanceof Error ? err.message : 'Não foi possível consultar o TMDB.',
          });
        }
      });

    return () => {
      mounted = false;
    };
  }, [programme, requestKey, tmdbApiKey]);

  const ready = Boolean(requestKey) && state.requestKey === requestKey;
  return {
    movie: ready ? state.movie : null,
    loading: Boolean(requestKey) && !ready,
    error: ready ? state.error : null,
    hasKey: Boolean(tmdbApiKey),
  };
}
