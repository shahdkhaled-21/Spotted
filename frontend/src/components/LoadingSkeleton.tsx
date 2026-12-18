export type LoadingSkeletonVariant = "card" | "list" | "profile" | "venues";

export interface LoadingSkeletonProps {
  variant?: LoadingSkeletonVariant;
  /** Number of placeholders for the "card" and "list" variants. */
  count?: number;
  /** Text announced to screen readers. */
  label?: string;
  className?: string;
}

const SHIMMER_CSS = `
@keyframes spotted-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.spotted-shimmer {
  background-color: #e5e7eb;
  background-image: linear-gradient(90deg, #e5e7eb 0%, #f3f4f6 50%, #e5e7eb 100%);
  background-size: 200% 100%;
}
  .dark .spotted-shimmer {
  background-color: #1e293b;
  background-image: linear-gradient(90deg, #1e293b 0%, #334155 50%, #1e293b 100%);
}
@media (prefers-reduced-motion: no-preference) {
  .spotted-shimmer { animation: spotted-shimmer 1.6s ease-in-out infinite; }
}
`;

function Block({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`spotted-shimmer rounded-md ${className}`}
    />
  );
}

function PinMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7 text-white/80"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z" />
    </svg>
  );
}

function VenueCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200"
    >
      <div className="spotted-shimmer flex h-24 w-28 shrink-0 items-center justify-center rounded-xl">
        <PinMark />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 py-0.5">
        <div className="flex flex-col gap-2">
          <Block className="h-4 w-3/4" />
          <Block className="h-3 w-2/5" />
        </div>
        <div className="flex gap-2">
          <Block className="h-6 w-16 rounded-full" />
          <Block className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ListRowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-3 border-b border-gray-200 py-3 last:border-b-0"
    >
      <Block className="h-10 w-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Block className="h-4 w-1/2" />
        <Block className="h-3 w-1/4" />
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="spotted-shimmer flex h-56 w-full items-center justify-center rounded-2xl sm:h-72">
        <PinMark />
      </div>
      <div className="flex flex-col gap-3">
        <Block className="h-7 w-2/3 sm:w-1/2" />
        <div className="flex gap-2">
          <Block className="h-6 w-20 rounded-full" />
          <Block className="h-6 w-24 rounded-full" />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200"
        >
          <Block className="h-5 w-1/4" />
          <Block className="h-3 w-full" />
          <Block className="h-3 w-5/6" />
        </div>
      ))}
    </div>
  );
}

function VenueGridCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="spotted-shimmer flex h-60 w-full items-center justify-center">
        <PinMark />
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <Block className="h-3 w-16" />
          <Block className="h-5 w-20 rounded-full" />
        </div>
        <Block className="h-5 w-3/4" />
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <Block className="h-4 w-20" />
          <Block className="h-4 w-24" />
        </div>
        <div className="flex items-center justify-between">
          <Block className="h-4 w-24" />
          <Block className="h-4 w-28" />
        </div>
      </div>
    </div>
  );
}

export default function LoadingSkeleton({
  variant = "card",
  count = 3,
  label = "Loading",
  className = "",
}: LoadingSkeletonProps) {
  const items = Array.from({ length: Math.max(1, count) });

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={className}
    >
      <style>{SHIMMER_CSS}</style>
      <span className="sr-only">{label}</span>
            {variant === "profile" ? (
        <ProfileSkeleton />
      ) : variant === "venues" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((_, i) => (
            <VenueGridCardSkeleton key={i} />
          ))}
        </div>
      ) : variant === "list" ? (
        <div>
          {items.map((_, i) => (
            <ListRowSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((_, i) => (
            <VenueCardSkeleton key={i} />
          ))}
        </div>
      )}
    </div>
  );
}
