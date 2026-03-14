"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-50 bg-cream/80 backdrop-blur-md border-b border-primary/10">
      <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <h1 className="font-display font-bold text-lg text-navy">
            Dream&apos;s Diary
          </h1>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className={`transition-colors hover:text-primary ${
              pathname === "/" ? "text-primary" : "text-navy/60"
            }`}
          >
            타임라인
          </Link>
          <Link
            href="/gallery"
            className={`transition-colors hover:text-primary ${
              pathname === "/gallery" ? "text-primary" : "text-navy/60"
            }`}
          >
            갤러리
          </Link>
          <Link
            href="/profile"
            className={`transition-colors hover:text-primary ${
              pathname === "/profile" ? "text-primary" : "text-navy/60"
            }`}
          >
            프로필
          </Link>
          {isAdmin ? (
            <Link
              href="/admin/new"
              className="bg-primary text-white px-4 py-1.5 rounded-full text-sm hover:bg-primary/90 transition-colors"
            >
              + 새 글
            </Link>
          ) : (
            <Link
              href="/admin/login"
              className="text-navy/40 hover:text-navy/60 transition-colors"
            >
              관리자
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
