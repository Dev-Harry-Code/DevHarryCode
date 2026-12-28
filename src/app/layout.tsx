import type { Metadata } from "next";
import { Bebas_Neue, Bodoni_Moda, IBM_Plex_Mono, IBM_Plex_Sans, Montserrat, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import "@/styles/liquid-glass.css";
import DeviceGate from "@/components/DeviceGate";
import LenisProvider from "@/components/LenisProvider";

const displayFont = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const editorialFont = Bodoni_Moda({
  variable: "--font-bodoni",
  weight: "variable",
  style: ["normal", "italic"],
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const bodyFont = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
});

const monoFont = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

const interfaceFont = Space_Grotesk({
  variable: "--font-space-grotesk",
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
});

const montserratFont = Montserrat({
  variable: "--font-montserrat",
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://devharrycode.vercel.app"),
  title: {
    default: "DevHarryCode",
    template: "%s | DevHarryCode",
  },
  description:
    "DevHarryCode is the creative engineering portfolio of Harshal Sharma — building immersive interfaces, intelligent systems, and expressive web experiences.",
  applicationName: "DevHarryCode",
  authors: [{ name: "Harshal Sharma", url: "https://devharrycode.vercel.app" }],
  creator: "Harshal Sharma",
  publisher: "Harshal Sharma",
  keywords: [
    "Harshal Sharma",
    "DevHarryCode",
    "MaTriX Programmer",
    "creative developer",
    "frontend developer",
    "full-stack developer",
    "immersive web experiences",
  ],
  alternates: {
    canonical: "https://devharrycode.vercel.app",
  },
  openGraph: {
    type: "website",
    url: "https://devharrycode.vercel.app",
    siteName: "DevHarryCode",
    title: "DevHarryCode",
    description:
      "Creative engineering, immersive interfaces, and intelligent digital experiences by Harshal Sharma.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "DevHarryCode",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DevHarryCode",
    description:
      "Creative engineering, immersive interfaces, and intelligent digital experiences by Harshal Sharma.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.svg",
  },
  category: "technology",
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`h-full antialiased font-sans scroll-pt-30 ${displayFont.variable} ${editorialFont.variable} ${bodyFont.variable} ${monoFont.variable} ${interfaceFont.variable} ${montserratFont.variable}`}
    >
      
      <body className="min-h-full flex flex-col">
        <DeviceGate>
          <LenisProvider>{children}</LenisProvider>
        </DeviceGate>
      </body>
    </html>
  );
}
