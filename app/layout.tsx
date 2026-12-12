import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { Footer } from "@/components/chrome/Footer";
import { Nav } from "@/components/chrome/Nav";
import { CarHandoff } from "@/components/motion/CarHandoff";
import { PageTransition } from "@/components/motion/PageTransition";
import { ReducedMotionProvider } from "@/components/motion/ReducedMotionProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { GrainField } from "@/components/webgl/GrainField";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VEYRA",
    template: "%s | VEYRA",
  },
  description:
    "VEYRA - next-generation luxury electric vehicles. Silence, in motion.",
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${instrumentSerif.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-champagne focus:px-4 focus:py-2 focus:text-[0.6875rem] focus:uppercase focus:tracking-[0.2em] focus:text-obsidian"
        >
          Skip to content
        </a>
        <ReducedMotionProvider>
          <SmoothScroll />
          <Nav />
          <PageTransition>
            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 focus:outline-none"
            >
              {children}
            </main>
          </PageTransition>
          <Footer />
          <GrainField />
          <CarHandoff />
        </ReducedMotionProvider>
      </body>
    </html>
  );
}
