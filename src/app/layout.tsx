import type { Metadata } from 'next';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';

const space = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Taskfolio',
  description: 'Track, prioritize, and grow your portfolio with task value.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={space.className}>
        <div className="min-h-screen">
          <div className="grid-overlay absolute inset-0 -z-10" />
          {children}
        </div>
      </body>
    </html>
  );
}
