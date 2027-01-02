import type { Metadata, Viewport } from "next";
import { PuterAuthProvider } from "@/components/puter-auth-provider";
import "@fontsource-variable/outfit";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./arcade.css";

export const metadata: Metadata = {
  title: "Cyber Arcade | Learn to code by playing games",
  description: "Learn JavaScript, logic and cybersecurity in free browser games. Write code, guide a robot and see what each line does.",
  robots: { index: false, follow: false },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cyber Arcade",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#090c16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Cyber Arcade" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body>
        <PuterAuthProvider>{children}</PuterAuthProvider>
      </body>
    </html>
  );
}
