'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

import { Arrow } from './arrow';
import { clientCases } from './home-data';

/**
 * Klantwerk gallery: Variant B layout (header with controls, centered
 * spotlight stage of max 840px, no scroll hijack) with Variant A's fan of
 * tilted back cards, flip transition and project index.
 *
 * The server render, and any render without JavaScript, is a plain list of
 * readable cards. The interactive gallery only switches on after hydration.
 */

const COUNT = clientCases.length;
const DURATION = 650;
const SWIPE_THRESHOLD = 48;

const pad = (n: number) => String(n).padStart(2, '0');
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/** Signed distance of card `i` from the active card, in -2..2. */
const offset = (i: number, active: number) =>
  ((i - active + COUNT + 2) % COUNT) - 2;

/** Light fan behind the active card: ±3° and ±5° layers peeking up and out. */
function fanTransform(d: number) {
  if (d === 0) return 'none';
  const k = Math.abs(d);
  const s = Math.sign(d);
  return `translate(${s * k * 3.4}%, ${-k * 3}%) rotate(${s * (k === 1 ? 3 : 5)}deg) scale(${1 - k * 0.045})`;
}

const subscribeNoop = () => () => {};
/** False during SSR and hydration, true once the client has taken over. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function caseFromHash(hash: string) {
  const match = /^#case(\d+)$/.exec(hash);
  if (!match) return null;
  const n = Number(match[1]);
  return n < COUNT ? n : null;
}

function ChevronArrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
      <path
        d={direction === 'left' ? 'M20 12H4m6-6-6 6 6 6' : 'M4 12h16m-6-6 6 6-6 6'}
      />
    </svg>
  );
}

export function WorkGallery() {
  const live = useHydrated();
  const [index, setIndex] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const shownIndex = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((n: number) => {
    // The active card is about to become inert; keep focus somewhere useful.
    if (stageRef.current?.contains(document.activeElement)) {
      nextRef.current?.focus({ preventScroll: true });
    }
    setIndex(wrap(n));
  }, []);

  const step = (delta: number) => go(index + delta);

  // Playful flip: the outgoing card swings out to the side, then tucks
  // into its place in the fan. Skipped entirely for reduced motion.
  useLayoutEffect(() => {
    const old = shownIndex.current;
    shownIndex.current = index;
    if (!live || old === index || prefersReducedMotion()) return;
    const card = cardRefs.current[old];
    if (!card || typeof card.animate !== 'function') return;
    const d = offset(old, index);
    const side = d < 0 ? -1 : 1;
    const out = `translate(${side * 34}%, -2%) rotate(${side * 8}deg) scale(0.96)`;
    // Let the keyframes own transform and filter for this card.
    card.style.transition = 'none';
    const animation = card.animate(
      [
        { transform: 'none', filter: 'brightness(1)', zIndex: 8 },
        { transform: out, filter: 'brightness(.9)', zIndex: 8, offset: 0.45 },
        { transform: out, filter: 'brightness(.8)', zIndex: 1, offset: 0.5 },
        { transform: fanTransform(d), filter: 'brightness(.6)', zIndex: 5 - Math.abs(d) },
      ],
      { duration: DURATION, easing: 'ease-in-out' },
    );
    const restore = () => {
      card.style.transition = '';
    };
    animation.onfinish = restore;
    animation.oncancel = restore;
    return () => animation.cancel();
  }, [index, live]);

  // Service links (#case0 ... #case4), direct hashes and history.
  useEffect(() => {
    if (!live) return;
    const root = rootRef.current;
    const reveal = () =>
      root?.scrollIntoView({
        block: 'start',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href^="#case"]');
      if (!link) return;
      const hash = link.getAttribute('href') ?? '';
      const n = caseFromHash(hash);
      if (n === null) return;
      event.preventDefault();
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      go(n);
      reveal();
    };
    const onPopState = () => {
      const n = caseFromHash(window.location.hash);
      if (n !== null) go(n);
    };

    // A direct link such as /#case2 opens the gallery on that project.
    const frame = window.requestAnimationFrame(() => {
      const initial = caseFromHash(window.location.hash);
      if (initial === null) return;
      go(initial);
      root?.scrollIntoView({ block: 'start' });
    });

    document.addEventListener('click', onClick);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', onPopState);
    };
  }, [live, go]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  };

  // Optional swipe. Buttons stay the primary single-pointer path (WCAG
  // 2.5.7); touch-action keeps vertical scrolling and pinch zoom native.
  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    if ((event.target as Element).closest('a')) return;
    swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    }
  };
  const onPointerCancel = () => {
    swipe.current = null;
  };

  const active = clientCases[index];

  return (
    <section
      id="werk"
      ref={rootRef}
      aria-labelledby="werk-title"
      className={live ? 'live' : undefined}
      onKeyDown={live ? onKeyDown : undefined}
    >
      <div className="frame">
        <div className="desk">
          <div>
            <div className="tag">Portfolio</div>
            <h2 id="werk-title">
              Klantwerk<span>.</span>
            </h2>
          </div>
          {live && (
            <div className="controls">
              <button type="button" aria-label="Vorig project" onClick={() => step(-1)}>
                <ChevronArrow direction="left" />
              </button>
              <output aria-live="polite">
                {pad(index + 1)} / {pad(COUNT)}
                <span className="sr"> {active.title}</span>
              </output>
              <button
                ref={nextRef}
                type="button"
                aria-label="Volgend project"
                onClick={() => step(1)}
              >
                <ChevronArrow direction="right" />
              </button>
            </div>
          )}
        </div>

        <div
          className="stage"
          ref={stageRef}
          onPointerDown={live ? onPointerDown : undefined}
          onPointerUp={live ? onPointerUp : undefined}
          onPointerCancel={live ? onPointerCancel : undefined}
          onDragStart={live ? (event) => event.preventDefault() : undefined}
        >
          {clientCases.map((item, i) => {
            const d = offset(i, index);
            const style: CSSProperties & Record<'--paper', string> = { '--paper': item.paper };
            if (live) {
              style.zIndex = 5 - Math.abs(d);
              style.transform = fanTransform(d);
            }
            return (
              <article
                key={item.title}
                id={`case${i}`}
                ref={(node) => {
                  cardRefs.current[i] = node;
                }}
                inert={live && d !== 0}
                data-active={live && d === 0 ? '' : undefined}
                style={style}
              >
                <div>
                  <small>
                    {pad(i + 1)} &nbsp; / &nbsp; {pad(COUNT)}
                  </small>
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                  <a
                    href={item.href}
                    aria-label={`${item.linkLabel} ${item.title}`}
                    {...(item.external ? { rel: 'noopener noreferrer' } : {})}
                  >
                    {item.linkLabel} <Arrow />
                  </a>
                </div>
                <figure>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt=""
                      sizes="(max-width: 960px) 94vw, 840px"
                      draggable={false}
                    />
                  ) : (
                    <strong aria-hidden="true">{item.title}</strong>
                  )}
                </figure>
              </article>
            );
          })}
        </div>

        {live && (
          <div className="index" role="group" aria-label="Kies een project">
            {clientCases.map((item, i) => (
              <button
                key={item.title}
                type="button"
                aria-current={i === index ? 'true' : undefined}
                onClick={() => go(i)}
              >
                <small>{pad(i + 1)}</small>
                {item.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
