import type { Metadata } from 'next';
import './globals.css';
import { SvasthaProvider } from '@/context/SvasthaContext';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'SVASTHA — Your Life. Your Body. Your Digital Twin.',
  description:
    'Interactive AI-powered personal wellness Digital Twin connecting everyday lifestyle habits with internal physiological systems.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <SvasthaProvider>
          <AppShell>{children}</AppShell>
        </SvasthaProvider>
      </body>
    </html>
  );
}
