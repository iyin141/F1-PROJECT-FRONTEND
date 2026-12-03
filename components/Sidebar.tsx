'use client';

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, CalendarDays, Flag, Activity, FileText, Menu, BookOpen, Gauge, Box, Info } from "lucide-react";
import { cn } from "@/Lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

const API_DOCS_FALLBACK = "https://api.f1controlroomdocs.com/api/docs/";
const LAST_RACE = "last-race";

/** The race the race links point at: the one on screen, else the last one visited, else none (season page). */
function useRaceContext(): string | null {
  const params = useParams();
  const here = params.year && params.round ? `${params.year}/${params.round}` : null;
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => {
    try {
      if (here) localStorage.setItem(LAST_RACE, here);
      setLast(here ?? localStorage.getItem(LAST_RACE));
    } catch { setLast(here); }
  }, [here]);
  return here ?? last;
}

function navItems(pathname: string, year: number, race: string | null) {
  const raceHref = (suffix: string) => (race ? `/race/${race}${suffix}` : `/season/${year}`);
  const inRace = (re: RegExp) => pathname.startsWith("/race/") && re.test(pathname);
  return [
    { href: "/", label: "HOME", icon: <Home size={16} />, active: pathname === "/" },
    { href: `/season/${year}`, label: "SEASON", icon: <CalendarDays size={16} />, active: pathname.startsWith("/season") },
    { href: raceHref(""), label: "RACE HUB", icon: <Flag size={16} />, active: inRace(/^\/race\/\d+\/\d+(\/(analysis|classic))?\/?$/) },
    { href: raceHref("/telemetry"), label: "TELEMETRY", icon: <Gauge size={16} />, active: inRace(/\/telemetry/) },
    { href: `/drivers?year=${year}`, label: "DRIVERS", icon: <DriversIcon />, active: pathname.startsWith("/drivers") },
    { href: "/chaos", label: "CHAOS", icon: <Activity size={16} />, active: pathname.startsWith("/chaos") },
    { href: "/stewards", label: "ASK STEWARDS", icon: <FileText size={16} />, active: pathname.startsWith("/stewards") },
    { href: raceHref("/3d"), label: "3D REPLAY", icon: <Box size={16} />, active: inRace(/\/3d/) },
    { href: "/about", label: "ABOUT", icon: <Info size={16} />, active: pathname.startsWith("/about") },
  ];
}

/** Phones: the sidebar is hidden, so a scrollable top bar carries the same main links. */
const MobileNav = ({ items }: { items: ReturnType<typeof navItems> }) => (
  <nav aria-label="Main" className="md:hidden sticky top-0 z-30 flex gap-1 overflow-x-auto border-b border-border-subtle bg-panel px-2 py-1 scrollbar-none">
    {items.map((i) => (
      <Link
        key={i.label}
        href={i.href}
        aria-current={i.active ? "page" : undefined}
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

const DriversIcon = ({ size = 16 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 14a8 8 0 1 1 16 0" /><path d="M4 14h8" /><path d="M12 14h6" /><path d="M18 14v3a3 3 0 0 1-3 3h-3" /><path d="M6 14v2" />
  </svg>
);

// Desktop widths; the layout pads the content by --sidebar-w so it follows the toggle.
const WIDTH = { open: "15rem", closed: "3.5rem" };
const STORE = "sidebar-collapsed";

export const Sidebar = () => {
  const pathname = usePathname();
  const params = useParams();
  const currentYear = Number(params.year) || new Date().getFullYear();
  const baseYear = new Date().getFullYear();
  const years = [baseYear, baseYear - 1, baseYear - 2];
  const [collapsed, setCollapsed] = useState(false);
  const race = useRaceContext();

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(STORE) === "1"); } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-w", collapsed ? WIDTH.closed : WIDTH.open);
  }, [collapsed]);
  const toggle = () => setCollapsed((c) => {
    try { localStorage.setItem(STORE, c ? "0" : "1"); } catch {}
    return !c;
  });

  const docsUrl = (() => {
    const url = process.env.NEXT_PUBLIC_API_DOCS_URL || API_DOCS_FALLBACK;
    return url.startsWith("http://") || url.startsWith("https://") ? url : `http://${url}`;
  })();

  const links = navItems(pathname, currentYear, race);

  const linkBase = cn(
    "flex items-center gap-3 py-2 text-[13px] font-mono tracking-wider transition-colors border-l-2",
    collapsed ? "justify-center px-0" : "px-5"
  );
  const linkInactive = "border-transparent text-text-dim hover:text-text hover:bg-panel-elev";
  const linkActive = "text-text bg-panel-elev border-red";

  return (
    <>
    <MobileNav items={links} />
    {/* Desktop top bar (wireframes): brand, season, API docs, theme. Page links stay in the sidebar. */}
    <header className="hidden md:flex fixed inset-x-0 top-0 z-40 h-14 items-center gap-3 border-b border-border-subtle bg-panel px-3">
      <button
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        className="rounded p-1.5 text-text-dim hover:bg-panel-elev hover:text-text"
      >
        <Menu size={18} />
      </button>
      <Link href="/" aria-label="F1 Control Room home">
        <img src="/Logo_icon.png" alt="F1 Control Room" className="logo-adapt h-8 w-auto" />
      </Link>
      <nav aria-label="Season" className="ml-auto flex items-center gap-1 font-mono text-[12px] tracking-wider">
        <span className="label-mono mr-1">Season</span>
        {years.map((y) => (
          <Link key={y} href={`/season/${y}`} aria-current={currentYear === y ? "true" : undefined}
            className={cn("rounded px-2 py-1", currentYear === y ? "bg-panel-elev text-text" : "text-text-dim hover:text-text")}>
            {y}
          </Link>
        ))}
      </nav>
      <a href={docsUrl} target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-2 rounded px-2 py-1 font-mono text-[12px] tracking-wider text-text-dim hover:text-text">
        <BookOpen size={14} />API DOCS
      </a>
      <ThemeToggle />
    </header>
    <aside
      className="hidden md:flex md:fixed md:top-14 md:bottom-0 md:left-0 flex-col border-r border-border-subtle bg-panel z-30 transition-[width] duration-200"
      style={{ width: collapsed ? WIDTH.closed : WIDTH.open }}
    >
      <nav className="scrollbar-none flex-1 overflow-x-hidden overflow-y-auto py-3">
        {!collapsed && <div className="px-5 mb-2 label-mono">Navigation</div>}
        {links.map((l) => (
          <Link key={l.label} href={l.href} title={collapsed ? l.label : undefined} aria-current={l.active ? "page" : undefined} className={cn(linkBase, l.active ? linkActive : linkInactive)}>
            {l.icon}{!collapsed && l.label}
          </Link>
        ))}

      </nav>
    </aside>
    </>
  );
};
