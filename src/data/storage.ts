import { AppData } from '../domain/types';
import { Envelope, makeEnvelope, parseEnvelope, SCHEMA_VERSION } from './schema';

export const STORAGE_KEY = 'ledgerly.snapshot.v1';

/**
 * The minimum surface we need from AsyncStorage. Keeping it as an interface means the
 * persistence logic is testable under plain Node with an in-memory fake, and it is also
 * what lets the same code run against AsyncStorage's web (localStorage) implementation.
 */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export type LoadOutcome =
  | { status: 'empty' }
  | { status: 'loaded'; data: AppData; savedAt: string }
  | { status: 'invalid'; error: string; raw: string };

export class MemoryStore implements KeyValueStore {
  private map = new Map<string, string>();
  /** Test hook: make the next write(s) fail the way a full disk would. */
  failNextWrites = 0;

  async getItem(key: string) {
    return this.map.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    if (this.failNextWrites > 0) {
      this.failNextWrites -= 1;
      throw new Error('simulated storage failure');
    }
    this.map.set(key, value);
  }

  async removeItem(key: string) {
    this.map.delete(key);
  }

  snapshotRaw(key = STORAGE_KEY) {
    return this.map.get(key) ?? null;
  }

  seed(value: string, key = STORAGE_KEY) {
    this.map.set(key, value);
  }
}

/**
 * Versioned snapshot persistence with serialized writes.
 *
 * Why serialize: AsyncStorage calls are async and the UI can fire several mutations
 * in quick succession (type, tap, navigate). Without ordering, two in-flight writes
 * can land out of order and an older snapshot can overwrite a newer one. The queue
 * below guarantees last-write-wins in *call* order, and collapses bursts so that only
 * the newest pending snapshot is actually written.
 *
 * Why a whole-snapshot write: the dataset is bounded and small (hundreds of KB at the
 * documented limits), and a single key write is the closest thing to atomic that
 * AsyncStorage offers. Partial per-entity keys could tear across a crash.
 *
 * This is a local snapshot, not a database: no encryption, no multi-device sync,
 * no transactions beyond this.
 */
export class SnapshotStorage {
  private chain: Promise<void> = Promise.resolve();
  private pending: AppData | null = null;
  private inFlight = 0;

  constructor(
    private readonly store: KeyValueStore,
    private readonly key: string = STORAGE_KEY,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  /**
   * Reads and validates the snapshot. A corrupt or unreadable payload is reported as
   * `invalid` with the raw text preserved, so the UI can warn the user and offer a
   * reset instead of silently starting from an empty book.
   */
  async load(): Promise<LoadOutcome> {
    let raw: string | null;
    try {
      raw = await this.store.getItem(this.key);
    } catch (err) {
      return { status: 'invalid', error: describe(err), raw: '' };
    }
    if (raw === null || raw === '') return { status: 'empty' };

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { status: 'invalid', error: 'The saved data is not valid JSON.', raw };
    }
    const result = parseEnvelope(parsed, this.now());
    if (!result.ok) return { status: 'invalid', error: result.error, raw };
    return { status: 'loaded', data: result.envelope.data, savedAt: result.envelope.savedAt };
  }

  /**
   * Queues a save. Resolves only once this snapshot (or a newer one that superseded it)
   * has actually been committed, so callers can honestly report "saved" or surface the error.
   */
  save(data: AppData): Promise<void> {
    this.pending = data;
    this.inFlight += 1;
    const run = this.chain.then(
      () => this.flush(),
      () => this.flush(),
    );
    // Keep the chain alive even when this save rejects, otherwise one failure would
    // poison every later write.
    this.chain = run.catch(() => undefined);
    return run.finally(() => {
      this.inFlight -= 1;
    });
  }

  private async flush(): Promise<void> {
    const next = this.pending;
    if (next === null) return;
    this.pending = null;
    const envelope: Envelope = makeEnvelope(next, this.now());
    try {
      await this.store.setItem(this.key, JSON.stringify(envelope));
    } catch (err) {
      throw new Error(`Could not save your data: ${describe(err)}`);
    }
  }

  /** Validated, all-or-nothing replace used by backup restore and demo reset. */
  async replace(data: AppData): Promise<void> {
    await this.save(data);
  }

  async clear(): Promise<void> {
    await this.store.removeItem(this.key);
  }

  get schemaVersion() {
    return SCHEMA_VERSION;
  }

  /** True while a queued write has not settled yet. */
  get isWriting() {
    return this.inFlight > 0;
  }
}

function describe(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return 'unknown storage error';
}
