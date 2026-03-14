import type { Metadata } from "next";
import { Noto_Sans_KR, Quicksand } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import BottomNav from "@/components/layout/BottomNav";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-noto-sans-kr",
  weight: ["300", "400", "500", "700"],
});

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Dream's Diary 🐾",
  description: "오렌지 세이블 포메라니안 드림이의 일상과 성장 기록",
  openGraph: {
    title: "Dream's Diary 🐾",
    description: "오렌지 세이블 포메라니안 드림이의 일상과 성장 기록",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${notoSansKr.variable} ${quicksand.variable} font-sans antialiased bg-cream min-h-screen`}
      >
        <Header />
        <main className="max-w-3xl mx-auto px-4 pb-safe pt-4">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
