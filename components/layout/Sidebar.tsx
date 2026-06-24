'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Star, PlusCircle, Calendar, User } from 'lucide-react';

const NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Watchlist', href: '/watchlist',  icon: Star },
  { label: 'Add case',  href: '/cases/add',  icon: PlusCircle },
  { label: 'Hearings',  href: '/hearings',   icon: Calendar },
  { label: 'Profile',   href: '/profile',    icon: User },
];

function SbLink({ href, label, icon: Icon }: typeof NAV[0]) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
  return (
    <Link href={href} className={`sb-link ${isActive ? 'sb-link-active' : ''}`}>
      <Icon className="w-[15px] h-[15px] shrink-0" strokeWidth={isActive ? 2 : 1.7} />
      <span>{label}</span>
    </Link>
  );
}

export function Sidebar() {
  return (
    <aside
      className="hidden md:flex flex-col w-[244px] shrink-0 h-screen sticky top-0 sb border-r overflow-y-auto scrollbar-hide"
      style={{ borderColor: 'var(--c-sidebar-line)' }}
    >
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-4">
        <span className="font-brand font-semibold text-[18px]" style={{ color: 'var(--c-sidebar-text)' }}>
          tarikhDekho
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        <p className="meta-label px-3 mb-2 mt-3" style={{ color: 'var(--c-sidebar-muted)' }}>
          WORKSPACE
        </p>
        {NAV.map(item => <SbLink key={item.href} {...item} />)}
      </nav>
    </aside>
  );
}
