import type { ReactNode } from 'react';
import '../globals.css';
import { Navigation } from '../../components/Navigation';
import { requireSession } from '../../lib/server-api';
import LogoutButton from '../../components/LogoutButton';

export const metadata = {
  title: 'Early Time Tracker',
  description: 'Solo freelancer time tracking dashboard',
};

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { user } = await requireSession();

  return (
    <html lang="en">
      <body className="bg-surfaceMuted text-neutral-700">
        <Navigation user={user} actions={<LogoutButton />} />
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">{children}</main>
      </body>
    </html>
  );
}


