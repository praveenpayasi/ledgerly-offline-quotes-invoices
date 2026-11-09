import { useCallback, useState } from 'react';

export interface Feedback {
  tone: 'info' | 'success' | 'warning' | 'danger';
  title: string;
  message?: string;
}

/** Tiny inline-feedback holder so screens never need a toast library or `Alert`. */
export function useFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const clear = useCallback(() => setFeedback(null), []);
  const show = useCallback((next: Feedback) => setFeedback(next), []);
  const showError = useCallback((message: string) => setFeedback({ tone: 'danger', title: 'That did not work', message }), []);
  const showSuccess = useCallback((title: string, message?: string) => setFeedback({ tone: 'success', title, message }), []);
  return { feedback, show, showError, showSuccess, clear };
}
