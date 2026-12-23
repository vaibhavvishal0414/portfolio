"use client";

import { useEffect, useRef, useState } from "react";
import { content } from "../content";
import Preloader, { alreadyGreeted } from "./preloader";
import SiteFooter from "./footer";
import useSmoothScroll from "./smoothscroll";

/* ── The giant name, scaled to span the full width ───────────── */
function FitName({ text }) {
  const wrapRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const el = textRef.current;
    if (!wrap || !el) return;
    const inner = el.firstElementChild;
    if (!inner) return;

    // Measure, set, then verify — and correct if the number moved.
    // This is what makes it survive a late webfont swap.
    const fit = () => {
      const target = wrap.clientWidth;
      if (!target) return;

      let size = parseFloat(el.style.fontSize) || 100;
      for (let i = 0; i < 6; i++) {
        // measure the inline span — a block element reports its own
        // width here, not the width of the text overflowing it
        const natural = inner.getBoundingClientRect().width;
        if (!natural) return;
        const next = size * (target / natural);
        if (Math.abs(next - size) < 0.25) break;
        size = next;
        el.style.fontSize = `${size}px`;
      }
    };

    el.style.fontSize = "100px";
    fit();

    // Catch the font swapping in after first paint.
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(fit);
      if (document.fonts.load) {
        document.fonts.load('800 100px "Geist"').then(fit).catch(() => {});
      }
    }

    // Any later metric change — font swap, zoom, viewport — refits.
    let ro;
    if (typeof ResizeObserver !== "undefined") {
      let busy = false;
      ro = new ResizeObserver(() => {
        if (busy) return;
        busy = true;
        requestAnimationFrame(() => {
          fit();
          busy = false;
        });
      });
      ro.observe(wrap);
    }

    window.addEventListener("resize", fit);
    const late = setTimeout(fit, 1200);

    return () => {
      window.removeEventListener("resize", fit);
      clearTimeout(late);
      if (ro) ro.disconnect();
    };
  }, [text]);

  return (
    <div className="name-wrap" ref={wrapRef}>
      <h1 className="name" ref={textRef}>
        <span>{text}</span>
      </h1>
    </div>
  );
}

/* ── The photograph drifts against the pointer ───────────────── */
function Parallax({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // How far the photo may drift, in px. The image is overscaled by 8%,
    // which hides 3.7% of the viewport beyond each edge; keeping the reach
    // under that means the drift can never pull an edge into view, at any
    // window size.
    const reach = () => Math.min(24, window.innerHeight * 0.028);
    let REACH = reach();

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = null;

    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      // -1 … 1 from the centre of the viewport
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      // drifts against the pointer, which reads as depth
      tx = -nx * REACH;
      ty = -ny * REACH;
    };

    const onResize = () => {
      REACH = reach();
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hero-photo">
      {/* the frame above stays put and clips; only this layer moves */}
      <div className="hero-photo-inner" ref={ref}>
        {children}
      </div>
    </div>
  );
}

/* ── Frosted card that trails the cursor ─────────────────────── */
function InfoCard() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // The card belongs to the hero — once you've scrolled past it, it goes.
    // This has to be wired up for every device, including the touch ones
    // that skip the cursor-tracking below, or it lingers over the next
    // section as a dark panel on a light background.
    const onScroll = () => {
      el.classList.toggle(
        "card--gone",
        window.scrollY > window.innerHeight * 0.45
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // On touch devices the card just sits where the CSS puts it.
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.classList.add("card--static");
      return () => window.removeEventListener("scroll", onScroll);
    }

    const margin = 26;
    let tx = window.innerWidth * 0.08;
    let ty = window.innerHeight * 0.16;
    let x = tx;
    let y = ty;
    let raf = null;

    const clamp = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      tx = Math.max(margin, Math.min(window.innerWidth - w - margin, tx));
      ty = Math.max(margin, Math.min(window.innerHeight - h - margin, ty));
    };

    const loop = () => {
      x += (tx - x) * 0.17;
      y += (ty - y) * 0.17;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      tx = e.clientX + 24;
      ty = e.clientY + 24;
      clamp();
    };

    clamp();
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    window.addEventListener("mousemove", onMove);
    window.addEventListener("resize", clamp);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", clamp);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <aside className="card" ref={ref}>
      <p className="card-greeting">{content.greeting}</p>
      <p className="card-body">{content.intro}</p>
    </aside>
  );
}

/* ── The line that lights up as you scroll ───────────────────────
   Every character is its own span. Scroll position decides how many
   of them are lit, so the sentence fills in reading order — across
   lines, not down them, which a plain gradient could never do.      */
function Statement() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const chars = Array.from(el.querySelectorAll(".st-c"));
    if (!chars.length) return;

    const lightAll = () => chars.forEach((c) => c.classList.add("is-on"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lightAll();
      return;
    }

    let lit = 0;
    let raf = null;

    const update = () => {
      raf = null;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // starts filling as it rises past 86% of the screen and is done by
      // the time it reaches 45% — finishing well before the page runs out
      const from = vh * 0.86;
      const to = vh * 0.45;
      let p = (from - r.top) / (from - to);
      p = p < 0 ? 0 : p > 1 ? 1 : p;

      const n = Math.round(p * chars.length);
      if (n === lit) return;
      if (n > lit) for (let i = lit; i < n; i++) chars[i].classList.add("is-on");
      else for (let i = n; i < lit; i++) chars[i].classList.remove("is-on");
      lit = n;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // if anything above ever throws, don't leave the sentence unreadable
    const failsafe = setTimeout(() => {
      if (lit === 0 && el.getBoundingClientRect().top < window.innerHeight * 0.5) {
        lightAll();
      }
    }, 4000);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(failsafe);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const words = content.statement.split(" ");
  const nodes = [];
  words.forEach((w, wi) => {
    // a real space between words, so lines still wrap normally
    if (wi) nodes.push(<span key={`s${wi}`}> </span>);
    nodes.push(
      <span className="st-w" key={`w${wi}`}>
        {Array.from(w).map((ch, ci) => (
          <span className="st-c" key={ci}>
            {ch}
          </span>
        ))}
      </span>
    );
  });

  return (
    <section className="statement">
      <span className="st-tag">
        <i />
        {content.statementTag}
      </span>
      <p className="st-line" ref={ref}>
        {nodes}
      </p>
    </section>
  );
}

/* ── Icons ───────────────────────────────────────────────────── */
function IconDownload() {
  return (
    <svg className="bar-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v11" />
      <path d="m7.5 10 4.5 4.5 4.5-4.5" />
      <path d="M4.5 20h15" />
    </svg>
  );
}

function IconLinkedIn() {
  return (
    <svg className="bar-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1-.02 5 2.5 2.5 0 0 1 .02-5zM3.2 9h3.6v12H3.2zM9.2 9h3.45v1.65h.05c.5-.9 1.75-1.9 3.6-1.9 3.85 0 4.5 2.25 4.5 5.2V21h-3.6v-5.35c0-1.28-.02-2.92-1.85-2.92-1.85 0-2.14 1.4-2.14 2.83V21H9.2z" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg className="bar-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.6" />
      <path d="m3.4 7.6 8.6 5.8 8.6-5.8" />
    </svg>
  );
}

/* ── The buttons ─────────────────────────────────────────────────
   Three things happen at once on hover:

   1. MAGNETIC PULL — the button leans toward the cursor while the
      cursor is near, and the label leans further than the button does,
      which is what sells it as a physical object rather than a slide.
   2. DIRECTIONAL FILL — a coloured panel wipes in from the edge the
      cursor actually crossed, and leaves by the edge it exits. Enter
      from below and it rises; enter from above and it drops.
   3. LABEL SWAP — the label is there twice. One copy leaves, its
      duplicate arrives behind it.

   All of it is off for touch and reduced-motion; the buttons still
   work, they just don't perform.                                    */
function useFancyButton(strength = 0.22, labelLead = 0.45) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // which half of the button the pointer is in, vertically
    const enteredAbove = (e) => {
      const r = el.getBoundingClientRect();
      return e.clientY - r.top < r.height / 2;
    };

    const onEnter = (e) => {
      el.classList.toggle("from-top", enteredAbove(e));
      el.classList.add("is-hover");
    };
    const onLeave = (e) => {
      // leave the way you left, so the fill never jumps across
      el.classList.toggle("from-top", enteredAbove(e));
      el.classList.remove("is-hover");
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    const still =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (still) {
      return () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      };
    }

    const shift = el.querySelector(".btn-shift");
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = null;

    // These buttons sit in a row 14px apart, which changes what a magnet
    // can safely do. Two rules keep them from colliding:
    //
    //   Only the button under the cursor moves. A reach that extends past
    //   a button's own edges makes neighbours lean toward each other at
    //   once, which is what made the row look like it was falling apart.
    //   `is-hover` is set on enter and cleared on leave, so exactly one
    //   button is ever pulling.
    //
    //   And the pull is capped at 6px, well under the 14px gap, so even a
    //   fully-leaning button keeps clear air around it.
    const CAP_X = 6;
    const CAP_Y = 4;
    const cap = (v, c) => (v > c ? c : v < -c ? -c : v);

    const onMove = (e) => {
      if (!el.classList.contains("is-hover")) {
        tx = 0;
        ty = 0;
        return;
      }
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      tx = cap(dx * strength, CAP_X);
      ty = cap(dy * strength, CAP_Y);
    };

    const loop = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (shift) {
        shift.style.transform = `translate3d(${(x * labelLead).toFixed(2)}px, ${(
          y * labelLead
        ).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);

    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [strength, labelLead]);

  return ref;
}

/* the label, twice — one copy leaves as the other arrives */
function Swap({ children }) {
  return (
    <span className="btn-swap">
      <span className="btn-face">{children}</span>
      <span className="btn-face btn-face--in" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

function FancyLink({ className = "", children, ...rest }) {
  const ref = useFancyButton();
  return (
    <a className={`btn ${className}`} ref={ref} {...rest}>
      <span className="btn-fill" aria-hidden="true" />
      <span className="btn-shift">
        <Swap>{children}</Swap>
      </span>
    </a>
  );
}

/* ── Top bar ─────────────────────────────────────────────────── */
function TopBar({ open, setOpen }) {
  const a = content.actions;
  const ref = useRef(null);
  const togRef = useFancyButton(0.34, 0.4);

  // The bar is fixed, so it passes over both the photograph and the
  // light section below it. Invert it once it's over the light one.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onScroll = () => {
      const heroBottom = window.innerHeight - window.scrollY;
      el.classList.toggle("bar--light", heroBottom < el.offsetHeight * 0.55);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header className={`bar${open ? " bar--menu" : ""}`} ref={ref}>
      <span className="bar-mark">{content.name}</span>

      <div className="bar-right">
        <FancyLink
          className="bar-link bar-link--tight"
          href={content.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label={a.linkedin}
          tabIndex={open ? -1 : 0}
        >
          <IconLinkedIn />
          <span className="bar-label">{a.linkedin}</span>
        </FancyLink>

        <FancyLink
          className="bar-link bar-link--tight"
          href={`mailto:${content.email}`}
          aria-label={a.email}
          tabIndex={open ? -1 : 0}
        >
          <IconMail />
          <span className="bar-label">{a.email}</span>
        </FancyLink>

        {/* the primary — solid, so the eye lands here first */}
        <FancyLink
          className="bar-link bar-cv"
          href={content.resume}
          download
          tabIndex={open ? -1 : 0}
        >
          <IconDownload />
          <span className="bar-label">{a.cv}</span>
        </FancyLink>

        <button
          className={`btn bar-toggle${open ? " is-open" : ""}`}
          ref={togRef}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span className="btn-fill" aria-hidden="true" />
          <span className="btn-shift">
            {/* a plus that rotates into a cross */}
            <span className="bar-plus">
              <i />
              <i />
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}

/* ── The side panel ──────────────────────────────────────────────
   It doesn't slide in from anywhere. It grows out of the toggle's own
   footprint — closed, the panel is exactly the size of the round
   button sitting on top of it — and overshoots the corner by 16px on
   open so the button ends up nested inside it.

   The links fold up out of the page: each sits in its own short
   perspective box, so rotateX(90°) reads as a hinge at the baseline
   rather than a flat squash.                                        */
function Panel({ open, setOpen }) {
  const ref = useRef(null);
  const links = content.menu.filter((m) => m.href);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e) => {
      const panel = ref.current;
      if (!panel) return;
      // the toggle has its own handler; don't fight it
      if (e.target.closest(".bar-toggle")) return;
      if (!panel.contains(e.target)) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, setOpen]);

  return (
    <div
      className={`panel${open ? " is-open" : ""}`}
      ref={ref}
      aria-hidden={!open}
    >
      <div className="panel-body">
        <span
          className="panel-eyebrow"
          style={{ transitionDelay: open ? "0.3s" : "0s" }}
        >
          Get in touch
        </span>

        <nav className="panel-nav">
          {links.map((m, i) => (
            <div className="panel-row" key={m.label}>
              <a
                href={m.href}
                target={m.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${0.34 + i * 0.07}s` : "0s" }}
              >
                <span className="panel-idx">0{i + 1}</span>
                {m.label}
              </a>
            </div>
          ))}
        </nav>

        <div className="panel-foot">
          <a
            href={`mailto:${content.email}`}
            tabIndex={open ? 0 : -1}
            style={{
              transitionDelay: open ? `${0.42 + links.length * 0.05}s` : "0s",
            }}
          >
            {content.email}
          </a>
        </div>
      </div>
    </div>
  );
}


/* ── Selected work ───────────────────────────────────────────────
   One card, full width, because one project shown confidently beats
   a two-column grid with a hole in it.

   The "View Project" badge follows the cursor across the card and
   scales in from nothing — it's the whole hover interaction from the
   reference, and it's why the card needs no visible button.        */
function WorkCard({ project }) {
  const ref = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const dot = dotRef.current;
    if (!el || !dot) return;

    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = null;
    let live = false;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!live) {
        // drop it straight under the cursor the first time, so it
        // doesn't come flying in from the corner
        x = tx;
        y = ty;
        live = true;
      }
    };

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      dot.style.transform = `translate3d(${x - 52}px, ${y - 52}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const onLeave = () => {
      live = false;
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <a className="work-card" href={`/work/${project.slug}`} ref={ref}>
      <div className="work-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.thumb || project.cover} alt={project.title} />
      </div>

      <span className="work-dot" ref={dotRef} aria-hidden="true">
        View
        <br />
        Project
      </span>

      <div className="work-meta">
        <span className="work-title">{project.title}</span>
        <span className="work-cat">{project.category}</span>
      </div>
    </a>
  );
}

function SelectedWork() {
  const projects = content.work || [];
  if (!projects.length) return null;

  return (
    <section className="work" id="work">
      <div className="work-head">
        <h2 className="work-h">
          Selected Work
          <sup>{String(projects.length).padStart(2, "0")}</sup>
        </h2>
      </div>

      <div className="work-grid">
        {projects.map((p) => (
          <WorkCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}

/* ── The page ────────────────────────────────────────────────── */
export default function Page() {
  useSmoothScroll();

  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // null until we've read sessionStorage — rendering the panel and then
  // yanking it away would be worse than a frame of nothing
  const [intro, setIntro] = useState(null);

  useEffect(() => {
    const greeted = alreadyGreeted();
    setIntro(!greeted);
    // if the panel is showing, the hero should be mid-entrance as it
    // lifts rather than starting from scratch afterwards
    const t = setTimeout(() => setReady(true), greeted ? 60 : 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`page${ready ? " is-ready" : ""}`}>
      {intro ? <Preloader onDone={() => setIntro(false)} /> : null}
      <main className="hero">
        <Parallax>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content.portrait}
            alt={`${content.name}, ${content.role}`}
          />
        </Parallax>

        <div className="hero-veil" aria-hidden="true" />

        <FitName text={content.name} />
      </main>

      <Statement />

      <SelectedWork />

      <SiteFooter />

      {/* these sit above the page rather than inside the hero, so they
          stay put once it scrolls */}
      <Panel open={menuOpen} setOpen={setMenuOpen} />
      <TopBar open={menuOpen} setOpen={setMenuOpen} />
      <InfoCard />

    </div>
  );
}
