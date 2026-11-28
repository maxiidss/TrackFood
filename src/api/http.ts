export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: 'network' | 'timeout' | 'http' | 'parse',
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const USER_AGENT = 'TrackFood/1.0 (Expo; privat)';

/** fetch mit Timeout, Abbruch von außen und JSON-Parsing. */
export async function fetchJson<T>(
  url: string,
  { timeoutMs = 10_000, signal }: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    let res: Response;
    try {
      res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
      });
    } catch {
      if (timedOut) throw new ApiError('Zeitüberschreitung', 'timeout');
      if (controller.signal.aborted) throw new AbortCancelled();
      throw new ApiError('Netzwerkfehler', 'network');
    }
    if (!res.ok) throw new ApiError(`HTTP ${res.status}`, 'http', res.status);
    try {
      return (await res.json()) as T;
    } catch {
      throw new ApiError('Ungültige Antwort', 'parse');
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/** Wird geworfen, wenn eine Anfrage bewusst abgebrochen wurde (z. B. neue Suche). */
export class AbortCancelled extends Error {
  name = 'AbortError';
}

export function isAbort(e: unknown): boolean {
  return e instanceof Error && e.name === 'AbortError';
}
