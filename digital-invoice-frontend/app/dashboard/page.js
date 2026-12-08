"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { apiFetch } from "@/lib/api";

const TZ = "Asia/Karachi";

const QUICK_ACCESS = [
  { label: "Customer", href: "/setups/customer", icon: "users", tile: "bg-blue-50", chip: "bg-blue-100 text-blue-600" },
  { label: "Product Category", href: "/setups/category", icon: "grid", tile: "bg-violet-50", chip: "bg-violet-100 text-violet-600" },
  { label: "Product", href: "/setups/inventory", icon: "box", tile: "bg-cyan-50", chip: "bg-cyan-100 text-cyan-600" },
  { label: "Sale Tax Invoice", href: "/sale/digital-invoicing", icon: "doc", tile: "bg-indigo-50", chip: "bg-indigo-100 text-indigo-600" },
];

const REPORTS = [
  { label: "Ledger Report", href: "/reports/ledger", icon: "book", color: "text-blue-600" },
  { label: "Party Ledger Report", href: "/reports/party-ledger", icon: "users", color: "text-violet-600" },
  { label: "Outstanding Report", href: "/reports/outstanding", icon: "clock", color: "text-amber-600" },
  { label: "Sale Tax Report", href: "/reports/sale-tax", icon: "percent", color: "text-emerald-600" },
];

const rs = (n) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 })
    .format(Number(n) || 0)
    .replace("PKR", "Rs.");

const fmtNum = (n) => (Number(n) || 0).toLocaleString("en-PK");

const timeText = (d) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).format(d);

const dateText = (d) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "2-digit", month: "short", year: "numeric" }).format(d);

function useLiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const PATHS = {
  doc: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  chart: "M3 17l6-6 4 4 8-8",
  clock: "M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z",
  users: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-4.13a4 4 0 11-8 0 4 4 0 018 0zm6 0a3 3 0 11-6 0 3 3 0 016 0z",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  box: "M3 7l9-4 9 4-9 4-9-4zm0 0v10l9 4 9-4V7M12 11v10",
  book: "M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM4 19.5A2.5 2.5 0 006.5 22H20v-5",
  percent: "M19 5L5 19M6.5 6.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm11 8a1.5 1.5 0 100 3 1.5 1.5 0 000-3z",
  chevron: "M9 5l7 7-7 7",
  bolt: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  arrow: "M5 12h14m-6-6l6 6-6 6",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

function BannerIllustration() {
  return (
    <svg viewBox="0 0 220 160" className="h-36 w-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)]" aria-hidden="true">
      <rect x="18" y="66" width="112" height="70" rx="8" fill="#1e3a8a" opacity="0.55" />
      <rect x="26" y="74" width="96" height="52" rx="5" fill="#3b82f6" opacity="0.55" />
      <rect x="108" y="10" width="84" height="108" rx="8" fill="#ffffff" />
      <rect x="108" y="10" width="84" height="24" rx="8" fill="#2563eb" />
      <rect x="108" y="26" width="84" height="8" fill="#2563eb" />
      <text x="120" y="27" fontSize="10" fontWeight="700" fill="#ffffff" letterSpacing="1">INVOICE</text>
      <rect x="120" y="46" width="60" height="5" rx="2" fill="#cbd5e1" />
      <rect x="120" y="58" width="48" height="5" rx="2" fill="#e2e8f0" />
      <rect x="120" y="70" width="56" height="5" rx="2" fill="#e2e8f0" />
      <rect x="120" y="82" width="40" height="5" rx="2" fill="#e2e8f0" />
      <rect x="120" y="98" width="60" height="7" rx="2" fill="#2563eb" />
      <circle cx="186" cy="118" r="19" fill="#22c55e" stroke="#ffffff" strokeWidth="3" />
      <path d="M177 118l6 6 12-12" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Banner() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-700 p-6 md:p-8 text-white shadow-[0_12px_32px_rgba(37,99,235,0.28)]">
      <div className="absolute -top-16 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-indigo-400/20 blur-2xl" />

      <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">Digital Invoicing Software</h2>
            <p className="mt-1.5 text-sm text-white/85 md:text-base">Invoice • Track • Grow</p>
          </div>
          <Link
            href="/sale/digital-invoicing"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-[0_4px_14px_rgba(0,0,0,0.15)] transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Create Invoice
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
        <div className="hidden justify-end md:flex">
          <BannerIllustration />
        </div>
      </div>
    </section>
  );
}

const KPI_TONES = {
  blue: { card: "bg-blue-50", chip: "bg-blue-100 text-blue-600", icon: "doc" },
  green: { card: "bg-emerald-50", chip: "bg-emerald-100 text-emerald-600", icon: "chart" },
  orange: { card: "bg-orange-50", chip: "bg-orange-100 text-orange-500", icon: "clock" },
  purple: { card: "bg-violet-50", chip: "bg-violet-100 text-violet-600", icon: "users" },
};

function KpiCard({ label, value, tone }) {
  const t = KPI_TONES[tone];
  return (
    <div className={`rounded-2xl border border-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${t.card}`}>
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.chip}`}>
          <Icon name={t.icon} />
        </div>
        <p className="text-sm font-medium text-slate-600">{label}</p>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const now = useLiveClock();
  const [summary, setSummary] = useState(null);
  const [customerCount, setCustomerCount] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch("/api/dashboard/summary"),
      apiFetch("/api/customers").catch(() => []),
    ])
      .then(([s, cust]) => {
        if (!alive) return;
        setSummary(s);
        setCustomerCount(Array.isArray(cust) ? cust.length : null);
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const sc = summary?.statusCounts || {};
  const pending = (sc.sent || 0) + (sc.draft || 0);

  const kpis = [
    { label: "Total Invoices", value: summary ? fmtNum(summary.totalCount) : "—", tone: "blue" },
    { label: "Total Sales", value: summary ? rs(summary.totalSales) : "—", tone: "green" },
    { label: "Pending Invoices", value: summary ? fmtNum(pending) : "—", tone: "orange" },
    { label: "Customers", value: customerCount === null ? "—" : fmtNum(customerCount), tone: "purple" },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <Banner />

        {/* Header row: title + live clock */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <div className="text-right">
            <p className="font-mono text-xl font-semibold tabular-nums text-slate-900">{timeText(now)}</p>
            <p className="flex items-center justify-end gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {dateText(now)} · PKT
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Dashboard load nahi ho saka: {error}
          </div>
        )}

        {/* KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k) => (
            <KpiCard key={k.label} label={k.label} value={k.value} tone={k.tone} />
          ))}
        </div>

        {/* Quick Access + Reports */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center gap-2">
              <Icon name="bolt" className="h-5 w-5 text-amber-500" />
              <h2 className="font-semibold text-slate-900">Quick Access</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACCESS.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className={`flex flex-col items-center gap-3 rounded-xl p-6 text-center transition hover:-translate-y-0.5 hover:shadow-md ${q.tile}`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${q.chip}`}>
                    <Icon name={q.icon} />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{q.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="chart" className="h-5 w-5 text-emerald-600" />
                <h2 className="font-semibold text-slate-900">Reports</h2>
              </div>
              <Link href="/reports" className="text-sm font-medium text-indigo-600 hover:underline">View All →</Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {REPORTS.map((r) => (
                <li key={r.label}>
                  <Link href={r.href} className="flex items-center justify-between py-3.5 text-sm font-medium text-slate-700 hover:text-indigo-600">
                    <span className="flex items-center gap-3">
                      <Icon name={r.icon} className={`h-4 w-4 ${r.color}`} />
                      {r.label}
                    </span>
                    <Icon name="chevron" className="h-4 w-4 text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
}