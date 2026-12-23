# Vaibhav Vishal — portfolio

A single-screen hero. Everything you'd want to change lives in **`content.js`**.

---

## Changing things

Open **`content.js`** on GitHub (click the file → pencil ✏️ → edit → **Commit changes**).
Vercel rebuilds itself in about a minute.

| What | Where |
| --- | --- |
| The giant name | `name` — it auto-scales to span the full width, so any length works |
| The card text | `greeting`, `intro` |
| The scrolling line | `statement`, and `statementTag` for the little chip above it |
| The top-right buttons | `actions` — the wording on LinkedIn / Email / Download CV |
| Menu items | `menu` — the big links in the side panel *and* the footer's Elsewhere column |
| Links | `email`, `linkedin`, `resume` |

**The CV button** downloads `public/resume.pdf` directly. To update your CV, replace
that file, keeping the same name. The three buttons are visible from the moment the
page loads — a recruiter never has to open the menu to find them, which is the whole
point of them being there.

**Changing the photograph:** replace `public/portrait.jpg` with your own, keeping the
same filename.

The one thing that matters is **how much empty space surrounds you**. The photo is
cropped to fill whatever shape the visitor's window is, so a tight head-and-shoulders
shot ends up enormous on screen and the giant name cuts across the face.

The current file is deliberately wide and loose — 2968 × 1565, with you occupying the
middle. Background was added on all three sides so the crop has somewhere to go. As a
rule of thumb for a replacement: **your chin should sit around 60% of the way down the
image, and the picture should be roughly twice as wide as it is tall.** That leaves the
bottom fifth free for the name.

If a new photo crops badly, change `object-position: center 36%;` in `app/globals.css`
(a smaller % moves the crop up, a larger % moves it down). On most screens it does
nothing at all — the photo is wide enough that its full height is shown — and it only
takes effect on very wide windows.

**Colours** are the lines at the top of `globals.css`, and there are only two groups.

The dark set:

- `--ground` should roughly match your photo's background, so the page doesn't flash a
  different colour before the image loads
- `--ink` is the off-white of the name
- `--dark` is the greeting panel, the frosted panels and the footer
- `--accent` is what fills the buttons on hover — a deeper cut of `--ground`, chosen
  so white labels clear 7:1 contrast on it

And one warm neutral ramp, used by **both pages**, getting progressively deeper so a
visitor reading top to bottom never steps backwards:

| Token | Where |
| --- | --- |
| `--paper` | the page itself, the statement, the case sheet |
| `--panel` | the panel the screen strips sit on |
| `--panel-deep` | the panel under the two lifestyle photographs |
| `--bezel-*` | the device shell drawn around each screenshot |

Nothing on either page invents its own background. If you add a section that needs to
read as a different surface, step along this ramp rather than picking a new colour —
that is the whole reason the two pages look like one site.

Two of these were wrong and are worth knowing about, in case you're tempted back:
`--panel` was a cool blue, and the device bezel was a blue-grey. Both fought the red in
the app's own screens, and the bezel is the one that actually showed, because it is the
frame touching every screenshot.

`--paper` is a very slightly warm off-white rather than pure white, which is kinder
coming straight off a dark photograph. Set it to `#ffffff` if you'd rather have pure
white. The top bar inverts itself when it crosses onto the paper — a white Download CV
button on a white background would be invisible — so if you change `--paper`, check the
bar still reads against it.

---

## How the hero behaves

- **Load:** the greeting panel lifts away → photo settles from a slow 6% zoom → name rises →
  menu pill → the card fades in last
- **Cursor:** the photograph drifts gently against the pointer (parallax), and the
  frosted card trails it with easing, staying inside the viewport. Both are off on
  touch devices — the card pins near the top instead
- The photo sits at 108% scale at rest, and the drift is capped at 2.8% of the window
  height — comfortably inside that overscale, so no matter how far it drifts it can
  never pull a bare edge into view
- **Buttons:** three things at once on hover — the button leans toward the cursor
  (and the label leans further than the button does, which is what makes it feel
  like an object); a coloured panel wipes in from whichever edge the cursor actually
  crossed and leaves by the edge it exits; and the label slides out while a duplicate
  slides in behind it. All of it is off on touch and for reduced-motion
- The lean is **capped at 6px and only applies to the button under the cursor**.
  That matters: these sit in a row 14px apart, and an uncapped magnet with a reach
  past its own edges makes neighbours lean into each other and overlap. If you widen
  the lean, widen `gap` on `.bar-right` to more than twice it
- **Menu:** the **+** rotates into a cross and the panel *grows out of the button's
  own footprint* — closed, it is exactly the round button sitting on top of it. The
  links fold up out of the page on a hinge at their baseline. Esc closes it, so does
  clicking a link, and so does clicking anywhere outside
- All motion is disabled for visitors who have reduced-motion turned on

---

## The statement

The sentence below the hero starts dimmed and lights up character by character as
you scroll past it. Every character is its own element; scroll position decides how
many are lit, which is what makes it fill in reading order across lines rather than
sweeping top to bottom.

- Edit it in `content.js` under `statement`. Two alternates are in the comments there
- Keep it short. It's set very large, and it should be readable in one glance —
  around 25–30 words is the ceiling
- It fills between 86% and 45% of the screen height as it rises
- The section is exactly one screen tall. It can't be shorter — anything less and
  the photograph stays visible behind it at the bottom of the page. So the type is
  sized to fill that screen rather than float in it: about 60% ink on a wide
  monitor, with even margins above and below. If you shorten the sentence a lot,
  raise the font size to match, or it will look marooned
- It used to have a separate phone size, and the two rules didn't meet: 54px at a
  760px window, 39px at 761px, so widening the window made the type smaller. It's one
  continuous ramp now, with a `12vh` ceiling that only bites on a short window
- It reverses if you scroll back up, and it's simply shown in full for visitors with
  reduced motion turned on

---

## The side panel

Any row in `menu` with an empty `href` is skipped, so a link you haven't filled in
never ships as a dead link.

Numbers, if you want to tune them in `globals.css`: the panel animates over 0.75s on
`cubic-bezier(0.76, 0, 0.24, 1)`, waits 0.35s before shrinking on close (so it never
collapses on top of links still on screen), and opens to 430 × 560, overshooting the
corner by 16px so the button nests inside it.

---

## The case study page

Everything on it comes out of the `work` array in `content.js`. One entry, one page,
at `/work/<slug>`.

**The shape of a section.** Each one in `sections` is five fields, and they map to
five different sizes on screen — that's what stops the page reading flat:

| Field | On screen |
| --- | --- |
| `n` | the big ghost numeral (`01`) |
| `title` | the small caps label beside it (`PROBLEM`) |
| `headline` | **the sentence** — the largest type in the section, and the thing a skimmer reads |
| `body` | the paragraphs, one string per paragraph |
| `points` | the numbered list, each `{ n, lead, text }` — `lead` is set bold and runs into `text` |
| `noteLabel` + `note` | the boxed callout that breaks the rhythm |

The headline is the part worth spending time on. Make it a **claim**, not a topic:
"More services arrived. The navigation didn't change." tells a recruiter what happened;
"Problem" tells them nothing they couldn't have guessed from the numeral. Keep it under
about twelve words — it's set large and it's meant to be one breath.

Use **one callout per section, at most**. They work because they're rare; three in a row
and they're just paragraphs with a border. `noteLabel` is the small caps line above it —
"Key insight", "The trade-off" — and it should name what kind of thing the note is.

**The contents rail** down the left builds itself from your sections, marks where you
are, and only appears once the white sheet has risen over the cover photograph. It sits
*underneath* the screen strips on purpose, so a full-width strip slides over it rather
than colliding with it. Below 1300px wide there isn't margin enough to hold it clear of
the text, so it hides itself.

**Headlines and callouts animate in line by line.** The text is measured after the
browser has wrapped it, each rendered line gets its own clipping box, and they rise in
sequence 70ms apart. It re-measures on resize, and it's switched off entirely for
visitors who have reduced motion turned on.

**The After section opens with the fan.** Three screens start stacked behind one another
on a dark stage and spread apart, tilt and settle as you scroll into it, with a blue glow
opening behind them. All of it reads from one custom property, `--p`, which `Fan()` sets
from 0 to 1 as the stage rises — the phones, the tilt, the scale and the glow are the same
number, which is what makes it feel like one motion rather than four that happen to agree.
Click any of the three to enlarge it. Below 720px the spread narrows a lot: at 390px a
phone is most of the window, and the wide spread left you looking at two slivers.

**The walkthrough video** is `flow` in `content.js`, with `flowWebm` and `flowPoster`
beside it. It has its own section between After and In context, and it's the one place
on the page the design moves rather than sits still.

It plays only while it's on screen. A video decoding behind four screens of text costs
battery and buys nothing, and on a phone it's the difference between a page that feels
light and one that warms the handset. It's muted and loops, so it autoplays everywhere,
and it plays inline rather than going fullscreen on iOS. Anyone who has asked for reduced
motion gets the poster frame and a play button instead.

Two files, because they do different jobs: the MP4 is smaller and every browser that
matters decodes it, and the WebM covers the ones shipped without an H.264 licence. The
browser downloads whichever it needs, never both. **Keep it short** if you replace it —
the source was 12 seconds and 7.5MB at 1080p with an audio track nobody can hear; it
ships at 1440 wide, 30fps, silent, at 1.9MB.

**The screens** live in `before` and `after`. Before is a still row; After is a marquee
that drifts on its own and stops when you hover it, which is also when the caption
appears. Click any screen to enlarge it — it grows out of the frame you clicked rather
than fading in from nowhere, and arrow keys and Esc work.

One thing in `content.js` is still marked `TODO` and will print on the page as written:
the footer's **location**. Fill it in or delete the line. (`year` is also a `TODO` but
nothing renders it yet, so it costs you nothing until you use it.)

**On dashes.** There are none in the copy, deliberately. An em dash is the easiest
punctuation mark in English to overuse, and a page with one in every other sentence
reads as written *at* you rather than by someone. Where a dash was doing the work, the
sentence was either split in two or the clause was joined with a comma. The two blocks
that have no number — Before and After — get a short rule in the numeral's place rather
than a dash, because a dash alone reads as punctuation that lost its sentence.

---

## Selected Work

Two square cards to a row, out of the `work` array. Squares rather than a wide banner:
a single 2:1 card across the full page read as a billboard, and the square is the shape
that still works when there are four of them. One project sits in the first column,
lined up under the heading, rather than stretching across both.

The card crops `thumb` to a square and the case page crops `cover` to fill the window,
both with `object-fit`, so whatever you put in either should survive losing its edges.
**Keep `cover` close to square.** It was 1.46:1 at one point, and on a tall narrow window
that showed only 49% of its width — a 2x zoom onto a corner of the phone. At 0.89:1 the
same window shows 81%, and a wide one still shows 55% of the height. There's a scrim across the bottom of the card — the square
crop puts the brightest part of a photo exactly where the white title sits, and a
text-shadow alone can't hold type over that.

Below 760px it drops to one card a row; two columns on a phone would make each square
about 170px, smaller than the thumbnail it replaced.

---

## Previewing it

**The only faithful preview is the site itself.** Push to GitHub, let Vercel build, look
at the URL. That is not me being lazy: this is a React app, and the standalone HTML files
I used to send were hand-written imitations of it. One of them drifted far enough to show
a menu bug that the real code had never had, and an afternoon went into chasing it.

If you want to run it locally and you have Node installed: `npm install`, then
`npm run dev`, then open `http://localhost:3000`.

A static export (`next build` with `output: "export"`) opens from a double-click, but
only the home page behaves — a dynamic route like `/work/[slug]` will render correctly
and then sit still, because React can't hydrate it from a `file://` path. Useful for
checking type and layout, not for checking motion.

---

## Keyboard focus

There was no focus style anywhere, so everything fell back to the browser's
`outline: auto`. On macOS that draws in the **user's system accent colour** — which is
why the round menu button appeared ringed in orange on one machine and would be a
different colour on the next.

It's now one rule using `currentColor`, which is the trick worth stealing: the ring
inherits the element's own text colour, and that colour was already chosen to contrast
with whatever the element sits on. So the dark pills get a light ring, the white CV
button gets a dark one, and there is nothing to keep in sync. It only appears for
keyboard users; clicking never triggers it.

---

## Responsiveness

Measured at 320, 360, 390, 430, 600, 768, 834, 1024, 1280, 1440, 1728 and 2560, on both
pages, at every scroll position: no horizontal overflow, no element escaping the window,
no console errors, and no tap target under 44px on any touch width.

Three rules hold it together, and each replaced something that was broken:

- **One type ramp per role, with no breakpoint in it.** The statement used to have a
  phone rule and a desktop rule that didn't meet: 54px at a 760px window, 39px at 761px,
  so widening the window made the type *smaller*. It is now a single continuous ramp from
  320 to 2560. If you add type, use one `clamp()`, not a rule plus an override.
- **16px is the floor for anything anyone reads.** Case study body copy was 15px all the
  way up to a 1280px window. Captions were 12.5px. Neither is a size you set for a person
  reading on a laptop; both are a size you end up with by scaling down from a desktop
  design and not looking again.
- **Fingertips get 44px, mice don't.** The footer links were 16 to 19px tall. The padding
  that fixes that is inside `@media (pointer: coarse)` and negative-margined back out, so
  the hit area grows and the layout doesn't move. Nothing changes on a desktop.

**One known limit.** `public/work/cover.webp` is 1242px wide. On a 2560px monitor the
case study's cover fills the window and is being scaled up about 2x, which is soft. If
you still have the mockup, re-export it at **2400px wide or more** and drop it in.
Nothing else on the site is upscaled at any width.

---

## Smooth scrolling

The wheel no longer moves the page directly. It moves a target, and each frame the page
eases a tenth of the remaining distance toward it, which turns a trackpad's steps into a
glide and smooths everything driven by scroll position along with it: the fan, the
drifting photographs, the statement filling in.

It's in `app/smoothscroll.js`, about sixty lines, and it's written out rather than pulled
in. The usual answer is Lenis or Locomotive Scroll, and both are good — but this site has
to build on Vercel straight from a GitHub commit with no chance to try a dependency
first, and nothing here is worth a package you can't test.

**The page still scrolls natively.** It only ever calls `scrollTo`, so sticky elements,
the scrollbar, find-in-page, anchor links and the browser's own scroll restoration behave
exactly as they did. Three rules make that true, and each one is there because leaving it
out broke something real:

- **A wheel over something with its own scrollbar is that thing's**, not the page's —
  unless it has already hit the end in that direction. Without this the enlarged screen
  viewer couldn't be scrolled at all.
- **Whoever moved the page last wins.** If the page is somewhere we didn't put it, we
  adopt that and stop. Without this, clicking a contents link while the page was still
  gliding from your last wheel yanked you straight back.
- **A picture finishing loading doesn't count.** It makes the document taller, which moves
  the scroll position with nobody touching anything. Without the exception, every glide
  was cut short when an image landed during it.

It's off entirely on touch devices, which already have momentum scrolling people know the
feel of, and off for anyone who has asked for reduced motion. `EASE` at the top of the
file is the one number to tune: lower is slower and looser, higher is tighter, and 1 is
no smoothing at all.

---

## The greeting

On first load a black panel says hello in a few languages and then lifts away, with its
bottom edge bowed and flattening as it goes.

- The words are `greetings` in `content.js`. Add or remove freely — it always stops on
  the last one, whatever the length. The first shows for a second, the rest 150ms apart
- The whole thing is over in 3 seconds and it should stay that way. It is the site
  clearing its throat, not an act
- **It runs once per visit, not once per page.** Someone who clicks from the work grid
  into a case study has already been greeted, and making them watch it again before the
  thing they asked for would be a tax. That's a `sessionStorage` flag; closing the tab
  resets it
- It is skipped entirely for visitors with reduced motion turned on

The curved edge is one SVG path whose bottom control point starts 300px below the screen
and animates to the baseline. `app/preloader.js` has the numbers, all of them from the
reference, and they're commented there as a timeline.

---

## The footer

It doesn't scroll into view — it is already sitting underneath, and the page slides off
it. Three nested elements do that and **no JavaScript at all**: a slot that takes the
footer's height in normal flow and carries a `clip-path`, a shim inside it pulled up by
one viewport, and the footer itself `position: sticky`. See `app/footer.js`.

- `--footh` on `.foot-slot` is the one number to tune. **Keep it at or under `100svh`** —
  the sticky offset is `100vh - var(--footh)`, so a footer taller than the window
  resolves to a negative top and its head slides away before you reach the bottom
- The text is `footer` in `content.js`: `lead`, `invite`, `status`, `location`,
  `colophon`. `location` is a `TODO` — fill it in or delete the line
- The **Elsewhere** column is the same `menu` array as the side panel, so a link added
  in one place appears in both
- "Let's Talk" has two arrows and never shows both: one parked at the far right of the
  line, one folded to zero width in front of the words. On hover the first fades out as
  the second opens, which is what nudges the words right. One arrow animated across the
  gap would have to know how wide the words are, and the words are editable

The same footer is on both pages, so the site ends the same way wherever you are.

---

## Typeface

**Geist** (Vercel, open source) loaded from Google Fonts in `app/layout.js`. To swap it,
change the `<link>` there and the `font-family` in `globals.css`.

---

## Files

```
app/
  layout.js            fonts + page title/description
  page.js              renders the hero
  hero.js              the hero: fit-to-width name, cursor card, menu pill,
                       the statement, and the Selected Work grid
  preloader.js         the greeting panel and its curved exit
  footer.js            Let's Talk + the sticky-reveal footer (both pages)
  work/[slug]/
    page.js            picks the project out of content.js by its slug
    case.js            the case study: contents rail, line-by-line headlines,
                       the screen marquee, the enlarge-on-click viewer
  smoothscroll.js      the eased wheel scrolling, used by both pages
  globals.css          all the styling — colours at the very top
content.js             ← your text, links, images and the case study
public/                portrait.jpg + resume.pdf
public/work/           cover.webp, thumb.webp, before-1..3, after-1..7,
                       scene-1..2, flow.mp4 + flow.webm + flow-poster.webp
```

---

## Deploying

Upload the files to your GitHub repo (**Add file → Upload files** → drag → Commit).
Vercel picks up the commit and redeploys automatically.

To preview locally first: install [Node.js](https://nodejs.org), then in the project
folder run `npm install` and `npm run dev`, and open http://localhost:3000.
