'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';
import { assetPath } from '@/lib/assetPath';

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--bw-rule)] bg-[var(--bw-ivory)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 text-[var(--bw-charcoal)]"
        >
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-sm border border-[var(--bw-rule)] bg-[#081018] p-1">
            <img
              src={assetPath('/bridgewatch-mark.png')}
              alt=""
              width={32}
              height={32}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="flex flex-col whitespace-nowrap">
            <span className="font-serif text-xl leading-none tracking-tight">
              {SITE_CONFIG.brandName}
            </span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--bw-olive)]">
              Civil Engineering &amp; Research
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 xl:flex">
          {SITE_CONFIG.navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-sm px-2.5 py-2 text-[13px] transition-colors ${
                  active
                    ? 'bg-[var(--bw-charcoal)] text-[var(--bw-ivory)]'
                    : 'text-[var(--bw-charcoal)]/80 hover:bg-[var(--bw-sandstone)]/45 hover:text-[var(--bw-charcoal)]'
                }`}
              >
                <span className="mr-1 font-mono text-[11px] opacity-60">
                  {item.index}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href={SITE_CONFIG.livePlatformUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden whitespace-nowrap items-center gap-1.5 border border-[var(--bw-charcoal)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)] transition-colors hover:bg-[var(--bw-charcoal)] hover:text-[var(--bw-ivory)] sm:inline-flex"
          >
            Live Platform
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--bw-rule)] text-[var(--bw-charcoal)] xl:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-6 py-5 xl:hidden"
        >
          <ul className="space-y-1">
            {SITE_CONFIG.navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between px-3 py-2.5 text-sm ${
                      active
                        ? 'bg-[var(--bw-charcoal)] text-[var(--bw-ivory)]'
                        : 'text-[var(--bw-charcoal)] hover:bg-[var(--bw-sandstone)]/40'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs opacity-65">{item.index}</span>
                  </Link>
                </li>
              );
            })}
            <li className="pt-3">
              <a
                href={SITE_CONFIG.livePlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[var(--bw-charcoal)] px-3 py-2.5 font-mono text-xs uppercase tracking-[0.1em]"
              >
                <span>Open Live BridgeWatch App</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
