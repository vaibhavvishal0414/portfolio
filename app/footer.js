"use client";

import { content } from "../content";

/* ── The footer ──────────────────────────────────────────────────
   It doesn't scroll up into view — it is already there, underneath,
   and the page slides off it. Three nested elements do that, and no
   JavaScript at all:

     .foot-slot   takes the footer's height in normal flow, so the
                  document is tall enough to scroll, and carries a
                  clip-path. The clip is the whole trick: it both
                  establishes a containing block and stops anything
                  inside painting outside this box.
     .foot-shim   a viewport taller than the slot, pulled up by 100vh,
                  which gives the sticky element its range.
     .foot        sticky, pinned so its bottom sits on the window's.

   The reference builds this with `position: fixed` inside the clip
   instead. Sticky gets the same picture without a fixed element, and
   this page already has two of those — the top bar and the contents
   rail — so one less thing competing for the same corner.          */
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none">
      <path
        d="M4 12h15M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SiteFooter() {
  const f = content.footer || {};
  const mail = `mailto:${content.email}`;
  const year = new Date().getFullYear();

  return (
    <div className="foot-slot">
      <div className="foot-shim">
        <footer className="foot">
          <div className="foot-inner">
            {/* Two arrows, never both. At rest one sits at the far
                right of the line; on hover it fades as the other opens
                out of zero width in front of the words, which is what
                nudges them right. One arrow animated across the gap
                would have to know how wide the words are. */}
            <a className="foot-lead" href={mail}>
              <span className="foot-arrow foot-arrow--in" aria-hidden="true">
                <Arrow />
              </span>
              <span className="foot-lead-t">{f.lead || "Let's Talk"}</span>
              <span className="foot-arrow foot-arrow--out" aria-hidden="true">
                <Arrow />
              </span>
            </a>

            <div className="foot-cols">
              <div className="foot-col foot-col--say">
                {f.status ? (
                  <p className="foot-status">
                    <i aria-hidden="true" />
                    {f.status}
                  </p>
                ) : null}
                {f.invite ? <p className="foot-invite">{f.invite}</p> : null}
                <a className="foot-mail" href={mail}>
                  {content.email}
                </a>
              </div>

              <nav className="foot-col foot-col--nav" aria-label="Elsewhere">
                <span className="foot-cap">Elsewhere</span>
                <ul>
                  {(content.menu || [])
                    .filter((m) => m.href)
                    .map((m) => (
                      <li key={m.label}>
                        <a
                          href={m.href}
                          {...(m.href.startsWith("http")
                            ? { target: "_blank", rel: "noreferrer" }
                            : {})}
                        >
                          {m.label}
                        </a>
                      </li>
                    ))}
                </ul>
              </nav>
            </div>

            <div className="foot-rule" aria-hidden="true" />

            <div className="foot-base">
              <span>
                © {year} {content.name}
              </span>
              {f.location ? <span>{f.location}</span> : null}
              {f.colophon ? <span>{f.colophon}</span> : null}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
