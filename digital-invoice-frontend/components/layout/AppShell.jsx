"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, API_URL } from "@/lib/api";

// Outline icons (24px, stroke based). Har icon ek hi style mein hai.
const ICON_PATHS = {
  dashboard:
    "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z",
  setup:
    "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z",
  inventory:
    "m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9",
  sale:
    "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z",
  reports:
    "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
  users:
    "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z",
  help:
    "M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z",
  logout:
    "M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9",
  chevron: "m19.5 8.25-7.5 7.5-7.5-7.5",
  search: "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z",
  bell: "M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0",
  document:
    "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z",
};

function Icon({ name, className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

const NAV = [
  { type: "link", label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  {
    type: "group",
    label: "Setups",
    icon: "setup",
    items: [
      { label: "Company", href: "/setups/company" },
      { label: "Site", href: "/setups/site" },
      { label: "Store", href: "/setups/store" },
      { label: "Customer", href: "/setups/customer" },
      { label: "Supplier", href: "/setups/supplier" },
      { label: "Sales Tax Slab", href: "/setups/sales-tax-slab" },
      { label: "Category", href: "/setups/category" },
      { label: "Inventory", href: "/setups/inventory" },
    ],
  },
  {
    type: "group",
    label: "Inventory",
    icon: "inventory",
    items: [{ label: "Purchase Invoice", href: "/inventory/purchase-invoice" }],
  },
  {
    type: "group",
    label: "Sale",
    icon: "sale",
    items: [
      { label: "Digital Invoicing", href: "/sale/digital-invoicing" },
      { label: "FBR Bulk Submit", href: "/sale/fbr-bulk-submit" },
    ],
  },
  {
    type: "group",
    label: "Reports",
    icon: "reports",
    items: [
      { label: "Ledger Report", href: "/reports/ledger" },
      { label: "Party Ledger Report", href: "/reports/party-ledger" },
      { label: "Outstanding Report", href: "/reports/outstanding" },
      { label: "Sale Tax Report", href: "/reports/sale-tax" },
      { label: "Digital Invoicing Report", href: "/reports" },
    ],
  },
  {
    type: "group",
    label: "Roles & Users",
    icon: "users",
    adminOnly: true,
    items: [
      { label: "Users", href: "/users" },
      { label: "Create Account", href: "/signup" },
      { label: "Audit Log", href: "/audit" },
    ],
  },
  { type: "link", label: "Help Manual", href: "/help-manual", icon: "help" },
];

function flatten(nav) {
  const out = [];
  nav.forEach((n) => {
    if (n.type === "link") out.push(n);
    else n.items.forEach((i) => out.push({ ...i, parent: n.label }));
  });
  return out;
}

const linkBase = "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all";
const linkActive = "bg-violet-600 text-white shadow-[0_6px_16px_rgba(124,58,237,0.35)]";
const linkIdle = "text-slate-600 hover:bg-violet-50 hover:text-violet-700";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState({});
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    // current page wale group ko auto-expand karein
    const next = {};
    NAV.forEach((n) => {
      if (n.type === "group" && n.items.some((i) => pathname.startsWith(i.href))) {
        next[n.label] = true;
      }
    });
    setOpenGroups((prev) => ({ ...prev, ...next }));
  }, [pathname]);

  const flatItems = useMemo(() => flatten(NAV), []);
  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return flatItems.filter((i) => i.label.toLowerCase().includes(q));
  }, [search, flatItems]);

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    router.push("/login");
    router.refresh();
  };

  const loginTime = user?.iat ? new Date(user.iat * 1000).toLocaleString("en-PK") : null;

  return (
    <div className="min-h-screen flex bg-ledger-bg">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-ledger-line flex flex-col no-print sticky top-0 h-screen">
        {/* Brand */}
        <div className="px-5 pt-6 pb-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-ledger-hero flex items-center justify-center text-white shadow-[0_6px_16px_rgba(124,58,237,0.35)]">
            <Icon name="document" className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-slate-900 leading-tight">Digital Invoicing</h1>
            <p className="text-[12px] text-slate-500 leading-tight">Software</p>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pb-3 relative">
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
              <Icon name="search" className="w-4 h-4" />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400/40 focus:border-violet-400 transition"
            />
          </div>
          {searchResults.length > 0 && (
            <div className="absolute left-4 right-4 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
              {searchResults.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  onClick={() => setSearch("")}
                  className="block px-3 py-2 text-sm text-slate-700 hover:bg-violet-50"
                >
                  {r.parent ? `${r.parent} → ` : ""}
                  {r.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {NAV.map((n) => {
            if (n.adminOnly && user?.role !== "admin") return null;

            if (n.type === "link") {
              const active = pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`${linkBase} ${active ? linkActive : linkIdle}`}
                >
                  <Icon name={n.icon} />
                  <span className="font-medium">{n.label}</span>
                </Link>
              );
            }

            const isOpen = !!openGroups[n.label];
            const groupActive = n.items.some((i) => pathname.startsWith(i.href));
            return (
              <div key={n.label}>
                <button
                  onClick={() => setOpenGroups((p) => ({ ...p, [n.label]: !p[n.label] }))}
                  className={`${linkBase} w-full justify-between ${
                    groupActive && !isOpen ? "bg-violet-50 text-violet-700" : linkIdle
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={n.icon} />
                    <span className="font-medium">{n.label}</span>
                  </span>
                  <Icon name="chevron" className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="mt-1 ml-5 pl-4 border-l border-slate-200 space-y-0.5">
                    {n.items.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`block px-3 py-2 rounded-lg text-[13px] transition ${
                            active ? "bg-violet-100 text-violet-700 font-medium" : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Logout + footer */}
        <div className="px-3 pt-2 pb-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className={`${linkBase} w-full text-rose-600 hover:bg-rose-50`}
          >
            <Icon name="logout" />
            <span className="font-medium">Logout</span>
          </button>
          <p className="px-3 pt-3 text-[11px] text-slate-400">© {new Date().getFullYear()} Created by Soft Technix</p>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white/80 backdrop-blur border-b border-ledger-line flex items-center justify-end gap-4 px-6 no-print sticky top-0 z-10">
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-violet-50 hover:text-violet-700 transition"
              title="Notifications"
            >
              <Icon name="bell" />
            </button>
            {notifOpen && user && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-20 text-sm p-4">
                <p className="font-medium text-slate-900">Login successful</p>
                <p className="text-slate-500 mt-1">{user.name}</p>
                <p className="text-slate-500">{user.email || user.ntn || user.cnic}</p>
                <p className="text-slate-500 capitalize">Role: {user.role}</p>
                {loginTime && <p className="text-slate-400 mt-2 text-xs">Signed in: {loginTime}</p>}
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-ledger-hero text-white flex items-center justify-center text-sm font-medium shadow-[0_4px_12px_rgba(124,58,237,0.35)]">
                {user.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-medium text-slate-900">{user.name}</p>
                <p className="text-[11px] text-slate-400 capitalize">{user.role}</p>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
