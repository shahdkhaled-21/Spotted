import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import StateIllustration from "../components/StateIllustration";

const BUTTON_BASE =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2";

export default function NotFoundPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const previous = document.title;
    document.title = "Page not found | Spotted";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div
      className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-16 text-center"
    >
      <StateIllustration kind="search" className="h-40 w-auto" />

      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          We could not find that page
        </h1>
        <p className="text-sm leading-relaxed text-gray-600">
          The link may be broken, or the place may no longer be listed. Go back
          to the map to keep exploring.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className={`${BUTTON_BASE} bg-green-800 text-white shadow-sm hover:bg-green-900`}
        >
          Back to Explore
        </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className={`${BUTTON_BASE} bg-white text-gray-900 ring-1 ring-gray-300 hover:bg-gray-50`}
        >
          Go to previous page
        </button>
      </div>
    </div>
  );
}
