import type { Metadata, Viewport } from "next";
import { Berkshire_Swash, Lora } from "next/font/google";
import { MusicPlayer } from "@/components/music-player";
import { Snowfall } from "@/components/snowfall";
import { StringLights } from "@/components/string-lights";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const berkshire = Berkshire_Swash({
  variable: "--font-berkshire",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "latin-ext", "vietnamese"],
});

const title = "Merry Christmas: send a sealed letter";
const description =
  "Write a Christmas letter, seal it with a passcode and share the link. Only the person you give the passcode to can read it.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Merry Christmas" },
  description,
  openGraph: { title, description, type: "website", siteName: "Merry Christmas" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0a1f24" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${berkshire.variable} ${lora.variable} antialiased`}>
      <body>
        <StringLights />
        {children}
        <Snowfall />
        <MusicPlayer />
      </body>
    </html>
  );
}
