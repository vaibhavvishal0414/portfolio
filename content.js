// ─────────────────────────────────────────────────────────────
//  EDIT EVERYTHING HERE. This is the only file you need to touch.
//  Change the text between the quotes, save, done.
// ─────────────────────────────────────────────────────────────

export const content = {
  // The giant name across the bottom of the hero.
  // It auto-scales to span the full width, so any length works.
  name: "Vaibhav Vishal",
  role: "Product Designer",

  // ── The intro ───────────────────────────────────────────────
  // The black panel on first load greets you in each of these in
  // turn — the first for a second, the rest 150ms apart — and then
  // leaves. Add or remove freely; it always stops on the last one.
  // Order matters more than length: this is the site clearing its
  // throat, so it shouldn't outstay about two seconds.
  greetings: [
    "Hello",
    "नमस्ते",
    "Bonjour",
    "Ciao",
    "Olà",
    "やあ",
    "Hallå",
    "Guten tag",
    "Hallo",
  ],

  // The frosted card that follows your cursor
  greeting: "Hey, I'm Vaibhav",
  intro:
    "A Product Designer with 4+ years of experience across enterprise platforms, CRM and POS systems, and accessibility-first apps built for people who use them all day.",

  // Links
  email: "vaibhav.vishal2024@gmail.com",
  linkedin: "https://www.linkedin.com/in/vaibhavvishal4798/",
  resume: "/resume.pdf",

  // ── The line below the hero ──────────────────────────────────
  // It starts dimmed and lights up word by word as you scroll past it.
  // Keep it to one or two sentences: it's set very large, and the whole
  // point is that a recruiter reads it without meaning to.
  //
  // A line works when nobody else could have written it. Name who you
  // serve, or tell one true thing that happened. Avoid "passionate",
  // "crafting", "seamless" — they describe every designer, so they
  // describe none.
  //
  // Two alternates if you'd rather:
  //  "I once watched staff open a customer's profile just to raise an
  //   invoice. I moved it to one button. Four years of enterprise design,
  //   mostly spent on things that size."
  //  "Four years on POS, CRM and enterprise platforms — the software
  //   nobody posts about, that somebody depends on for eight hours a day."
  statementTag: "What I do",
  statement:
    "I design for people who didn't choose the software. POS operators, CRM teams, anyone who opens the same screen four hundred times a day.",

  // The buttons in the top-right corner. These are the first thing a
  // recruiter sees, so they're on screen from the start — no menu to open.
  actions: {
    cv: "Download CV",
    linkedin: "LinkedIn",
    email: "Email",
  },

  // Full-bleed hero photograph — replace /public/portrait.jpg to change it
  portrait: "/portrait.jpg",

  // Menu items in the top pill
  // The big links inside the side panel. Any row with an empty href is
  // skipped entirely, so nothing ever ships as a dead link.
  //
  // ═══════════════════════════════════════════════════════════
  //  THE WORK
  //  Everything marked TODO is a slot waiting for your real
  //  answer. Nothing here is invented — placeholders say so.
  // ═══════════════════════════════════════════════════════════
  work: [
    {
      slug: "service-booking",
      title: "Service discovery & booking",
      category: "Emoha · Product Design · Mobile",
      year: "TODO: which year did this ship?",
      // The full-screen photograph at the top of the case page.
      cover: "/work/cover.webp",
      // And the square for the work card. Optional — the card falls back
      // to `cover` if it isn't here, but a landscape cover squared off by
      // the browser rarely lands where you'd have cropped it yourself.
      thumb: "/work/thumb.webp",

      overview:
        "Emoha's home-care catalogue was growing, and the app's service experience had been built for a much smaller one. I reworked discovery and booking so a senior or their family could find a service, understand what they were asking for, and complete the request with less friction. I also moved Emergency out of the home screen into permanent navigation.",

      meta: [
        { label: "Company", value: "Emoha" },
        { label: "Role", value: "Product Designer" },
        { label: "Team", value: "With the Product Manager and engineering" },
        { label: "Type", value: "Redesign" },
      ],

      sections: [
        {
          n: "01",
          title: "Problem",
          headline: "More services arrived. The navigation didn't change.",
          body: [
            "More services were being added, but the experience wasn't scaling with them. Finding the right service took several screens. Actions weren't always available where users needed them. And a growing catalogue added visual and cognitive clutter to a page that had been designed for a short list.",
            "Emergency / SOS made the problem concrete. It sat as a large action on the home screen, so a user anywhere else in the app had to navigate back before they could reach it. For an emergency feature, that is extra navigation at exactly the wrong moment.",
          ],
          noteLabel: "The design challenge",
          note: "How might we make service discovery and booking simpler, while keeping critical actions reachable from anywhere in the app?",
        },
        {
          n: "02",
          title: "Research",
          headline: "The friction lived between the screens, not on them.",
          body: [
            "I worked with the Product Manager to understand the business objectives, the existing service structure and the booking journey, then spoke with senior users about how they went looking for a service and what made the current experience hard to use.",
            "Rather than reviewing screens in isolation, I mapped the whole journey, from discovering a service through to confirming a booking, because the friction turned out to live between screens rather than on any one of them.",
          ],
          points: [
            {
              n: "01",
              lead: "Users needed clearer service discovery.",
              text: "The growing catalogue made it hard to tell where a particular need belonged.",
            },
            {
              n: "02",
              lead: "Booking took too much cognitive effort.",
              text: "Several separate decisions stood between a user and a submitted request.",
            },
            {
              n: "03",
              lead: "Critical actions shouldn't depend on location.",
              text: "Emergency was one instance of a wider navigation principle, and it was the one with consequences.",
            },
          ],
          noteLabel: "Key insight",
          note: "Users don't navigate to a category. They arrive with a need.",
        },
        {
          n: "03",
          title: "Iteration",
          headline: "More information didn't make the decision easier.",
          body: [
            "My first direction made the service experience more comprehensive. More options, more information, all inside the existing structure. It made the interface more crowded without making any decision easier. And Emergency was still tied to the home screen.",
            "So I stopped treating it as a visual redesign and looked at the navigation model instead.",
            "That reframed a UI problem as a structural one. Emergency moved into the persistent bottom navigation: browsing services, reviewing a booking, checking the calendar, sitting on a profile. It stays one tap away.",
          ],
          noteLabel: "The turning point",
          note: "What does a user need access to regardless of where they are?",
        },
        {
          n: "04",
          title: "Decisions",
          headline: "Group by need, and cut Emergency loose from the home screen.",
          points: [
            {
              n: "01",
              lead: "Group by need, not by name.",
              text: "Six of them: Home Health Care, Health Support, Medical Equipment & Devices, Lab & Diagnostics, Teleconsultation and Other Services. Users recognise their need before being asked to choose a specific service.",
            },
            {
              n: "02",
              lead: "Build the page around deciding, not listing.",
              text: "Discover → understand → request. Service cards carry the action rather than pointing at it, which cut the amount a user has to process before starting.",
            },
            {
              n: "03",
              lead: "Make Emergency independent of location.",
              text: "Before: home → Emergency. After: any screen → Emergency. Deliberately unclever. The fix was removing a dependency, not designing a better button.",
            },
            {
              n: "04",
              lead: "Hold the hierarchy as content grows.",
              text: "Consistent card structure, clearer grouping and stronger spacing to keep primary actions, discovery and promotional content distinguishable as more of each gets added.",
            },
          ],
          noteLabel: "The trade-off",
          note: "A permanent slot in a four-item navigation, spent on an action most users will press rarely or never. For eldercare that's the right trade, because the value of Emergency isn't in how often it's used.",
        },
        {
          n: "05",
          title: "Outcome",
          headline: "What changed structurally, and the number I'd want next.",
          body: [
            "I don't have post-launch analytics for this, so what follows is what the design changed structurally rather than what it moved in a dashboard. Everything here can be checked by opening the app.",
          ],
          points: [
            {
              n: "01",
              lead: "Emergency: one tap from any screen.",
              text: "Previously a home-screen-dependent journey; the dependency is gone.",
            },
            {
              n: "02",
              lead: "Discovery: six categories.",
              text: "In place of one undifferentiated list that grew every time a service was added.",
            },
            {
              n: "03",
              lead: "Booking: five defined stages.",
              text: "Service → slot → address → review → request, in a sequence a user can hold in their head.",
            },
          ],
          noteLabel: "What I'd measure next",
          note: "Time from opening the app to submitting a first request, before and after. That's the number I couldn't get, and the one that would settle it.",
        },
      ],

      // ── The flow ──────────────────────────────────────────────
      // A recording of the redesigned journey running end to end. It
      // plays on its own, silently, and loops. Replace the file in
      // /public/work to change it; keep it short. This is the one
      // place a visitor sees the design move rather than sit still,
      // and a minute of screen recording is a minute nobody watches.
      flow: "/work/flow.mp4",
      flowWebm: "/work/flow.webm",
      flowPoster: "/work/flow-poster.webp",
      flowLabel: "The flow",
      flowHeadline: "Discover, choose, book. End to end.",
      flowCaption:
        "The whole journey at speed: six categories, a service chosen and understood, date and time and address on one screen, and a request placed.",

      // ── In context ────────────────────────────────────────────
      // The two lifestyle shots. They sit between the argument and the
      // screens, and they drift against each other as you scroll —
      // enough to feel alive, not enough to be a ride.
      //
      // Two is the right number. The point of these is a pause, and a
      // gallery of six stops being a pause.
      scenes: [
        {
          src: "/work/scene-1.webp",
          caption:
            "The redesigned home screen, with six categories to recognise a need by and Emergency permanently in the bar.",
        },
        {
          src: "/work/scene-2.webp",
          caption:
            "Date, time, instructions and address, resolved on a single screen.",
        },
      ],
      scenesLabel: "In context",
      scenesHeadline: "Held in a hand, which is where it gets used.",

      before: [
        {
          src: "/work/before-1.webp",
          caption:
            "Services sat last in the tab order, behind Community and Plans. Categories were a vertical list you scrolled, and a floating One tap request pill covered the row beneath it.",
        },
        {
          src: "/work/before-2.webp",
          caption:
            "Further down, the same floating pill landed on top of the banner's own button. Most booked services carried no ratings and no way to act from the card.",
        },
        {
          src: "/work/before-3.webp",
          caption:
            "Choosing a service opened a second list of Attendant, Nurse and Nurse 24 Hour: bullet points ending in T&C Apply, with Request as a text link.",
        },
      ],

      after: [
        {
          src: "/work/after-1.webp",
          caption:
            "The redesigned Services page. Six categories in a grid you take in at a glance, Most booked services with ratings and a one-tap Add, and Emergency now permanent in the bottom navigation.",
        },
        {
          src: "/work/after-2.webp",
          caption:
            "The listing carries ratings and review counts, and each card offers View details or Proceed, so a returning user can book without opening the detail page at all.",
        },
        {
          src: "/work/after-3.webp",
          caption:
            "Duration becomes a variant you pick rather than a separate row. Safety Measures answer the question an eldercare customer actually has before letting someone into the house.",
        },
        {
          src: "/work/after-4.webp",
          caption:
            "Date, time, an optional note and the address resolve on one screen instead of a sequence of steps.",
        },
        {
          src: "/work/after-5.webp",
          caption:
            "Review restates the service and the booking details before anything is committed.",
        },
        {
          src: "/work/after-6.webp",
          caption:
            "Confirmation sets an explicit expectation of a response within 48 hours, and offers Track Request rather than ending at a dead end.",
        },
        {
          src: "/work/after-7.webp",
          caption:
            "Addresses save as Home or Other, so the next booking doesn't repeat the work.",
        },
      ],
    },
  ],

  // ── The footer ──────────────────────────────────────────────
  // It sits underneath the page and is uncovered as you reach the
  // bottom, rather than scrolling up into view. Same block on both
  // pages, so the site ends the same way wherever you are.
  footer: {
    lead: "Let's Talk",
    // one line, and it should sound like a person rather than a form
    invite: "Have something you'd like built properly? Start here.",
    status: "Open to product design roles",
    // Shown bottom-left. Delete the line if you'd rather not say.
    location: "TODO: which city should this say?",
    colophon: "Designed and built by Vaibhav Vishal",
  },

  menu: [
    { label: "Email", href: "mailto:vaibhav.vishal2024@gmail.com" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/vaibhavvishal4798/" },
    { label: "Behance", href: "https://www.behance.net/vaibhavvishal2" },
    { label: "Resume", href: "/resume.pdf" },
  ],
};
