'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/atoms/Button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Global application error:', error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-9xl font-bold text-red-500 mb-4">500</h1>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Application Error
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              A critical error occurred. Please refresh the page or contact
              support if the problem persists.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" onClick={reset}>
                Try Again
              </Button>
              <Link href="/">
                <Button variant="ghost">Go to Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

