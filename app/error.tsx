"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Next.js Error Boundary caught an error", {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      componentStack: (error as any).componentStack,
    });
  }, [error]);

  const handleReport = () => {
    const subject = encodeURIComponent("Application Error Report");
    const body = encodeURIComponent(
      `Error: ${error.message}\nDigest: ${error.digest || "N/A"}\nTimestamp: ${new Date().toISOString()}\n\nSteps to reproduce:\n1. \n2. \n3. `
    );
    window.open(`mailto:support@example.com?subject=${subject}&body=${body}`, "_blank");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full space-y-6 text-center">
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
            <svg
              className="w-8 h-8 text-destructive"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Something went wrong</h2>
          <p className="text-muted-foreground">
            We encountered an unexpected error. Our team has been notified.
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-4 text-left">
          <p className="text-sm font-mono text-muted-foreground break-all">
            {error.message || "Unknown error occurred"}
          </p>
          {error.digest && (
            <p className="text-xs text-muted-foreground mt-2">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} variant="default">
            Try Again
          </Button>
          <Button onClick={handleReport} variant="outline">
            Report Issue
          </Button>
        </div>

        <div className="pt-4">
          <Button
            onClick={() => (window.location.href = "/")}
            variant="ghost"
            className="text-muted-foreground"
          >
            Go back home
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          If this problem persists, please contact support with the error details.
        </p>
      </div>
    </div>
  );
}
