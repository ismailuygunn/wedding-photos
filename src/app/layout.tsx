import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Oğuzhan & Tuğçe Nur - Düğün Fotoğrafları",
  description:
    "Oğuzhan & Tuğçe Nur düğün fotoğraflarını paylaşma platformu. Anılarınızı bizimle paylaşın!",
  openGraph: {
    title: "Oğuzhan & Tuğçe Nur - Düğün Fotoğrafları",
    description: "Düğün anılarını paylaşma platformu",
    locale: "tr_TR",
    type: "website",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FF6B6B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={nunito.variable}>
      <body className="font-sans antialiased bg-light text-dark min-h-dvh">
        {children}
      </body>
    </html>
  );
}
