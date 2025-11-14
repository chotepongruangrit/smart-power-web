// /hooks/usePoll.ts
import * as React from "react";

export function usePoll<T>(fn: () => Promise<T>, deps: any[], intervalMs = 10000) {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fn();
      setData(res);
      setError(null);
    } catch (e: any) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line

  React.useEffect(() => {
    load();
    const t = setInterval(load, intervalMs);
    return () => clearInterval(t);
  }, [load, intervalMs]);

  return { data, loading, error, reload: load };
}
