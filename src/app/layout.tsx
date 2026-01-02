import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'BullishIQ - Professional Stock Analysis Platform',
  description: 'Make smarter investment decisions with our 4-pillar scoring framework. Analyze fundamentals, valuation, momentum, and industry position.',
  keywords: ['stock analysis', 'investment', 'stock screener', 'financial metrics', 'stock scoring'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
