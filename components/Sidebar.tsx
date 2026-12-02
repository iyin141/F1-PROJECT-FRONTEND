'use client';

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, CalendarDays, Flag, Activity, FileText, Menu, BookOpen, Gauge, Box } from "lucide-react";
import { cn } from "@/Lib/utils";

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
    <aside
      className="hidden md:flex md:fixed md:inset-y-0 md:left-0 flex-col border-r border-border-subtle bg-panel z-30 transition-[width] duration-200"
      style={{ width: collapsed ? WIDTH.closed : WIDTH.open }}
    >
      <div className={cn("flex items-center gap-3 border-b border-border-subtle py-3", collapsed ? "justify-center px-0" : "px-4")}>
        <button
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="rounded p-1.5 text-text-dim hover:bg-panel-elev hover:text-text"
        >
          <Menu size={18} />
        </button>
        {!collapsed && <img src="/Logo_icon.png" alt="F1 Control Room" className="logo-adapt w-full max-w-[150px]" />}
      </div>
      {!collapsed && (
        <p className="border-b border-border-subtle px-5 py-2 font-mono text-[11px] tracking-wider text-text-dim">All data is from the server</p>
      )}

      <nav className="scrollbar-none flex-1 overflow-x-hidden overflow-y-auto py-3">
        {!collapsed && <div className="px-5 mb-2 label-mono">Navigation</div>}
        {links.map((l) => (
          <Link key={l.label} href={l.href} title={collapsed ? l.label : undefined} aria-current={l.active ? "page" : undefined} className={cn(linkBase, l.active ? linkActive : linkInactive)}>
            {l.icon}{!collapsed && l.label}
          </Link>
        ))}

        {!collapsed && (
          <>
            <div className="px-5 mt-5 mb-1.5 label-mono">Season</div>
            <div className="px-5 pb-2">
              {years.map((y) => (
                <Link
                  key={y}
                  href={`/season/${y}`}
                  className={cn(
                    "block py-1.5 font-mono text-[13px] tracking-wider",
                    pathname.includes(`/season/${y}`) || currentYear === y ? "text-red" : "text-text-dim hover:text-text"
                  )}
                >
                  · {y}
                </Link>
              ))}
            </div>
          </>
        )}

        {!collapsed && <div className="px-5 mt-5 mb-1.5 label-mono">External</div>}
        <a href={docsUrl} target="_blank" rel="noopener noreferrer" title={collapsed ? "API DOCS" : undefined}
          className={cn(linkBase, linkInactive, collapsed && "mt-4")}>
          <BookOpen size={16} />{!collapsed && "API DOCS"}
        </a>
      </nav>
    </aside>
    </>
  );
};
