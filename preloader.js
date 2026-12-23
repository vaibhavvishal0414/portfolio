"use client";

import { useEffect, useRef, useState } from "react";
import { content } from "../content";

/* ── The intro ───────────────────────────────────────────────────
   A black panel greets you in a few languages, then leaves upward
   with a curved trailing edge — the edge starts bulging 300px below
   the screen and flattens as the panel goes, so the page underneath
   is uncovered by something that reads like a wave rather than a
   rectangle.

   The numbers are the reference's, to the millisecond:

     0ms       first word
     1000ms    the rest, 150ms apart, stopping on the last one
     2000ms    exit begins
     2200ms    the panel starts moving to -100vh   (800ms)
     2300ms    the curve starts flattening         (700ms)
     3000ms    both land, the panel is unmounted

   Everything uses cubic-bezier(0.76, 0, 0.24, 1).

   It runs once per visit, not once per page. A recruiter who clicks
   into a case study has already been greeted, and making them watch
   it again before the thing they asked for would be a tax.        */

const EASE = [0.76, 0, 0.24, 1];
const BULGE = 300; // how far the edge hangs below the screen at rest

/* cubic-bezier as a function of time, by Newton's method on x */
function bezier([x1, y1, x2, y2]) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const xAt = (t) => ((ax * t + bx) * t + cx) * t;
  const dxAt = (t) => (3 * ax * t + 2 * bx) * t + cx;

  return (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dxAt(t);
      if (Math.abs(d) < 1e-6) break;
      const err = xAt(t) - x;
      if (Math.abs(err) < 1e-6) break;
      t -= err / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}

const easeFn = bezier(EASE);

export const SEEN_KEY = "vv-greeted";

/* Has the visitor already been greeted this session? Read once, before
   paint, so the page never flashes a panel it is about to remove. */
export function alreadyGreeted() {
  if (typeof window === "undefined") return true;
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false; // private mode: greet them, it's harmless
  }
}

export default function Preloader({ onDone }) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const pathRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // the path is drawn in real pixels, so it can't be built until we
  // know how big the window is
  useEffect(() => {
    const read = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  const words = content.greetings || [];

  // one word at a time, and it does not loop
  useEffect(() => {
    if (index >= words.length - 1) return;
    const t = setTimeout(() => setIndex((i) => i + 1), index === 0 ? 1000 : 150);
    return () => clearTimeout(t);
  }, [index, words.length]);

  // exit, on its own clock rather than chained off the last word
  useEffect(() => {
    const go = setTimeout(() => setLeaving(true), 2000);
    const end = setTimeout(() => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode — they'll just be greeted again next time */
      }
      doneRef.current?.();
    }, 3000);
    return () => {
      clearTimeout(go);
      clearTimeout(end);
    };
  }, []);

  // flatten the curve: 700ms, 300ms after the exit starts
  useEffect(() => {
    if (!leaving || !size.h) return;
    let raf = 0;
    const started = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - started - 300) / 700));
      const bulge = BULGE * (1 - easeFn(t));
      if (pathRef.current) pathRef.current.setAttribute("d", d(size, bulge));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [leaving, size]);

  if (!words.length) return null;

  return (
    /* The exit moves `top`, not a transform. The path below is drawn in
       real pixel coordinates, and putting a transform on its parent
       would mean reasoning about two coordinate spaces at once for no
       gain — `top` is on the compositor here either way. */
    <div
      className={`intro${leaving ? " is-leaving" : ""}`}
      aria-hidden="true"
      style={{ top: leaving ? "-100vh" : 0 }}
    >
      {size.w > 0 ? (
        <>
          <p className="intro-word">
            <span className="intro-dot" />
            {words[index]}
          </p>
          <svg
            className="intro-curve"
            width={size.w}
            height={size.h + BULGE}
            viewBox={`0 0 ${size.w} ${size.h + BULGE}`}
            preserveAspectRatio="none"
          >
            <path ref={pathRef} d={d(size, BULGE)} />
          </svg>
        </>
      ) : null}
    </div>
  );
}

/* the screen as a rectangle, with its bottom edge bowed `bulge` px down */
function d({ w, h }, bulge) {
  return `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${h + bulge} 0 ${h} L0 0`;
}
