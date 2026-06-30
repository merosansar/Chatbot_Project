'use client';

import { ErrorDisplay } from '@/components/shared/ErrorDisplay';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorDisplay
      title="Something went wrong"
      message={error.message || 'An unexpected error occurred. Please try again.'}
      onRetry={reset}
    />
  );
}
