import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import { SiteNav } from "@/components/nav/SiteNav";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plex = IBM_Plex_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "xperp — Synthetic options on Elysium",
  description:
    "Call or put options built from perps. Set a max loss floor. Trade on Elysium.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plex.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#0052cc" />
      </head>
      <body className={`${inter.className} flex min-h-full flex-col`}>
        <SmoothScroll>
          <SiteNav />
          <main className="flex-1">{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
