import type { Metadata } from "next";
// Fonts ship with the app (npm @fontsource) instead of being fetched from
// Google at build time, which made Vercel builds fail when Google was slow.
import "@fontsource/anton/400.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/700.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { LeagueProvider } from "@/lib/league";

export const metadata: Metadata = {
  title: "FootballDNA | Your Club. Your Calls. All Season.",
  description: "Build your club fan profile, predict Premier League, Champions League and top European league scores, climb the leaderboard, and find watch parties near you.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-background font-inter max-w-screen overflow-x-hidden">
        <AuthProvider>
          <LeagueProvider>{children}</LeagueProvider>
        </AuthProvider>
      </body>
    </html>
  );
}