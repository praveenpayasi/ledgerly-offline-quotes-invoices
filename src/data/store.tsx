import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toISODate } from '../domain/dates';
import { newId } from '../domain/ids';
import { AppData, Ctx, Language, Result, ThemeMode } from '../domain/types';
import { snapshotStorage } from './asyncStorage';
import { buildDemoData, emptyData } from './demo';
import { SnapshotStorage } from './storage';

export type StoreStatus = 'loading' | 'ready' | 'blocked';

export interface StoreState {
  status: StoreStatus;
  data: AppData;
  /** Set when the stored snapshot could not be read; the UI must not pretend all is well. */
  loadError: string | null;
  /** Set when the most recent write failed. Cleared on the next successful write. */
  saveError: string | null;
  saving: boolean;
  lastSavedAt: string | null;
}

export interface StoreApi extends StoreState {
  ctx: () => Ctx;
  today: string;
  /**
   * Applies a pure domain function to the current data and persists the result.
   * Returns the domain result so screens can show the exact error.
   */
  mutate<T extends object>(fn: (data: AppData, ctx: Ctx) => Result<{ data: AppData } & T>): Promise<Result<T>>;
  /** Validated, all-or-nothing replace. Used by backup restore and demo reset. */
  replaceAll(next: AppData): Promise<Result>;
  loadDemoData(): Promise<Result>;
  resetToEmpty(): Promise<Result>;
  setTheme(mode: ThemeMode): Promise<Result>;
  setLanguage(language: Language): Promise<Result>;
  retryLoad(): Promise<void>;
  dismissSaveError(): void;
}

const StoreContext = createContext<StoreApi | null>(null);

const todayString = () => toISODate(new Date());

export function StoreProvider({
  children,
  storage = snapshotStorage,
}: {
  children: ReactNode;
  storage?: SnapshotStorage;
}) {
  const [state, setState] = useState<StoreState>(() => ({
    status: 'loading',
    data: emptyData(),
    loadError: null,
    saveError: null,
    saving: false,
    lastSavedAt: null,
  }));
  const [today, setToday] = useState(todayString);

  /**
   * `dataRef` is the single source of truth for writes.
   *
   * React state updates are asynchronous and batched, so two mutations fired in the
   * same tick would both read a stale `state.data` and the second would silently
   * discard the first. Reading and writing through a ref makes each mutation see the
   * result of the previous one, which is exactly the "no lost update" guarantee a
   * ledger needs.
   */
  const dataRef = useRef<AppData>(state.data);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const ctx = useCallback(
    (): Ctx => ({ now: new Date().toISOString(), today: todayString(), newId }),
    [],
  );

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', loadError: null }));
    const outcome = await storage.load();
    if (!mounted.current) return;

    if (outcome.status === 'loaded') {
      dataRef.current = outcome.data;
      setState({
        status: 'ready',
        data: outcome.data,
        loadError: null,
        saveError: null,
        saving: false,
        lastSavedAt: outcome.savedAt,
      });
      return;
    }

    if (outcome.status === 'invalid') {
      // Do NOT overwrite the bad snapshot. The user gets a choice: start fresh or
      // restore a backup. Silently clobbering it would destroy recoverable data.
      dataRef.current = emptyData();
      setState({
        status: 'blocked',
        data: dataRef.current,
        loadError: outcome.error,
        saveError: null,
        saving: false,
        lastSavedAt: null,
      });
      return;
    }

    // First run: seed the clearly-labelled demo book so the app is never an empty shell.
    const seeded = buildDemoData(todayString());
    dataRef.current = seeded;
    setState({ status: 'ready', data: seeded, loadError: null, saveError: null, saving: false, lastSavedAt: null });
    try {
      await storage.save(seeded);
      if (mounted.current) setState((s) => ({ ...s, lastSavedAt: new Date().toISOString() }));
    } catch (err) {
      if (mounted.current) setState((s) => ({ ...s, saveError: messageOf(err) }));
    }
  }, [storage]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Keep the derived "today" fresh without a timer: refresh whenever the app re-renders a screen. */
  useEffect(() => {
    const id = setInterval(() => {
      const next = todayString();
      setToday((prev) => (prev === next ? prev : next));
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const persist = useCallback(
    async (next: AppData): Promise<Result> => {
      dataRef.current = next;
      setState((s) => ({ ...s, data: next, saving: true }));
      try {
        await storage.save(next);
        if (mounted.current) {
          setState((s) => ({ ...s, saving: false, saveError: null, lastSavedAt: new Date().toISOString() }));
        }
        return { ok: true };
      } catch (err) {
        const error = messageOf(err);
        if (mounted.current) setState((s) => ({ ...s, saving: false, saveError: error }));
        return { ok: false, error };
      }
    },
    [storage],
  );

  const mutate = useCallback(
    async <T extends object>(fn: (data: AppData, c: Ctx) => Result<{ data: AppData } & T>): Promise<Result<T>> => {
      const result = fn(dataRef.current, ctx());
      if (!result.ok) return result;
      const { data: next, ...rest } = result;
      const saved = await persist(next);
      if (!saved.ok) return saved;
      return { ok: true, ...(rest as unknown as T) };
    },
    [ctx, persist],
  );

  const replaceAll = useCallback(
    async (next: AppData): Promise<Result> => {
      const saved = await persist(next);
      if (saved.ok && mounted.current) setState((s) => ({ ...s, status: 'ready', loadError: null }));
      return saved;
    },
    [persist],
  );

  const loadDemoData = useCallback(
    () => replaceAll(buildDemoData(todayString(), dataRef.current.theme, dataRef.current.language)),
    [replaceAll],
  );

  const resetToEmpty = useCallback(
    () => replaceAll(emptyData(dataRef.current.theme, dataRef.current.language)),
    [replaceAll],
  );

  const setTheme = useCallback(
    (mode: ThemeMode) => persist({ ...dataRef.current, theme: mode }),
    [persist],
  );

  const setLanguage = useCallback(
    (language: Language) => persist({ ...dataRef.current, language }),
    [persist],
  );

  const dismissSaveError = useCallback(() => setState((s) => ({ ...s, saveError: null })), []);

  const api = useMemo<StoreApi>(
    () => ({
      ...state,
      today,
      ctx,
      mutate,
      replaceAll,
      loadDemoData,
      resetToEmpty,
      setTheme,
      setLanguage,
      retryLoad: load,
      dismissSaveError,
    }),
    [state, today, ctx, mutate, replaceAll, loadDemoData, resetToEmpty, setTheme, setLanguage, load, dismissSaveError],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

/** Convenience selector so screens do not reach through `store.data` everywhere. */
export function useAppData(): AppData {
  return useStore().data;
}

function messageOf(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return 'Could not save your data.';
}
