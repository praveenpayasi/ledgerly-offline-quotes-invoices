/**
 * The tests run under Node (tsx + node:test) while the app code is type-checked for
 * React Native. `expo/tsconfig.base` does not pull in Node's globals, so the Node type
 * definitions are referenced here rather than widening the whole project's `types`.
 */
/// <reference types="node" />
