import type { ReactNode } from 'react';
import '../app/globals.css';
import { Navigation } from '../components/Navigation';

export const metadata = {
  title: 'Early Prototype',
  description: 'Solo freelancer time tracking demo',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navigation />
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">{children}</main>
      </body>
    </html>
  );
}


