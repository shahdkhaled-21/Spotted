import { useState } from "react";
import StateIllustration from "./StateIllustration";

type ErrorStateSize = "page" | "inline";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  /** Technical detail (for example the HTTP status). Shown only on request. */
  detail?: string;
  /** Return a promise so the button can show a busy state while retrying. */
  onRetry?: () => void | Promise<unknown>;
  retryLabel?: string;
  size?: ErrorStateSize;
  className?: string;
}

export default function ErrorState({
  title = "We could not load this information",
  message = "Check your connection, then try again. If the problem continues, come back in a few minutes.",
  detail,
  onRetry,
  retryLabel = "Try again",
  size = "page",
  className = "",
}: ErrorStateProps) {
  const [retrying, setRetrying] = useState(false);
  const isPage = size === "page";

  async function handleRetry() {
    if (!onRetry || retrying) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  }

  return (
    <section
      role="alert"
      className={`flex flex-col items-center rounded-2xl bg-gradient-to-b from-rose-50/70 to-white text-center ring-1 ring-rose-200 ${
        isPage ? "gap-5 px-6 py-14" : "gap-4 px-4 py-8"
      } ${className}`}
    >
      <StateIllustration
        kind="error"
        className={isPage ? "h-36 w-auto" : "h-24 w-auto"}
      />

      <div className="flex max-w-md flex-col gap-2">
        <h2
          className={`font-semibold tracking-tight text-gray-900 ${
            isPage ? "text-xl" : "text-base"
          }`}
        >
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-gray-600">{message}</p>
      </div>

      {onRetry ? (
        <button
          type="button"
          onClick={handleRetry}
          disabled={retrying}
          aria-busy={retrying}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {retrying ? (
            <>
              <svg
                className="h-4 w-4 motion-safe:animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="currentColor"
                  strokeOpacity="0.3"
                  strokeWidth="3"
                />
                <path
                  d="M21 12a9 9 0 00-9-9"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              Retrying
            </>
          ) : (
            retryLabel
          )}
        </button>
      ) : null}

      {detail ? (
        <details className="w-full max-w-md text-left text-xs text-gray-500">
          <summary className="cursor-pointer select-none rounded px-1 py-1 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900">
            Technical details
          </summary>
          <p className="mt-1 break-words rounded-lg bg-gray-100 p-3 font-mono">
            {detail}
          </p>
        </details>
      ) : null}
    </section>
  );
}
