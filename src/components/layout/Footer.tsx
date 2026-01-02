'use client';

import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Link href="/">
            <Image
              src="/images/bullishIQ_logo.jpeg"
              alt="BullishIQ"
              width={150}
              height={42}
              className="h-10 w-auto"
            />
          </Link>

          <nav className="flex items-center gap-6 text-sm">
            <Link href="/dashboard" className="text-slate-500 hover:text-slate-900 transition-colors">
              Dashboard
            </Link>
            <Link href="/screener" className="text-slate-500 hover:text-slate-900 transition-colors">
              Screener
            </Link>
            <Link href="/watchlist" className="text-slate-500 hover:text-slate-900 transition-colors">
              Watchlist
            </Link>
          </nav>

          <p className="text-sm text-slate-400">
            Data from multiple sources. Not financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}

