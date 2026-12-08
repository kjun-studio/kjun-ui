import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { searchLoadDelay } from "./input-field";

export interface SearchInputModelProps<T> {
  value: string;
  disabled?: boolean;
  debounce?: number;
  loadOptions?: (query: string, context: { signal: AbortSignal }) => Promise<T[]>;
  minChars?: number;
  onValueChange?: (value: string) => void;
  onSearchError?: (error: unknown) => void;
}

export function useSearchInputModel<T>({
  value, disabled = false, debounce = 0, loadOptions, minChars = 2,
  onValueChange, onSearchError,
}: SearchInputModelProps<T>, open: boolean) {
  const [query, setQuery] = useState(value),
    [options, setOptions] = useState<T[]>([]),
    [loading, setLoading] = useState(false),
    // A failed request is its own state so the panel never reads it as an empty result.
    [failed, setFailed] = useState(false),
    version = useRef(0),
    notify = useRef(onSearchError),
    // A new loadOptions function on every parent render must not refetch; the latest one answers the next query.
    load = useRef(loadOptions);
  notify.current = onSearchError;
  load.current = loadOptions;
  const remote = !!loadOptions;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    // The draft a debounced plain input still owes its owner; null when nothing waits.
    pending = useRef<string | null>(null),
    // The last answered query: reopening the panel on it shows its results without asking again.
    answered = useRef<{ query: string; options: T[] } | null>(null);
  const notifyValue = useRef(onValueChange);
  notifyValue.current = onValueChange;
  const cancel = () => {
    clearTimeout(timer.current);
    pending.current = null;
  };
  // An external value or input mode change supersedes a pending draft notification.
  useLayoutEffect(() => {
    cancel();
    setQuery(value);
  }, [value]);
  useLayoutEffect(() => {
    cancel();
    return cancel;
  }, [disabled, debounce, !!loadOptions]);
  useEffect(() => {
    const current = ++version.current,
      abort = new AbortController();
    setFailed(false);
    if (!remote || !open || disabled || query.length < minChars) {
      // Results a query can no longer have (too short, plain mode) are asked for again once it qualifies.
      if (!remote || query.length < minChars) answered.current = null;
      setOptions([]);
      setLoading(false);
      return;
    }
    if (answered.current?.query === query) {
      setOptions(answered.current.options);
      setLoading(false);
      return;
    }
    setLoading(true);
    setOptions([]);
    const timer = setTimeout(async () => {
      try {
        const result = await load.current!(query, { signal: abort.signal });
        if (current === version.current && !abort.signal.aborted) {
          answered.current = { query, options: result };
          setOptions(result);
        }
      } catch (error) {
        if (current === version.current && !abort.signal.aborted) {
          setOptions([]);
          setFailed(true);
          notify.current?.(error);
        }
      } finally {
        if (current === version.current && !abort.signal.aborted)
          setLoading(false);
      }
    }, searchLoadDelay);
    return () => {
      abort.abort();
      clearTimeout(timer);
      ++version.current;
    };
  }, [query, remote, minChars, open, disabled]);
  const update = (v: string) => {
    setQuery(v);
    cancel();
    if (!loadOptions && debounce > 0) {
      pending.current = v;
      timer.current = setTimeout(() => {
        pending.current = null;
        notifyValue.current?.(v);
      }, debounce);
    } else onValueChange?.(v);
  };
  const clear = () => {
    cancel();
    setQuery("");
    // KjunInput already emits the empty value. Flush only a deferred plain input.
    if (!loadOptions && debounce > 0) onValueChange?.("");
  };
  return {
    query, options, loading, failed, update, clear,
    /** Sends a debounced draft now, so a search started with Enter reads the typed text. */
    flush: () => {
      const draft = pending.current;
      cancel();
      if (draft !== null) onValueChange?.(draft);
    },
    /** Empties the field and tells the owner at once (Escape in a plain field). */
    reset: () => {
      cancel();
      setQuery("");
      onValueChange?.("");
    },
    select: (label: string) => {
      cancel();
      setQuery(label);
      onValueChange?.(label);
    },
  };
}
