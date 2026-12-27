import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import VisitorFacepile from "@/components/layout/visitor-facepile";
import { PaletteProvider } from "@/components/theme/palette-provider";
import PaletteSidebar from "@/components/theme/palette-sidebar";
import SiteCommandPalette from "@/components/layout/command-palette";
import { KeyboardShortcuts } from "@/components/layout/keyboard-shortcuts";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import SmoothScroll from "@/components/layout/smooth-scroll";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { OpenPanelComponent } from "@openpanel/nextjs";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-geist-mono",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["400", "500", "600", "700"],
});

// Italic serif display face for editorial headings (e.g. the Sponsors section).
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: DATA.name,
    url: DATA.url,
    jobTitle: "Backend Engineer",
    description: DATA.description,
    image: `${DATA.url}${DATA.avatarUrl}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: DATA.location,
    },
    sameAs: Object.values(DATA.contact.social).map((social) => social.url),
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: DATA.name,
    url: DATA.url,
  },
];

// Non-branded discovery title: role + niches, per the SEO audit. The
// template still appends the name to every subpage title.
const SITE_TITLE = `${DATA.name} — Backend & Full-Stack Engineer | Stellar, APIs`;

export const metadata: Metadata = {
  metadataBase: new URL(DATA.url),
  title: {
    default: SITE_TITLE,
    template: `%s | ${DATA.name}`,
  },
  description: DATA.description,
  keywords: [
    "Backend Engineer",
    "Software Engineer",
    "APIs",
    "Distributed Systems",
    "System Design",
    "Node.js",
    "PostgreSQL",
    "Payment Infrastructure",
    DATA.name,
  ],
  openGraph: {
    title: SITE_TITLE,
    description: DATA.description,
    url: DATA.url,
    siteName: `${DATA.name}`,
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    title: SITE_TITLE,
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Identity link (rel=me) to the portfolios.here directory entry. */}
        <link rel="me" href="https://portfolios.here/siddhartha-kunwar" />
        {/* The facepile's avatars (DiceBear portraits). */}
        <link rel="preconnect" href="https://api.dicebear.com" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var ts=["light","dark","latte","frappe","macchiato","mocha"];var p=localStorage.getItem("palette");if(ts.indexOf(p)===-1)p=null;if(!p)p=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var d=document.documentElement;d.classList.add(p);if(p!=="light"&&p!=="latte")d.classList.add("dark");var a=localStorage.getItem("accent");if(a)d.style.setProperty("--link",a);}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased relative",
          geist.variable,
          geistMono.variable,
          bricolage.variable,
          instrumentSerif.variable
        )}
      >
        <OpenPanelComponent
          clientId="549c1424-76c5-4fef-9104-fac4e4997bfe"
          trackScreenViews={true}
          trackOutgoingLinks={true}
          trackAttributes={true}
        />
        <PaletteProvider>
          <TooltipProvider delay={0}>
            <ScrollProgress />
            {/*
              Dot-grid texture: full strength at the document top and fading
              out downward — mirrored at the very bottom, fading upward.
              Both anchor to the relative <body>, so they hug the document
              edges regardless of content height. The content wrapper and
              the footer carry their own z-10 so they paint above the lower
              band; only the footer's wordmark stage is transparent, letting
              the grid show through behind the sticker crew.
            */}
            <div className="absolute inset-0 top-0 left-0 right-0 h-45 overflow-hidden z-0">
              <FlickeringGrid
                className="h-full w-full"
                squareSize={2}
                gridGap={2}
                style={{
                  maskImage: "linear-gradient(to bottom, black, transparent)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black, transparent)",
                }}
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-45 overflow-hidden z-0">
              <FlickeringGrid
                className="h-full w-full"
                squareSize={2}
                gridGap={2}
                style={{
                  maskImage: "linear-gradient(to top, black, transparent)",
                  WebkitMaskImage:
                    "linear-gradient(to top, black, transparent)",
                }}
              />
            </div>
            {/*
              Page content keeps its own measure; the footer sits outside it
              so its sticker crowd can run edge to edge (no bottom padding —
              the crowd stands on the document's bottom edge, over the grid
              band).
            */}
            <div className="relative z-10 max-w-2xl mx-auto pt-12 sm:pt-24 px-6">
              <SmoothScroll>{children}</SmoothScroll>
            </div>
            <Footer />
            <Navbar />
            <VisitorFacepile />
            <PaletteSidebar />
            <KeyboardShortcuts />
            <SiteCommandPalette />
          </TooltipProvider>
        </PaletteProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
