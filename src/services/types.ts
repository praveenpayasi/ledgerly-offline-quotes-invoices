/** Shared contracts for the platform-split file and print services. */

export type TransferOutcome =
  | { status: 'done'; detail: string }
  | { status: 'cancelled' }
  | { status: 'error'; error: string };

export type PickOutcome =
  | { status: 'picked'; text: string; name: string }
  | { status: 'cancelled' }
  | { status: 'error'; error: string };

export const describeError = (err: unknown): string => {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  return 'Something went wrong.';
};
