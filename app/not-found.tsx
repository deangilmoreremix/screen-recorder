"use client";

import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

export default function NotFound() {
  logger.warn("404 page accessed", {
    url: typeof window !== "undefined" ? window.location.href : "",
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full space-y-6 text-center">
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted">
            <span className="text-4xl font-bold text-muted-foreground">404</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Page not found</h2>
          <p className="text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => window.history.back()} variant="outline">
            Go back
          </Button>
          <Button onClick={() => (window.location.href = "/")} variant="default">
            Go back home
          </Button>
        </div>
      </div>
    </div>
  );
}
