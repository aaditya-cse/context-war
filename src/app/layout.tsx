import type { Metadata } from "next";
import { Cinzel, Geist, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const cinzel = Cinzel({
  variable: "--font-crest",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "DOOMSDAY TRIBUNAL // Context War — Incursion Engine",
  description:
    "Brushed-steel and sovereign-emerald Context War Command Desk, Reality Collapse Matrix, and 3-stage minimal proof engine.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} ${cinzel.variable} h-full antialiased`}
    >
      <body className="min-h-full text-[#F3F5F2]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
