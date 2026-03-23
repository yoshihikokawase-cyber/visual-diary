import './globals.css';
import { NavTabs } from '@/components/NavTabs';
import Link from 'next/link';

export const metadata = {
  title: 'Visual Diary',
  description: '色と写真で残す日記アプリ'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="shell">
          <header className="topbar">
            <Link href="/" className="logo">
              Visual Diary
            </Link>
            <Link href="/new" className="primaryButton">
              ＋ 新規
            </Link>
          </header>
          <main>{children}</main>
          <NavTabs />
        </div>
      </body>
    </html>
  );
}
