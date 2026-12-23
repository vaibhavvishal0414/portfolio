"use client";

import { useEffect, useRef, useState } from "react";
import { content } from "../../../content";
import Preloader, { alreadyGreeted } from "../../preloader";
import SiteFooter from "../../footer";
import useSmoothScroll from "../../smoothscroll";

/* Each block rises as it comes into view. One observer, no library. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".rv"));
    if (!els.length) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }

    let fired = false;
    const io = new IntersectionObserver(
      (entries) => {
        fired = true;
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );

    els.forEach((e) => io.observe(e));

    // If the observer never reports at all, show everything rather than
    // leave the page blank. It reports on the first frame when it works,
    // so this must not fire on a healthy page — otherwise every block
    // would light up 2.5s after load whether you'd scrolled to it or not.
    const failsafe = setTimeout(() => {
      if (!fired) els.forEach((e) => e.classList.add("is-in"));
    }, 2500);

    return () => {
      io.disconnect();
      clearTimeout(failsafe);
    };
  }, []);
}


/* ── The screen strip ────────────────────────────────────────────
   A marquee, not a scroller. The frames drift on their own, and
   hovering anywhere stops the whole row — so you can stop it where
   you want rather than chase a moving target.

   Nothing is captioned at rest. Hover a frame and its note rises
   underneath while the screen itself pans, which is the only way to
   see a 3141px page inside a 460px frame without cropping it.

   The row holds two copies of the set and travels exactly half its
   own width, so the loop has no seam.                               */
function Strip({ shots, still, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;

    const measure = () => {
      // how far each capture has to walk to show its full height
      track.querySelectorAll(".frame").forEach((f) => {
        const win = f.querySelector(".frame-screen");
        const img = f.querySelector("img");
        if (!win || !img) return;
        const over = img.offsetHeight - win.offsetHeight;
        if (over > 6) {
          f.style.setProperty("--pan", `-${Math.round(over)}px`);
          f.style.setProperty("--dur", `${Math.min(7, over / 150).toFixed(1)}s`);
        } else {
          f.style.removeProperty("--pan");
          f.style.removeProperty("--dur");
        }
      });

      // a constant speed, whatever the row's length
      if (still) return;
      const half = track.scrollWidth / 2;
      if (half > 0) {
        track.style.setProperty("--travel", `${Math.round(half)}px`);
        track.style.setProperty("--roll", `${Math.round(half / 34)}s`);
      }
    };

    measure();
    track.querySelectorAll("img").forEach((i) => {
      if (!i.complete) i.addEventListener("load", measure, { once: true });
    });
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [shots, still]);

  // The moving row runs two copies so the loop has no seam. A still
  // row is just the screens, once.
  const run = still ? shots : [...shots, ...shots];

  return (
    <div className={`strip${still ? " strip--still" : ""}`}>
      <div className="strip-track" ref={ref}>
        {run.map((s, i) => {
          const idx = i % shots.length;
          const dup = i >= shots.length;
          return (
            <figure className="frame" key={i} aria-hidden={dup ? "true" : undefined}>
              <button
                className="frame-win"
                type="button"
                onClick={(e) => onPick(idx, e.currentTarget)}
                aria-label={`Open screen ${idx + 1}`}
                tabIndex={dup ? -1 : 0}
              >
                <span className="frame-screen">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.caption} draggable="false" />
                </span>
              </button>
              <figcaption>{s.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}


/* ── The fan ─────────────────────────────────────────────────────
   Three screens stacked behind one another that spread apart, tilt
   and settle as you scroll into the section — the reference's hero
   move, used here to open the redesign rather than the page.

   One scroll progress drives everything: the two outer phones slide
   out and rotate, the middle one rises and grows, and a glow opens
   behind them. Driving all four from the same number is what makes
   it feel like one motion instead of four that happen to agree.   */
function Fan({ shots, onPick }) {
  const ref = useRef(null);

  // centre is the screen that carries the story; the other two flank it
  const order = [1, 0, 3].filter((i) => i < shots.length);
  const set = order.length === 3 ? order : shots.slice(0, 3).map((_, i) => i);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.style.setProperty("--p", "1");
      return;
    }

    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the stage's top is at the bottom of the window, 1 once
      // it has risen nine tenths of a screen — so the spread happens
      // while you are arriving, and is finished by the time you are
      // looking straight at it
      const p = (vh - r.top) / (vh * 0.9);
      stage.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [shots]);

  if (shots.length < 3) return null;

  return (
    <div className="fan" ref={ref}>
      <div className="fan-glow" aria-hidden="true" />
      <div className="fan-stage">
        {set.map((idx, k) => (
          <button
            className={`fan-phone fan-phone--${["l", "c", "r"][k]}`}
            type="button"
            key={shots[idx].src}
            onClick={(e) => onPick(idx, e.currentTarget)}
            aria-label={`Open screen: ${shots[idx].caption}`}
            tabIndex={k === 1 ? 0 : -1}
          >
            <span className="device">
              <span className="device-screen">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shots[idx].src} alt={shots[idx].caption} draggable="false" />
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Picking a screen ────────────────────────────────────────────
   The enlarged view grows out of the frame that was clicked rather
   than fading in from nowhere: measure where the frame is, measure
   where the big one lands, then release the difference. Tall screens
   scroll inside it, so nothing is cropped to fit.                  */
function Lightbox({ shots, index, from, onClose, onStep }) {
  const figRef = useRef(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, onStep]);

  // the grow-from-the-frame move
  useEffect(() => {
    const fig = figRef.current;
    if (!open || !fig || !from) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dest = fig.getBoundingClientRect();
    if (!dest.width) return;
    const scale = from.width / dest.width;
    fig.style.transition = "none";
    fig.style.transformOrigin = "top left";
    fig.style.transform =
      `translate(${from.left - dest.left}px, ${from.top - dest.top}px) scale(${scale})`;

    const id = requestAnimationFrame(() => {
      fig.style.transition = "transform 0.62s cubic-bezier(0.22, 0.9, 0.24, 1)";
      fig.style.transform = "none";
    });
    return () => cancelAnimationFrame(id);
  }, [open, from, index]);

  if (!open) return null;
  const shot = shots[index];

  return (
    <div className="lb is-open" role="dialog" aria-modal="true">
      <div className="lb-scrim" onClick={onClose} />

      <button className="lb-x" type="button" onClick={onClose} aria-label="Close">
        <span />
        <span />
      </button>

      {shots.length > 1 ? (
        <>
          <button className="lb-nav lb-nav--prev" type="button"
            onClick={() => onStep(-1)} aria-label="Previous screen">‹</button>
          <button className="lb-nav lb-nav--next" type="button"
            onClick={() => onStep(1)} aria-label="Next screen">›</button>
        </>
      ) : null}

      <div className="lb-stage" onClick={onClose}>
        <figure className="lb-fig" ref={figRef} onClick={(e) => e.stopPropagation()}>
          <span className="device">
            <span className="device-screen">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shot.src} alt={shot.caption} />
            </span>
          </span>
        </figure>
      </div>

      <div className="lb-foot">
        <span className="lb-count">
          {String(index + 1).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}
        </span>
        <p className="lb-cap">{shot.caption}</p>
      </div>
    </div>
  );
}


/* ── Lines rise as they arrive ───────────────────────────────────
   Not a block fade — the text is broken into its real rendered
   lines and each one comes up out of its own clipping box, which
   is what makes a headline feel typeset rather than animated.
   Lines are measured after layout, so a rewrap re-splits.        */
function useSplitLines() {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll("[data-split]"));
    if (!targets.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.classList.add("is-lit"));
      return;
    }

    const split = (el) => {
      const raw = el.dataset.raw || el.textContent;
      el.dataset.raw = raw;
      el.textContent = "";

      // one span per word, so we can read where the browser broke them
      const words = raw.split(" ").map((w) => {
        const s = document.createElement("span");
        s.className = "w";
        s.textContent = w;
        el.append(s, document.createTextNode(" "));
        return s;
      });

      const lines = [];
      let top = null;
      words.forEach((w) => {
        const t = Math.round(w.offsetTop);
        if (top === null || t !== top) {
          lines.push([]);
          top = t;
        }
        lines[lines.length - 1].push(w.textContent);
      });

      el.textContent = "";
      lines.forEach((words2, i) => {
        const line = document.createElement("span");
        line.className = "ln";
        const inner = document.createElement("span");
        inner.textContent = words2.join(" ");
        inner.style.transitionDelay = `${i * 70}ms`;
        line.appendChild(inner);
        el.appendChild(line);
      });
    };

    targets.forEach(split);

    let fired = false;
    const io = new IntersectionObserver(
      (entries) => {
        fired = true;
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-lit");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.2 }
    );
    targets.forEach((t) => io.observe(t));

    let t = null;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        targets.forEach((el) => {
          const lit = el.classList.contains("is-lit");
          split(el);
          if (lit) el.classList.add("is-lit");
        });
      }, 220);
    };
    window.addEventListener("resize", onResize);

    // Only if the observer is dead. A working one reports on the first
    // frame, so this never runs on a healthy page — and it mustn't, or
    // every headline would have already played before you reached it.
    const failsafe = setTimeout(() => {
      if (!fired) targets.forEach((t2) => t2.classList.add("is-lit"));
    }, 3000);

    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
      clearTimeout(failsafe);
    };
  }, []);
}

/* ── The lifestyle shots ─────────────────────────────────────────
   Two photographs of the thing being held. They drift against each
   other as the section crosses the window — one rises, one sinks —
   which is the whole effect: you notice the page has depth without
   ever being able to point at what moved.

   What moves is the whole frame, not the image inside it. Sliding
   an oversized photo behind a fixed window is the usual way to do
   this, but it costs you a crop, and these shots are compositions —
   a hand, a couch, a phone held at an angle. So they stay whole and
   the section's padding absorbs the travel instead.                */
function Scenes({ items, label, headline }) {
  const ref = useRef(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const imgs = Array.from(host.querySelectorAll(".scene-frame"));
    if (!imgs.length) return;

    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = host.getBoundingClientRect();
      const vh = window.innerHeight;

      // 0 the moment the section's top edge reaches the bottom of the
      // window, 1 the moment its bottom edge leaves the top — so the
      // travel is spread over the whole pass instead of saturating
      // halfway through it.
      const p = 1 - (r.top + r.height) / (vh + r.height);
      const t = Math.max(-1, Math.min(1, (p - 0.5) * 2));

      imgs.forEach((img) => {
        // scaled to the frame, so the drift is proportionate on a
        // phone and on a 27" monitor rather than a fixed 40px that
        // reads as huge on one and invisible on the other
        const reach = img.offsetHeight * 0.06 * parseFloat(img.dataset.dir || "1");
        img.style.transform = `translate3d(0, ${(t * reach).toFixed(1)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  if (!items?.length) return null;

  return (
    <section className="case-block" id="s-scenes">
      <header className="case-head">
        <div className="case-kicker">
          <span className="case-rule" aria-hidden="true" />
          <span className="case-label">{label || "In context"}</span>
        </div>
        {headline ? (
          <h2 className="case-headline" data-split>
            {headline}
          </h2>
        ) : null}
      </header>

      <div className="scenes" ref={ref}>
        {items.map((s, i) => (
          <figure className={`scene scene--${i % 2 ? "b" : "a"}`} key={s.src}>
            <div className="scene-frame" data-dir={i % 2 ? -1 : 0.68}>
              {/* one rises, the other sinks, and by different amounts —
                  equal-and-opposite reads as a machine */}
              <img
                className="scene-img"
                src={s.src}
                alt={s.caption || ""}
                loading="lazy"
              />
            </div>
            {s.caption ? (
              <figcaption className="scene-cap rv">{s.caption}</figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ── The flow ────────────────────────────────────────────────────
   A silent recording of the journey running end to end, and the one
   place on the page the design moves rather than sits still.

   It plays only while it is on screen. A video decoding behind four
   screens of text costs battery and buys nothing, and on a phone it
   is the difference between a page that feels light and one that
   makes the handset warm.                                          */
function Flow({ src, webm, poster, label, headline, caption }) {
  const ref = useRef(null);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;

    // Someone who has asked for less motion should not be handed a
    // looping video. Give them the poster and a play button instead.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setManual(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      v.play().catch(() => {});
      return;
    }

    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  if (!src) return null;

  return (
    <section className="case-block" id="s-flow">
      <header className="case-head">
        <div className="case-kicker">
          <span className="case-rule" aria-hidden="true" />
          <span className="case-label">{label || "The flow"}</span>
        </div>
        {headline ? (
          <h2 className="case-headline" data-split>
            {headline}
          </h2>
        ) : null}
      </header>

      <figure className="flow">
        <div className="flow-frame">
          {/* MP4 first: every browser that matters decodes H.264, and it
              is the smaller of the two here. The WebM is for the ones
              that ship without the H.264 licence — some Linux Firefox
              builds, and the headless Chromium this was tested in. */}
          <video
            ref={ref}
            className="flow-video"
            poster={poster}
            muted
            loop
            playsInline
            preload="metadata"
            controls={manual}
            aria-label={caption || headline || "The redesigned flow"}
          >
            <source src={src} type="video/mp4" />
            {webm ? <source src={webm} type="video/webm" /> : null}
          </video>
        </div>
        {caption ? <figcaption className="flow-cap rv">{caption}</figcaption> : null}
      </figure>
    </section>
  );
}

/* ── The contents rail ───────────────────────────────────────────
   Sticky down the left, and it marks where you are. Long pages
   without one make a reader feel lost about a third of the way in. */
function Contents({ items }) {
  const [active, setActive] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const marks = items.map((it) => document.getElementById(it.id));
      const line = window.innerHeight * 0.34;
      let i = 0;
      marks.forEach((el, k) => {
        if (el && el.getBoundingClientRect().top <= line) i = k;
      });
      setActive(i);

      // it's fixed to the window, so it would otherwise sit on top of
      // the dark cover photograph in grey text you can't read
      const sheet = document.querySelector(".case-sheet");
      setOn(!!sheet && sheet.getBoundingClientRect().top < window.innerHeight * 0.4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <nav className={on ? "toc is-on" : "toc"} aria-label="Sections">
      <ul>
        {items.map((it, i) => (
          <li key={it.id} className={i === active ? "is-here" : undefined}>
            <a href={`#${it.id}`}>
              <i />
              <span className="toc-n">{it.n}</span>
              <span className="toc-t">{it.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function CaseStudy({ slug }) {
  const project = (content.work || []).find((p) => p.slug === slug);
  useSmoothScroll();
  useReveal();
  useSplitLines();

  // Same greeting panel as the landing page, and the same rule: only
  // if they haven't been greeted this session. Arriving here straight
  // from a shared link gets the intro; clicking through from the work
  // grid does not.
  const [intro, setIntro] = useState(null);
  useEffect(() => setIntro(!alreadyGreeted()), []);

  const barRef = useRef(null);
  const [pick, setPick] = useState(null); // { shots, index, from }

  const openAt = (shots) => (index, el) => {
    const r = el.getBoundingClientRect();
    setPick({
      shots,
      index,
      from: { left: r.left, top: r.top, width: r.width, height: r.height },
    });
  };

  const step = (d) => {
    setPick((p) => {
      if (!p) return p;
      const n = (p.index + d + p.shots.length) % p.shots.length;
      // stepping shouldn't replay the grow-from-frame move
      return { ...p, index: n, from: null };
    });
  };

  // the bar starts over the dark cover and ends over the light sheet
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const onScroll = () => {
      el.classList.toggle(
        "bar--light",
        window.innerHeight - window.scrollY < el.offsetHeight * 0.55
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!project) return null;

  return (
    <div className="case">
      {intro ? <Preloader onDone={() => setIntro(false)} /> : null}

      <header className="bar bar--case" ref={barRef}>
        <a className="btn bar-link bar-back" href="/">
          <span className="btn-fill" aria-hidden="true" />
          <span className="btn-shift">
            <span className="btn-swap">
              <span className="btn-face">
                <span className="bar-label">← Back</span>
              </span>
              <span className="btn-face btn-face--in" aria-hidden="true">
                <span className="bar-label">← Back</span>
              </span>
            </span>
          </span>
        </a>
        <a className="btn bar-link bar-cv" href={content.resume} download>
          <span className="btn-fill" aria-hidden="true" />
          <span className="btn-shift">
            <span className="btn-swap">
              <span className="btn-face">
                <span className="bar-label">Download CV</span>
              </span>
              <span className="btn-face btn-face--in" aria-hidden="true">
                <span className="bar-label">Download CV</span>
              </span>
            </span>
          </span>
        </a>
      </header>

      {/* The cover pins here and the sheet below rides up over it. */}
      <div className="case-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.title} />
        <div className="case-cover-veil" aria-hidden="true" />
        <div className="case-cover-title">
          <span className="case-eyebrow">{project.category}</span>
          <h1>{project.title}</h1>
        </div>
      </div>

      <article className="case-sheet">
        <Contents
          items={[
            { id: "s-before", n: "", title: "Before" },
            ...project.sections.map((s) => ({
              id: `s-${s.n}`,
              n: s.n,
              title: s.title,
            })),
            { id: "s-after", n: "", title: "After" },
            ...(project.flow
              ? [{ id: "s-flow", n: "", title: project.flowLabel || "The flow" }]
              : []),
            ...(project.scenes?.length
              ? [{ id: "s-scenes", n: "", title: project.scenesLabel || "In context" }]
              : []),
          ]}
        />

        <div className="case-inner">
          <div className="case-top rv">
            <p className="case-overview">{project.overview}</p>
            <dl className="case-meta">
              {project.meta.map((m) => (
                <div className="case-meta-row" key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {project.before?.length ? (
            <section className="case-block" id="s-before">
              <header className="case-head">
                <div className="case-kicker">
                  <span className="case-rule" aria-hidden="true" />
                  <span className="case-label">Before</span>
                </div>
                <h2 className="case-headline" data-split>
                  What the service experience looked like.
                </h2>
              </header>
              <Strip shots={project.before} still onPick={openAt(project.before)} />
            </section>
          ) : null}

          {project.sections.map((s) => (
            <section className="case-block" id={`s-${s.n}`} key={s.n}>
              <header className="case-head">
                <div className="case-kicker">
                  <span className="case-num">{s.n}</span>
                  <span className="case-label">{s.title}</span>
                </div>
                <h2 className="case-headline" data-split>
                  {s.headline}
                </h2>
              </header>

              {(s.body || []).map((para, i) => (
                <p className="case-body rv" key={i}>
                  {para}
                </p>
              ))}

              {s.points?.length ? (
                <ol className="case-points rv">
                  {s.points.map((pt) => (
                    <li key={pt.n}>
                      <span className="case-pt-n">{pt.n}</span>
                      <span className="case-pt-body">
                        <b>{pt.lead}</b> {pt.text}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : null}

              {s.note ? (
                <aside className="callout">
                  <span className="callout-label">{s.noteLabel}</span>
                  <p className="callout-text" data-split>
                    {s.note}
                  </p>
                </aside>
              ) : null}
            </section>
          ))}

          {project.after?.length ? (
            <section className="case-block" id="s-after">
              <header className="case-head">
                <div className="case-kicker">
                  <span className="case-rule" aria-hidden="true" />
                  <span className="case-label">After</span>
                </div>
                <h2 className="case-headline" data-split>
                  Discovery, booking and Emergency, rebuilt.
                </h2>
              </header>
              <Fan shots={project.after} onPick={openAt(project.after)} />
              <Strip shots={project.after} onPick={openAt(project.after)} />
            </section>
          ) : null}

          <Flow
            src={project.flow}
            webm={project.flowWebm}
            poster={project.flowPoster}
            label={project.flowLabel}
            headline={project.flowHeadline}
            caption={project.flowCaption}
          />

          <Scenes
            items={project.scenes}
            label={project.scenesLabel}
            headline={project.scenesHeadline}
          />

          <div className="case-end rv">
            <a className="case-back" href="/">
              ← Back to work
            </a>
          </div>
        </div>
      </article>

      {/* the same footer as the landing page — the site should end the
          same way wherever you happen to be when you reach the end */}
      <SiteFooter />

      <Lightbox
        shots={pick?.shots || []}
        index={pick ? pick.index : null}
        from={pick?.from}
        onClose={() => setPick(null)}
        onStep={step}
      />
    </div>
  );
}
