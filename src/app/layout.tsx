import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Sora } from "next/font/google";

import { FocusCursor } from "@/components/focus-cursor";
import { APP_NAME } from "@/lib/constants";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "A relationship intelligence system for prioritizing contacts, understanding relationship health, and taking the next action with clarity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sora.variable} ${plexMono.variable} min-h-full antialiased`}
    >
      <body className="min-h-full font-sans text-foreground">
        <FocusCursor />
        {children}
      </body>
    </html>
  );
}
