'use client';

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { Home, CalendarDays, Flag, Activity, FileText } from "lucide-react";
import { cn } from "@/Lib/utils";

const API_DOCS_FALLBACK = "https://api.f1controlroomdocs.com/api/docs/";

/** Phones: the sidebar is hidden, so a scrollable top bar carries the same main links. */
const MobileNav = ({ pathname, year }: { pathname: string; year: number }) => {
  const items = [
    { href: "/", label: "HOME", active: pathname === "/" },
    { href: `/season/${year}`, label: "SEASON", active: pathname.startsWith("/season") },
    { href: `/race/${year}/1`, label: "RACES", active: pathname.startsWith("/race") },
    { href: `/drivers?year=${year}`, label: "DRIVERS", active: pathname.startsWith("/drivers") },
    { href: "/chaos", label: "CHAOS", active: pathname.startsWith("/chaos") },
    { href: "/stewards", label: "STEWARDS", active: pathname.startsWith("/stewards") },
  ];
  return (
    <nav aria-label="Main" className="md:hidden sticky top-0 z-30 flex gap-1 overflow-x-auto border-b border-border-subtle bg-panel px-2 py-1 scrollbar-none">
      {items.map((i) => (
        <Link
          key={i.label}
          href={i.href}
          className={cn(
            "shrink-0 rounded px-2.5 py-1 font-mono text-[11px] tracking-wider",
            i.active ? "bg-panel-elev text-text" : "text-text-dim"
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();
  const params = useParams();
  const currentYear = Number(params.year) || new Date().getFullYear();
  const baseYear = new Date().getFullYear();
  const years = [baseYear, baseYear - 1, baseYear - 2];

  const linkBase = "flex items-center gap-2.5 px-4 py-1.5 text-xs font-mono tracking-wider transition-colors";
  const linkInactive = "text-text-dim hover:text-text hover:bg-panel-elev";
  const linkActive = "text-text bg-panel-elev border-l-2 border-red";

  return (
    <>
    <MobileNav pathname={pathname} year={currentYear} />
    <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:w-44 flex-col border-r border-border-subtle bg-panel z-30">
      <div className="px-4 py-3 border-b border-border-subtle">
        <div className="flex flex-col">
          <img src="/Logo_icon.png" alt="F1 Control Room" className="ml-[-5px] w-full max-w-[120px]" />
          <p className="font-mono text-[10px] text-text-dim mt-2 tracking-wider">All data is from the server</p>
        </div>
      </div>

      <nav className="scrollbar-none flex-1 overflow-x-auto overflow-y-auto py-3">
        <div className="px-4 mb-2 label-mono">Navigation</div>
        <Link href="/" className={cn(linkBase, pathname === "/" ? linkActive : linkInactive)}>
          <Home size={14} /> HOME
        </Link>
        <Link href={`/season/${currentYear}`} className={cn(linkBase, pathname.startsWith("/season") ? linkActive : linkInactive)}>
          <CalendarDays size={14} /> SEASON
        </Link>
        <Link href={`/race/${currentYear}/1`} className={cn(linkBase, pathname.startsWith("/race") ? linkActive : linkInactive)}>
          <Flag size={14} /> RACES
        </Link>
        <Link href={`/drivers?year=${currentYear}`} className={cn(linkBase, pathname.startsWith("/drivers") ? linkActive : linkInactive)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M4 14a8 8 0 1 1 16 0" />
            <path d="M4 14h8" />
            <path d="M12 14h6" />
            <path d="M18 14v3a3 3 0 0 1-3 3h-3" />
            <path d="M6 14v2" />
          </svg>
          DRIVERS
        </Link>
        <Link href="/chaos" className={cn(linkBase, pathname.startsWith("/chaos") ? linkActive : linkInactive)}>
          <Activity size={14} /> CHAOS
        </Link>
        <Link href="/stewards" className={cn(linkBase, pathname.startsWith("/stewards") ? linkActive : linkInactive)}>
          <FileText size={14} /> STEWARDS
        </Link>

        <div className="px-4 mt-4 mb-1.5 label-mono">Season</div>
        <div className="px-4 pb-2">
          {years.map((y) => (
            <Link
              key={y}
              href={`/season/${y}`}
              className={cn(
                "block py-1.5 font-mono text-xs tracking-wider",
                pathname.includes(`/season/${y}`) || currentYear === y ? "text-red" : "text-text-dim hover:text-text"
              )}
            >
              · {y}
            </Link>
          ))}
        </div>

        <div className="px-4 mt-4 mb-1.5 label-mono">External</div>
        <a
          href={(() => {
            const url = process.env.NEXT_PUBLIC_API_DOCS_URL || API_DOCS_FALLBACK;
            return url.startsWith("http://") || url.startsWith("https://")
              ? url
              : `http://${url}`;
          })()}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(linkBase, linkInactive)}
        >
          <FileText size={14} /> API DOCS
        </a>
      </nav>

    </aside>
    </>
  );
};
