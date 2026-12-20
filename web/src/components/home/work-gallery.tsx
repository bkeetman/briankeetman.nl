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
import type { ClientCase } from './home-data';

/**
 * Klantwerk gallery: Variant B layout (header with controls, centered
 * spotlight stage of max 840px, no scroll hijack) with Variant A's fan of
 * tilted back cards, continuous cross-glide transition and project index.
 *
 * The server render, and any render without JavaScript, is a plain list of
 * readable cards. The interactive gallery only switches on after hydration.
 */


const DURATION = 480;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SWIPE_THRESHOLD = 48;

const pad = (n: number) => String(n).padStart(2, '0');
const wrap = (n: number, COUNT: number) => ((n % COUNT) + COUNT) % COUNT;

/** Signed circular distance of card `i` from the active card (-1, 0, +1, 2 for 4 cards). */
function offset(i: number, active: number, COUNT: number) {
  const raw = (((i - active) % COUNT) + COUNT) % COUNT;
  return raw > COUNT / 2 ? raw - COUNT : raw;
}

/** Symmetric fan behind the active card: ±3° flanking cards and a centered depth layer. */
function fanTransform(d: number, COUNT: number) {
  if (d === 0) return 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
  const k = Math.abs(d);
  if (COUNT % 2 === 0 && k === COUNT / 2) {
    return 'translate3d(0, -5.5%, 0) rotate(0deg) scale(0.91)';
  }
  const s = Math.sign(d);
  return `translate3d(${s * k * 3.8}%, ${-k * 3}%, 0) rotate(${s * (k === 1 ? 3 : 5)}deg) scale(${1 - k * 0.045})`;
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

function caseFromHash(hash: string, COUNT: number) {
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

function Gallery({ clientCases, copy }: { clientCases: ClientCase[]; copy: Record<string, string> }) {
  const COUNT = clientCases.length;
  const live = useHydrated();
  const [gallery, setGallery] = useState<{ index: number; prev: number | null }>({
    index: 0,
    prev: null,
  });
  const { index, prev: prevIndex } = gallery;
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
    const next = wrap(n, COUNT);
    setGallery((current) =>
      current.index === next ? current : { index: next, prev: current.index },
    );
  }, [COUNT]);

  const step = (delta: number) => go(index + delta);

  // Continuous cross-glide: the incoming card glides softly into center focus
  // with an opacity fade while the previous card settles back into the fan.
  // No sudden z-index pop on Next, Prev, or Index jump; skipped for reduced motion.
  useLayoutEffect(() => {
    const old = shownIndex.current;
    shownIndex.current = index;
    if (!live || old === index || prefersReducedMotion()) return;

    const delta = offset(index, old, COUNT);
    const dir = Math.abs(delta) === COUNT / 2 ? (index > old ? 1 : -1) : delta >= 0 ? 1 : -1;
    const animations: Animation[] = [];

    const run = (card: HTMLElement | null, keyframes: Keyframe[], options?: KeyframeAnimationOptions) => {
      if (!card || typeof card.animate !== 'function') return;
      card.style.transition = 'none';
      const anim = card.animate(keyframes, { duration: DURATION, easing: EASING, ...options });
      const restore = () => {
        card.style.transition = '';
      };
      anim.onfinish = restore;
      anim.oncancel = restore;
      animations.push(anim);
    };

    // 1. Incoming spotlight card glides smoothly into center focus.
    run(cardRefs.current[index], [
      {
        transform: `translate3d(${dir * 5.5}%, -1.5%, 0) rotate(${dir * 2}deg) scale(0.965)`,
        opacity: 0,
        filter: 'brightness(0.88)',
      },
      {
        transform: `translate3d(${dir * 0.6}%, -0.15%, 0) rotate(${dir * 0.2}deg) scale(0.996)`,
        opacity: 1,
        filter: 'brightness(1)',
        offset: 0.65,
      },
      {
        transform: fanTransform(0, COUNT),
        opacity: 1,
        filter: 'brightness(1)',
      },
    ]);

    // 2. For 2-step index jumps, the outgoing card transitions behind ±1 while invisible.
    const oldNewOffset = offset(old, index, COUNT);
    if (Math.abs(oldNewOffset) === 2) {
      run(cardRefs.current[old], [
        {
          transform: fanTransform(0, COUNT),
          opacity: 1,
          filter: 'brightness(1)',
          zIndex: 4,
        },
        {
          transform: `translate3d(${-dir * 5}%, -2%, 0) rotate(${-dir * 2.5}deg) scale(0.94)`,
          opacity: 0,
          filter: 'brightness(0.6)',
          zIndex: 4,
          offset: 0.45,
        },
        {
          transform: fanTransform(oldNewOffset, COUNT),
          opacity: 0,
          filter: 'brightness(0.6)',
          zIndex: 2,
          offset: 0.5,
        },
        {
          transform: fanTransform(oldNewOffset, COUNT),
          opacity: 1,
          filter: 'brightness(0.6)',
          zIndex: 2,
        },
      ]);
    }

    // 3. Any back card crossing from one side of the fan to the opposite side
    //    (e.g. on a 2-step index jump) fades briefly so it never sweeps visibly behind.
    for (let i = 0; i < COUNT; i++) {
      if (i === index || i === old) continue;
      const before = offset(i, old, COUNT);
      const after = offset(i, index, COUNT);
      if (Math.abs(after - before) >= 2 && before !== 0 && after !== 0 && Math.sign(before) === -Math.sign(after)) {
        run(cardRefs.current[i], [
          { transform: fanTransform(before, COUNT), opacity: 1 },
          { transform: fanTransform(before, COUNT), opacity: 0, offset: 0.3 },
          { transform: fanTransform(after, COUNT), opacity: 0, offset: 0.4 },
          { transform: fanTransform(after, COUNT), opacity: 1 },
        ]);
      }
    }

    return () => {
      animations.forEach((anim) => anim.cancel());
    };
  }, [index, live, COUNT]);

  // Service links (#case0 ... #case3), direct hashes and history.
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
      const n = caseFromHash(hash, COUNT);
      if (n === null) return;
      event.preventDefault();
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      go(n);
      reveal();
    };
    const onPopState = () => {
      const n = caseFromHash(window.location.hash, COUNT);
      if (n !== null) go(n);
    };

    // A direct link such as /#case2 opens the gallery on that project.
    const frame = window.requestAnimationFrame(() => {
      const initial = caseFromHash(window.location.hash, COUNT);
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
  }, [live, go, COUNT]);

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
            <div className="tag">{copy.galleryTag}</div>
            <h2 id="werk-title">
              {copy.galleryTitle}<span>.</span>
            </h2>
          </div>
          {live && (
            <div className="controls">
              <button type="button" aria-label={copy.galleryPrevious} onClick={() => step(-1)}>
                <ChevronArrow direction="left" />
              </button>
              <output aria-live="polite">
                {pad(index + 1)} / {pad(COUNT)}
                <span className="sr"> {active.title}</span>
              </output>
              <button
                ref={nextRef}
                type="button"
                aria-label={copy.galleryNext}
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
            const d = offset(i, index, COUNT);
            const style: CSSProperties & Record<'--paper', string> = { '--paper': item.paper };
            if (live) {
              const dist = Math.abs(d);
              style.zIndex =
                dist === 0 ? 5 : dist === 1 ? (i === prevIndex ? 4 : 3) : 2;
              style.transform = fanTransform(d, COUNT);
            }
            return (
              <article
                key={item.id ?? item.href}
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
                      alt={item.imageAlt ?? ""}
                      style={{objectPosition: item.imagePosition}}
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
          <div className="index" role="group" aria-label={copy.galleryChoose}>
            {clientCases.map((item, i) => (
              <button
                key={item.id ?? item.href}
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

export function WorkGallery(props: {clientCases: ClientCase[]; copy: Record<string, string>}) {
  if (!props.clientCases.length) return null;
  return <Gallery key={props.clientCases.map((card) => card.id ?? card.href).join('|')} {...props} />;
}
