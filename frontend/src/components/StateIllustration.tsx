export type StateIllustrationKind = "default" | "search" | "saved" | "error";

interface StateIllustrationProps {
  kind?: StateIllustrationKind;
  className?: string;
}

const PIN_PATH =
  "M0 0 C-14 -16 -20 -26 -20 -34 A20 20 0 1 1 20 -34 C20 -26 14 -16 0 0 Z";

export default function StateIllustration({
  kind = "default",
  className = "h-32 w-auto",
}: StateIllustrationProps) {
  const isError = kind === "error";
  const pinFill = isError ? "fill-rose-500" : "fill-green-700";
  const streetDash = isError ? "6 8" : undefined;

  return (
    <svg
      viewBox="0 0 200 140"
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="100"
        cy="72"
        rx="92"
        ry="62"
        className={isError ? "fill-rose-50" : "fill-green-50"}
      />

      <rect
        x="30"
        y="22"
        width="140"
        height="92"
        rx="14"
        className="fill-white stroke-gray-200"
        strokeWidth="1.5"
      />
      <rect
        x="38"
        y="30"
        width="38"
        height="26"
        rx="6"
        className="fill-emerald-100"
      />
      <rect
        x="126"
        y="78"
        width="36"
        height="28"
        rx="6"
        className="fill-sky-100"
      />
      <g
        className="stroke-gray-200"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={streetDash}
      >
        <path d="M30 68 H170" />
        <path d="M92 22 V114" />
        <path d="M30 100 L92 68" />
        <path d="M92 68 L170 46" />
      </g>

      <ellipse cx="100" cy="80" rx="13" ry="4" className="fill-gray-900/10" />

      <g transform="translate(100 78)">
        <path d={PIN_PATH} className={pinFill} />
        <circle cx="0" cy="-34" r="9" className="fill-white" />
        {kind === "default" && (
          <circle cx="0" cy="-34" r="3.5" className="fill-green-700" />
        )}
        {kind === "search" && (
          <circle cx="0" cy="-34" r="3.5" className="fill-green-700" />
        )}
        {kind === "saved" && (
          <path
            d="M-3.5 -39 h7 v11 l-3.5 -2.6 l-3.5 2.6 z"
            className="fill-green-700"
          />
        )}
        {isError && (
          <path
            d="M-4 -38 L4 -30 M4 -38 L-4 -30"
            className="stroke-rose-500"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </g>

      {kind === "search" && (
        <g transform="translate(138 92)">
          <circle
            r="14"
            className="fill-white/70 stroke-gray-800"
            strokeWidth="4"
          />
          <path
            d="M10 10 L21 21"
            className="stroke-gray-800"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
