import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import Sidebar from "./Sidebar";
import type { NavItem } from "./Sidebar";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: "home" },
  { label: "Warehouses", to: "/warehouses", icon: "warehouse" },
  { label: "Zones", to: "/zones", icon: "zones" },
  { label: "Locations", to: "/locations", icon: "locations" },
  { label: "Inventory", to: "/inventory", icon: "inventory" },
  { label: "Products", to: "/products", icon: "products" },
  { label: "Upload Products", to: "/products/upload", icon: "upload" },
  { label: "Scan", to: "/scan", icon: "scan" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem("sidebar:collapsed");
    return saved === "1";
  });
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile drawer

  useEffect(() => {
    localStorage.setItem("sidebar:collapsed", collapsed ? "1" : "0");
  }, [collapsed]);

  // Quick search
  const [q, setQ] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as any)?.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Desktop padding-left must match sidebar width (collapsed vs expanded)
  const desktopPad = collapsed ? "md:pl-[4.25rem]" /* 68px */ : "md:pl-64" /* 256px */;

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      {/* Topbar: full-width, fixed height so sidebar can align with it */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="flex h-14 items-center gap-3 px-3 md:px-4">
          {/* Mobile hamburger */}
          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 md:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            title="Open menu"
          >
            ☰
          </button>

          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-blue-600" />
            <span className="text-base font-semibold tracking-tight">Warehouse App</span>
          </div>

          {/* Search */}
          <div className="ml-2 flex-1">
            <div className="relative">
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search (press / to focus)…"
                className="w-full rounded-lg border border-zinc-300 bg-white px-9 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 md:max-w-lg"
              />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 select-none text-zinc-400">
                🔎
              </span>
            </div>
          </div>

          {/* User / Logout */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden text-xs text-zinc-600 sm:block">
                <div className="truncate max-w-[12rem]">{user.name}</div>
                <div className="truncate">{user.role}</div>
              </div>
            )}
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="inline-flex items-center rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar fixed to the LEFT EDGE; main gets left padding to clear it */}
      <Sidebar
        items={NAV_ITEMS}
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
      />

      {/* Mobile scrim (below topbar) */}
      {drawerOpen && (
        <div
          className="fixed left-0 right-0 top-14 bottom-0 z-30 bg-black/40 md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Main content: centered, but spans full width behind the scenes; padding-left aligns with sidebar */}
      <main className={`min-w-0 px-3 pb-8 pt-4 md:px-6 md:pt-6 ${desktopPad}`}>
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
