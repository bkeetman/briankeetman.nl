/** Placeholder card for an overview page without published content. */
export function EmptyState({ text }: { text: string }) {
  return (
    <div className="bk-card px-6 py-12 text-center">
      <p className="bk-display bk-h3 text-[#fdf2ff]">
        Binnenkort<span className="bk-dot">.</span>
      </p>
      <p className="bk-copy mx-auto mt-3">{text}</p>
    </div>
  );
}
