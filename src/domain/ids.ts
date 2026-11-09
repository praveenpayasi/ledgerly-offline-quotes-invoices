/**
 * Id generation. Ids only have to be unique inside one device's local snapshot,
 * so a time prefix plus randomness is enough and keeps ids roughly sortable.
 * Tests inject a counter-based factory instead to stay deterministic.
 */
export function createIdFactory(prefix = ''): () => string {
  let counter = 0;
  return () => {
    counter += 1;
    const time = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}${time}-${counter.toString(36)}-${rand}`;
  };
}

export const newId = createIdFactory();

/** Deterministic factory for demo data and tests. */
export function sequentialIdFactory(prefix: string): () => string {
  let counter = 0;
  return () => {
    counter += 1;
    return `${prefix}${String(counter).padStart(3, '0')}`;
  };
}
