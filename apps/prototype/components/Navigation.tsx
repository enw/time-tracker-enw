import Link from 'next/link';
import { tokens } from '../lib/theme';

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/quicktrack', label: 'Quicktrack' },
  { href: '/automatic-tracking', label: 'Automatic tracking' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/settings', label: 'Settings' },
];

export function Navigation() {
  return (
    <header className="border-b border-neutral-200 bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-neutral-900">
          early<span style={{ color: tokens.colors.primary }}>lite</span>
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm text-neutral-500">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-medium text-neutral-700 hover:text-primary transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}


