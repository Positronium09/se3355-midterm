import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { FetchJson } from "../services/api";
import { AnalyzeArtwork } from "../services/artwork";

export interface FetchState<T> {
  data?: T;
  error?: Error;
  loading: boolean;
}

export function useAsync<T>(
  key: string | null | undefined,
  load: (key: string) => Promise<T>
): FetchState<T> {
  const [state, setState] = useState<{
    key: string;
    data?: T;
    error?: Error;
  } | null>(null);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    load(key).then(
      data => {
        if (!cancelled) setState({ key, data });
      },
      (error: Error) => {
        if (!cancelled) setState({ key, error });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [key, load]);

  if (!key) return { loading: false };
  if (state?.key !== key) return { loading: true };
  return { data: state.data, error: state.error, loading: false };
}

export function useFetch<T>(url: string | null | undefined): FetchState<T> {
  return useAsync(url, FetchJson<T>);
}

export function useArtworkInfo(url: string | null | undefined) {
  return useAsync(url, AnalyzeArtwork);
}

export const AccentContext = createContext<string | undefined>(undefined);

export function useInView<E extends Element>() {
  const ref = useRef<E>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) setInView(true);
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  return [ref, inView] as const;
}

export function useIncrementalCount(resetKey: string, step = 60) {
  const [state, setState] = useState({ key: resetKey, n: step });
  const count = state.key === resetKey ? state.n : step;
  const more = useCallback(
    () =>
      setState(s => ({
        key: resetKey,
        n: (s.key === resetKey ? s.n : step) + step,
      })),
    [resetKey, step]
  );
  return [count, more] as const;
}
