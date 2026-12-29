import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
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

const siteUrl = "https://devharrycode.vercel.app";
const siteTitle = "DevHarryCode | Harshal Sharma";
const siteDescription =
  "Harshal Sharma (DevHarryCode) is a creative developer and full-stack engineer building immersive interfaces, AI-powered experiences, and scalable web applications.";
const openGraphImageAlt = "DevHarryCode — Harshal Sharma, Creative Engineer";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "DevHarryCode",
      description: siteDescription,
      publisher: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Harshal Sharma",
      url: siteUrl,
      jobTitle: "Creative Developer & Full-Stack Engineer",
      description: siteDescription,
      sameAs: [
        "https://github.com/Dev-Harry-Code",
        "https://linkedin.com/in/devharry",
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | DevHarryCode",
  },
  description: siteDescription,
  applicationName: "DevHarryCode",
  authors: [{ name: "Harshal Sharma", url: siteUrl }],
  creator: "Harshal Sharma",
  publisher: "Harshal Sharma",
  keywords: [
    "Harshal Sharma",
    "DevHarryCode",
    "MaTriX Programmer",
    "creative developer",
    "frontend developer",
    "full-stack developer",
    "Next.js developer",
    "React developer",
    "AI developer",
    "web design portfolio",
    "immersive web experiences",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "DevHarryCode",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/media/opengraph.png",
        width: 1200,
        height: 630,
        alt: openGraphImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/media/opengraph.png", alt: openGraphImageAlt }],
  },
  robots: {
    index: true,
    follow: true,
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <DeviceGate>
          <LenisProvider>{children}</LenisProvider>
        </DeviceGate>
        <Analytics />
      </body>
    </html>
  );
}
