import { useEffect, useState } from 'react';

type Loader<T> = () => Promise<{ data: T }>;

// Pages show what they last loaded straight away, then refresh it quietly.
const cache = new Map<string, unknown>();
const inFlight = new Map<string, Promise<unknown>>();

function request<T>(key: string, loader: Loader<T>): Promise<T> {
  const running = inFlight.get(key) as Promise<T> | undefined;
  if (running) return running;
  const started = loader()
    .then(({ data }) => { cache.set(key, data); return data; })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, started);
  return started;
}

/** Loads public content once per key, however many components ask for it. Pass a stable loader. */
export function useRemote<T>(key: string, loader: Loader<T>) {
  const [state, setState] = useState<{ data?: T; error?: unknown }>(() => ({ data: cache.get(key) as T | undefined }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    request(key, loader).then(
      data => { if (active) setState({ data }); },
      error => { if (active) setState(previous => previous.data === undefined ? { error } : previous); },
    );
    return () => { active = false; };
  }, [key, loader, attempt]);

  return {
    data: state.data,
    error: state.error,
    loading: state.data === undefined && state.error === undefined,
    retry: () => { setState({}); setAttempt(value => value + 1); },
  };
}
