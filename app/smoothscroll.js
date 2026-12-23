"use client";

import { useEffect } from "react";

/* ── Smooth scrolling ────────────────────────────────────────────
   The wheel stops moving the page directly. Instead it moves a
   target, and every frame the page eases a fraction of the way
   toward it — which is what turns a trackpad's steps into a glide,
   and makes everything driven by scroll position (the fan, the
   marquee, the drifting photographs) move smoothly too.

   Written here rather than pulled in, on purpose. The usual answer
   is Lenis or Locomotive, and both are good — but this site has to
   build on Vercel straight from GitHub with no chance to test a
   dependency first, and this is about sixty lines. The whole of it
   is below; nothing is hidden in a package.

   The page still scrolls natively. We only ever call scrollTo, so
   sticky elements, anchor links, the scrollbar, find-in-page and
   the browser's own scroll restoration all behave exactly as they
   did. That is the part hand-rolled smooth scrolling usually gets
   wrong, and it's why the rules below are worth the words.        */

// how much of the remaining distance to close each frame
const EASE = 0.1;
// below this many pixels, snap and stop — otherwise it creeps forever
const SNAP = 0.4;

export default function useSmoothScroll() {
  useEffect(() => {
    const mq = (q) => window.matchMedia(q).matches;

    // Touch devices already have momentum scrolling that people know
    // the feel of, and overriding it makes a phone feel broken.
    // Reduced motion means exactly this kind of thing.
    if (mq("(pointer: coarse)") || mq("(prefers-reduced-motion: reduce)")) {
      return;
    }

    let target = window.scrollY;
    let current = target;
    let applied = target;
    let raf = 0;
    let running = false;
    let lastH = document.documentElement.scrollHeight;

    const limit = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    /* Did anything other than us move the page since our last write?
       Checked at the top of each frame rather than in a scroll handler,
       because a scroll event arrives a beat late: by the time it runs,
       `applied` has moved on and the two always differ mid-glide. Read
       synchronously here, `applied` is exactly what we wrote last
       frame, so a mismatch can only be somebody else: a keypress, a
       dragged scrollbar, an anchor jump, a script. */
    const hijacked = () => Math.abs(window.scrollY - applied) > 2;

    const adopt = () => {
      target = window.scrollY;
      current = target;
      applied = target;
      running = false;
    };

    const frame = () => {
      /* A picture finishing loading makes the document taller, which
         moves scrollY without anyone touching anything. That is not a
         hijack, and treating it as one cut a glide short every time an
         image landed during it. Re-clamp and carry on instead. */
      const h = document.documentElement.scrollHeight;
      if (h !== lastH) {
        lastH = h;
        target = Math.max(0, Math.min(limit(), target));
        applied = Math.round(window.scrollY);
      } else if (hijacked()) {
        // otherwise whoever moved the page last wins, and we get out
        // of the way. Without this, clicking a contents link while the
        // page was still gliding from your last wheel yanked you back.
        adopt();
        return;
      }

      const dist = target - current;
      if (Math.abs(dist) < SNAP) {
        current = target;
        running = false;
      } else {
        current += dist * EASE;
        raf = requestAnimationFrame(frame);
      }
      applied = Math.round(current);
      window.scrollTo(0, applied);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    // and while we're idle, adopt whatever the page did without us
    const onScroll = () => {
      const h = document.documentElement.scrollHeight;
      if (h !== lastH) {
        lastH = h;
        applied = Math.round(window.scrollY);
        target = Math.max(0, Math.min(limit(), target));
        return;
      }
      if (!running && hijacked()) adopt();
    };

    /* A wheel over something with its own scrollbar — the enlarged
       screen viewer, mainly — belongs to that thing, not the page.
       Hand it back unless it has already hit the end in the
       direction being scrolled. */
    const overScrollable = (node, dy) => {
      let el = node;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.nodeType === 1) {
          const room = el.scrollHeight - el.clientHeight;
          if (room > 2) {
            const oy = getComputedStyle(el).overflowY;
            if (oy === "auto" || oy === "scroll") {
              const atTop = el.scrollTop <= 0;
              const atEnd = el.scrollTop >= room - 1;
              if (!((dy < 0 && atTop) || (dy > 0 && atEnd))) return true;
            }
          }
        }
        el = el.parentNode;
      }
      return false;
    };

    const onWheel = (e) => {
      // pinch-zoom and the OS's own gestures stay the OS's business
      if (e.ctrlKey || e.metaKey) return;
      // while a dialog has the page locked, there is nothing to move
      if (document.body.style.overflow === "hidden") return;
      if (overScrollable(e.target, e.deltaY)) return;

      e.preventDefault();
      // DOM_DELTA_LINE / _PAGE come from mice and some drivers
      const mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      target = Math.max(0, Math.min(limit(), target + e.deltaY * mult));
      start();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}
