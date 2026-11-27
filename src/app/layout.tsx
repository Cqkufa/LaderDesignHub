import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-poppins' });

export const metadata: Metadata = {
  title: 'Lader Design Hub',
  description: 'Todo lo que necesitamos para crear mejor.',
  robots: { index: false, follow: false }
};

export const viewport: Viewport = { themeColor: '#FFF6F2' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
