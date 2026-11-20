import type { ReactNode } from "react";
import StateIllustration from "./StateIllustration";

type EmptyStateVariant = "default" | "search" | "saved";
type EmptyStateSize = "page" | "inline";

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

export interface EmptyStateProps {
  title: string;
  message?: string;
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  /** Replaces the built-in illustration. */
  illustration?: ReactNode;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
}

const BUTTON_BASE =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2";

export default function EmptyState({
  title,
  message,
  variant = "default",
  size = "page",
  illustration,
  action,
  secondaryAction,
  className = "",
}: EmptyStateProps) {
  const isPage = size === "page";

  return (
    <section
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center rounded-2xl bg-gradient-to-b from-green-50/70 to-white text-center ring-1 ring-gray-200 ${
        isPage ? "gap-5 px-6 py-14" : "gap-4 px-4 py-8"
      } ${className}`}
    >
      {illustration ?? (
        <StateIllustration
          kind={variant}
          className={isPage ? "h-36 w-auto" : "h-24 w-auto"}
        />
      )}

      <div className="flex max-w-md flex-col gap-2">
        <h2
          className={`font-semibold tracking-tight text-gray-900 ${
            isPage ? "text-xl" : "text-base"
          }`}
        >
          {title}
        </h2>
        {message ? (
          <p className="text-sm leading-relaxed text-gray-600">{message}</p>
        ) : null}
      </div>

      {action || secondaryAction ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {action ? (
            <button
              type="button"
              onClick={action.onClick}
              className={`${BUTTON_BASE} bg-green-800 text-white shadow-sm hover:bg-green-900`}
            >
              {action.label}
            </button>
          ) : null}
          {secondaryAction ? (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className={`${BUTTON_BASE} bg-white text-gray-900 ring-1 ring-gray-300 hover:bg-gray-50`}
            >
              {secondaryAction.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
