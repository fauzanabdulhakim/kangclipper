import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const siteUrl = "https://kangclipper.my.id";
const siteTitle = "KangClipper - Potong Video Online Cepat di Browser";
const siteDescription = "Potong video online cepat langsung di browser. Mendukung crop multi-rasio, batch clipping, watermark, background blur, dan format gaming tanpa login.";

// Font display/heading ekspresif dengan optical sizing untuk judul hero dan panel editor
const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Font UI/body utama dalam mode variable penuh (bobot 200-800)
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Font monospace modern untuk timecode, durasi, progress persentase, dan pintasan keyboard
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "KangClipper",
  title: {
    default: siteTitle,
    template: "%s | KangClipper",
  },
  description: siteDescription,
  keywords: [
    "KangClipper",
    "potong video online",
    "clip video online",
    "video cutter browser",
    "crop video online",
    "batch clipping video",
    "watermark video online",
    "background blur video",
    "editor video tanpa login",
    "editor video gaming",
  ],
  authors: [{ name: "KangClipper" }],
  creator: "KangClipper",
  publisher: "KangClipper",
  category: "Video Editor",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    url: siteUrl,
    siteName: "KangClipper",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: siteTitle,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: [{ url: "/favicon-48.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable} ${jetbrainsMono.variable}`}
        suppressHydrationWarning
      >
        <a href="#editor-preview" className="skip-to-content">
          Langsung ke editor
        </a>
        {children}
      </body>
    </html>
  );
}
