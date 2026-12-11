import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { SkipLink } from "@/components/layout/SkipLink";
import { FaviconMark } from "@/components/site/FaviconMark";
import { Header } from "@/components/site/Header";
import { siteConfig } from "@/data/site";
import "./globals.css";

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  url: siteConfig.url,
  jobTitle: "Student",
  description: siteConfig.description,
  image: `${siteConfig.url}/photos/sudhith-square.jpg`,
  sameAs: [
    "https://www.linkedin.com/in/sudhith-mannuru-173325243/",
    "https://www.instagram.com/sudhith1/",
    "https://discord.com/users/897269148156051477",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  keywords: [
    "Sudhith Mannuru",
    "machine learning",
    "computer vision",
    "NoMaeTrust",
    "Civitas",
    "AnactOrtho",
  ],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/photos/sudhith-square.jpg",
        width: 1024,
        height: 1024,
        alt: "Sudhith Mannuru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/photos/sudhith-square.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "SEc1iRGgsKzMTIOBZjSBlcbZDRDHIFoQaBANx_HZPUo",
  },
  icons: {
    icon: [{ url: "/favicon.png?v=3", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <FaviconMark />
        <AppProviders>
          <SkipLink />
          <Header />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
