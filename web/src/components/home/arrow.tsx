/** Diagonal arrow used throughout the redesign. Decorative only. */
export function Arrow({ className = 'bk-arrow' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className}>
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}
