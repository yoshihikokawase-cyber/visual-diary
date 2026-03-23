'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'ギャラリー' },
  { href: '/calendar', label: 'カレンダー' },
  { href: '/books', label: '本' }
];

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav className="navTabs">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className={active ? 'active' : ''}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
