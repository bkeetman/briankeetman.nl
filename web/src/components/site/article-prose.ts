/**
 * Typography for Sanity rich text on detail pages: Bebas Neue headings,
 * Inter body, light lines and pink accents. Headings take --accent when set.
 */
export const articleProse = [
  'prose prose-invert prose-lg',
  'prose-headings:text-[#fdf2ff] prose-headings:tracking-normal',
  'prose-h1:font-display prose-h1:font-normal prose-h1:uppercase prose-h1:text-5xl prose-h1:leading-none prose-h1:mt-16 prose-h1:mb-6',
  'prose-h2:font-display prose-h2:font-normal prose-h2:uppercase prose-h2:text-4xl prose-h2:leading-none prose-h2:mt-14 prose-h2:mb-5 [&_h2]:text-[var(--accent,#fdf2ff)]',
  'prose-h3:font-sans prose-h3:font-semibold prose-h3:text-2xl prose-h3:tracking-[-0.02em] prose-h3:mt-10 prose-h3:mb-4',
  'prose-h4:font-sans prose-h4:font-semibold prose-h4:text-xl',
  'prose-p:text-[#e0dbe1] prose-p:text-[17px] prose-p:leading-[1.7] prose-p:my-5',
  'prose-li:text-[#e0dbe1] prose-li:text-[17px] prose-li:my-1.5',
  'prose-strong:text-white prose-strong:font-semibold',
  'prose-a:text-[#ff88c8] prose-a:underline-offset-4 hover:prose-a:text-white',
  'prose-blockquote:border-l-[3px] prose-blockquote:border-[#d5147b] prose-blockquote:text-[#d2c8d2] prose-blockquote:font-normal',
  'prose-code:text-white prose-code:bg-[#2a2a2a] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none',
  'prose-pre:bg-transparent prose-pre:border-0 prose-pre:p-0 prose-pre:my-8 prose-pre:overflow-visible',
  'prose-pre-code:bg-transparent prose-pre-code:p-0 prose-pre-code:border-0 prose-pre-code:text-base prose-pre-code:leading-[1.5]',
  'prose-hr:border-[#fdf2ff30] prose-hr:my-14',
  'prose-img:rounded-[18px] prose-img:border prose-img:border-[#fdf2ff22] prose-img:my-10',
  'prose-th:text-white prose-th:border-[#fdf2ff30] prose-td:border-[#fdf2ff22]',
].join(' ');
