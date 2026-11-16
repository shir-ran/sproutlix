import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from '@/lib/site-url'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Sproutlix | Personal language games for kids",
    template: "%s | Sproutlix",
  },
  description: "Create personal English, French and Korean practice games with built-in pronunciation.",
  applicationName: 'Sproutlix',
  openGraph: {
    type: 'website',
    siteName: 'Sproutlix',
    title: 'Sproutlix | Personal language games for kids',
    description: 'Create personal English, French and Korean practice games with built-in pronunciation.',
    images: [{ url: '/social/sproutlix-facebook-post.png', width: 1200, height: 630, alt: 'Sproutlix language practice games for children' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sproutlix | Personal language games for kids',
    description: 'Create personal English, French and Korean practice games with built-in pronunciation.',
    images: ['/social/sproutlix-facebook-post.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
