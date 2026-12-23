import "./globals.css";
import { content } from "../content";

export const metadata = {
  metadataBase: new URL("https://vaibhavvishal.in"),
  title: `${content.name} — ${content.role}`,
  description: content.intro,
  openGraph: {
    title: `${content.name} — ${content.role}`,
    description: content.intro,
    type: "website",
  },
};

export const viewport = {
  themeColor: "#5f84a5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400..900&display=swap"
          rel="stylesheet"
        />
        {/* Nearly everything here starts invisible and is revealed by
            JavaScript. If it never runs, show the page anyway rather
            than a blank dark rectangle. */}
        <noscript>
          <style>{`
            .hero-curtain { display: none !important; }
            .name, .bar, .card, .hero-photo img { opacity: 1 !important; }
            .name { transform: none !important;
                    font-size: clamp(34px, 12.2vw, 260px) !important; }
            .hero-photo img { transform: scale(1.08) !important; }
            .st-c { color: var(--paper-ink) !important; }
            .rv { opacity: 1 !important; transform: none !important; }
          `}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
