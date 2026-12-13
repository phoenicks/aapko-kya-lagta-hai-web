import Script from "next/script";
import { Bricolage_Grotesque, Mukta } from "next/font/google";
import "./globals.css";

// Downloaded at build time and served from this site.
const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const hindi = Mukta({ subsets: ["latin", "devanagari"], weight: ["500", "800"], variable: "--font-hindi", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aapkokyalagtahai.com";
// Unset until AdSense approves the site.
const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
// Google Analytics 4 measurement id (G-XXXXXXXXXX); no tag is loaded without it.
const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aapko Kya Lagta Hai — आपको क्या लगता है?",
    template: "%s — Aapko Kya Lagta Hai",
  },
  description:
    "Red flags, cursed rooms, fit checks, AI chaos — a fresh debate every day. Swipe 👍 or 👎, see if the internet agrees with you, and roast it in the comments.",
  keywords: [
    "Aapko Kya Lagta Hai",
    "aapko kya lagta hai",
    "आपको क्या लगता है",
    "red flag or nah",
    "meme voting app",
    "gen z poll app",
    "daily debate",
    "thumbs up thumbs down poll",
    "opinion app India",
  ],
  openGraph: {
    type: "website",
    siteName: "Aapko Kya Lagta Hai",
    title: "Aapko Kya Lagta Hai — आपको क्या लगता है?",
    description:
      "Red flags, cursed rooms, fit checks, AI chaos. Swipe 👍 or 👎 and see if the internet agrees with you.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Aapko Kya Lagta Hai — आपको क्या लगता है?",
    description:
      "Red flags, cursed rooms, fit checks, AI chaos. Swipe 👍 or 👎 and see if the internet agrees with you.",
  },
  icons: {
    icon: "/favicon.ico",
  },
  // Google's site-ownership signal for AdSense — only emitted once a
  // publisher id is configured (see NEXT_PUBLIC_ADSENSE_CLIENT_ID below).
  ...(adsenseClientId ? { other: { "google-adsense-account": adsenseClientId } } : {}),
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fff6e6",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${head.variable} ${hindi.variable}`}>
      <body className="font-sans min-h-screen">
        {children}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
