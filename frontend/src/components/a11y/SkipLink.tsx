// "Skip to main content" link (H-1, step 6). It is invisible until it receives keyboard focus.
// Place it as the FIRST element inside the app layout, and give the page's <main> element
// id="main-content" and tabIndex={-1}.
export default function SkipLink({ label = 'Skip to main content' }: { label?: string }) {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[3000] focus:rounded-lg focus:bg-indigo-700 focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-indigo-300"
    >
      {label}
    </a>
  )
}