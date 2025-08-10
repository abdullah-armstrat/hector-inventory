import React, { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";

function Icon({ name, active }: { name: string; active?: boolean }) {
  const common = "h-5 w-5";
  const c = active ? "text-white" : "text-blue-100";
  switch (name) {
    case "home":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 19.5v-9Z" stroke="currentColor" strokeWidth="1.5"/></svg>;
    case "warehouse":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M3 9l9-5 9 5v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9Z" stroke="currentColor" strokeWidth="1.5"/><path d="M7 21v-8h10v8" stroke="currentColor" strokeWidth="1.5"/></svg>;
    case "zones":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/></svg>;
    case "locations":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M12 21s7-5.4 7-10.5A7 7 0 1 0 5 10.5C5 15.6 12 21 12 21Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="10.5" r="2.5" stroke="currentColor" strokeWidth="1.5"/></svg>;
    case "inventory":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case "products":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M3 7.5 12 3l9 4.5-9 4.5L3 7.5Z" stroke="currentColor" strokeWidth="1.5"/><path d="M12 12v9" stroke="currentColor" strokeWidth="1.5"/></svg>;
    case "upload":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0 4 4m-4-4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M4 20h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case "scan":
      return <svg className={`${common} ${c}`} viewBox="0 0 24 24" fill="none"><path d="M4 7V4h3M17 4h3v3M7 20H4v-3M20 17v3h-3" stroke="currentColor" strokeWidth="1.5"/><path d="M4 12h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
    default:
      return <div className={`${common} ${c}`}>•</div>;
  }
}

export type NavItem = { label: string; to: string; icon?: string };

export default function Sidebar({
  items,
  collapsed,
  onToggle,
  drawerOpen,
  onCloseDrawer,
}: {
  items: NavItem[];
  collapsed: boolean;
  onToggle: () => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}) {
  const { pathname } = useLocation();

  // Prevent background scroll when drawer open
  useEffect(() => {
    if (drawerOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => (document.body.style.overflow = prev);
    }
  }, [drawerOpen]);

  const linkBase =
    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-blue-700/60";
  const linkActive = "bg-blue-700 text-white";
  const widthCls = collapsed ? "w-[4.25rem]" : "w-64"; // 68px vs 256px

  return (
    <>
      {/* DESKTOP: fixed to the viewport left, directly under topbar (h-14) */}
      <aside
        className={[
          "fixed left-0 top-14 z-30 hidden h-[calc(100dvh-56px)] shrink-0 border-r border-blue-900/40 bg-blue-800 md:block",
          widthCls,
        ].join(" ")}
      >
        {/* Header / Collapse */}
        <div className="flex items-center justify-between px-3 py-3">
          {!collapsed ? (
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-md bg-blue-500" />
              <span className="text-sm font-semibold text-white/90">Navigation</span>
            </div>
          ) : (
            <div className="h-5 w-5 rounded-md bg-blue-500" />
          )}
          <button
            onClick={onToggle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-blue-100 hover:bg-blue-700/50"
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        {/* Links */}
        <nav className="px-2">
          {items.map((it) => {
            const isActive = it.to === "/" ? pathname === "/" : pathname.startsWith(it.to);
            return (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.to === "/"}
                className={({ isActive: navActive }) =>
                  [
                    linkBase,
                    (isActive || navActive) ? linkActive : "text-blue-100",
                    collapsed ? "justify-center" : "",
                  ].join(" ")
                }
                title={collapsed ? it.label : undefined}
              >
                <Icon name={it.icon || ""} active={isActive} />
                {!collapsed && <span>{it.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* MOBILE drawer: flush-left from beneath the topbar */}
      <aside
        className={[
          "fixed left-0 top-14 z-40 w-72 transform border-r border-blue-900/40 bg-blue-800 p-3 transition md:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-blue-500" />
            <span className="text-base font-semibold text-white/90">Menu</span>
          </div>
          <button
            onClick={onCloseDrawer}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-blue-100 hover:bg-blue-700/50"
            aria-label="Close menu"
            title="Close"
          >
            ✕
          </button>
        </div>

        <nav className="space-y-1">
          {items.map((it) => {
            const isActive = it.to === "/" ? pathname === "/" : pathname.startsWith(it.to);
            return (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.to === "/"}
                className={({ isActive: navActive }) =>
                  [linkBase, (isActive || navActive) ? linkActive : "text-blue-100"].join(" ")
                }
                onClick={onCloseDrawer}
              >
                <Icon name={it.icon || ""} active={isActive} />
                <span>{it.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
