import AsyncStorage from '@react-native-async-storage/async-storage';
import { KeyValueStore, SnapshotStorage } from './storage';

/**
 * `@react-native-async-storage/async-storage` ships a web implementation backed by
 * localStorage, so one adapter covers Android, iOS and web. Its API is already
 * promise-based and matches `KeyValueStore` exactly.
 */
const adapter: KeyValueStore = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export const snapshotStorage = new SnapshotStorage(adapter);
