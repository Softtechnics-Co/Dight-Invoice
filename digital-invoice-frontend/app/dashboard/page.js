"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { apiFetch } from "@/lib/api";

const TZ = "Asia/Karachi";

const rs = (n) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 })
    .format(Number(n) || 0)
    .replace("PKR", "Rs.");

const compact = (n) =>
  new Intl.NumberFormat("en-PK", { notation: "compact", maximumFractionDigits: 2 }).format(Number(n) || 0);

const fmtNum = (n) => (Number(n) || 0).toLocaleString("en-PK");

const karachiHour = (d) =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }).format(d)) % 24;

// 00–04 Late Night | 05–11 Morning | 12–16 Afternoon | 17–20 Evening | 21–23 Night
const greetingFor = (h) => {
  if (h < 5) return "Good Late Night";
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  if (h < 21) return "Good Evening";
  return "Good Night";
};

const timeText = (d) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).format(d);

const dateText = (d) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "2-digit", month: "short", year: "numeric" }).format(d);

const shortDate = (v) =>
  v ? new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "2-digit", month: "short", year: "numeric" }).format(new Date(v)) : "—";

function useLiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const PATHS = {
  chart: "M3 17l6-6 4 4 8-8",
  chevron: "M9 5l7 7-7 7",
};

function Icon({ name, className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}

function KpiCard({ label, value, hint, tone, icon }) {
  const tones = {
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    sky: "bg-sky-50 text-sky-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-ledger-line p-5 shadow-[0_6px_24px_rgba(124,58,237,0.06)] hover:shadow-[0_10px_30px_rgba(124,58,237,0.12)] transition">
      <div className="flex items-start justify-between">
        <div className={`h-11 w-11 rounded-xl flex items-center justify-center text-xl ${tones[tone]}`}>{icon}</div>
        {hint && <span className="text-xs font-medium text-gray-400">{hint}</span>}
      </div>
      <p className="mt-4 text-2xl font-semibold text-ledger-ink tracking-tight">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

// Sales Overview: smooth area + line chart (SVG)
function SalesLine({ data }) {
  const W = 640;
  const H = 220;
  const P = 24;
  const vals = data.map((d) => d.total);
  const max = Math.max(1, ...vals);
  const min = Math.min(0, ...vals);
  const span = max - min || 1;
  const pts = data.map((d, i) => ({
    x: P + (i * (W - 2 * P)) / Math.max(1, data.length - 1),
    y: H - P - ((d.total - min) / span) * (H - 2 * P),
    ...d,
  }));
  // Smooth curve (Catmull-Rom -> Bezier)
  const path = pts.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = arr[i - 1];
    const prev2 = arr[i - 2] || prev;
    const next = arr[i + 1] || p;
    const c1x = prev.x + (p.x - prev2.x) / 6;
    const c1y = prev.y + (p.y - prev2.y) / 6;
    const c2x = p.x - (next.x - prev.x) / 6;
    const c2y = p.y - (next.y - prev.y) / 6;
    return `${acc} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p.x} ${p.y}`;
  }, "");
  const area = `${path} L ${pts[pts.length - 1].x} ${H - P} L ${pts[0].x} ${H - P} Z`;
  const last = pts[pts.length - 1];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56">
        <defs>
          <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => {
          const y = P + (i * (H - 2 * P)) / 3;
          return <line key={i} x1={P} x2={W - P} y1={y} y2={y} stroke="#EEEBFA" strokeWidth="1" />;
        })}
        <path d={area} fill="url(#salesFill)" />
        <path d={path} fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
        {pts.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#7C3AED" strokeWidth="2">
              <title>{`${p.label}: ${rs(p.total)}`}</title>
            </circle>
          </g>
        ))}
        <circle cx={last.x} cy={last.y} r="7" fill="#7C3AED" opacity="0.18" />
      </svg>
      <div className="flex justify-between px-1 text-xs text-gray-400">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

// Invoice Status donut (SVG)
function StatusDonut({ paid, pending, overdue }) {
  const total = paid + pending + overdue || 1;
  const pct = (v) => Math.round((v / total) * 100);
  const R = 40;
  const C = 2 * Math.PI * R;
  const segs = [
    { label: "Paid", v: paid, color: "#3B82F6", dot: "bg-blue-500" },
    { label: "Pending", v: pending, color: "#A3A36A", dot: "bg-lime-600" },
    { label: "Overdue", v: overdue, color: "#EF4444", dot: "bg-red-500" },
  ];
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="#F1EEFB" strokeWidth="14" />
          {segs.map((s) => {
            const len = (s.v / total) * C;
            const el = (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="14"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-ledger-ink">{pct(paid)}%</span>
          <span className="text-[11px] text-gray-400">Paid</span>
        </div>
      </div>
      <ul className="space-y-3 text-sm">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
            <span className="text-gray-600 w-16">{s.label}</span>
            <span className="font-semibold text-ledger-ink">{pct(s.v)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const STATUS_PILL = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  sent: "bg-amber-50 text-amber-700 border-amber-200",
  draft: "bg-slate-100 text-slate-600 border-slate-200",
  overdue: "bg-rose-50 text-rose-700 border-rose-200",
  cancelled: "bg-zinc-100 text-zinc-500 border-zinc-200",
};

const QUICK_ACTIONS = [
  { label: "Create Invoice", href: "/sale/digital-invoicing", tone: "bg-violet-50 text-violet-700 hover:bg-violet-100", badge: "bg-violet-600", icon: "＋" },
  { label: "View Reports", href: "/reports", tone: "bg-sky-50 text-sky-700 hover:bg-sky-100", badge: "bg-sky-600", icon: "▦" },
  { label: "Manage Products", href: "/setups/inventory", tone: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100", badge: "bg-emerald-600", icon: "▣" },
];

// Reports ke links apne routes ke hisaab se change kar lein
const REPORTS = [
  { label: "Ledger Report", href: "/reports" },
  { label: "Party Ledger Report", href: "/reports" },
  { label: "Outstanding Report", href: "/reports" },
  { label: "Sale Tax Report", href: "/reports" },
];

export default function DashboardPage() {
  const now = useLiveClock();
  const h = karachiHour(now);

  const [summary, setSummary] = useState(null);
  const [user, setUser] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [customerCount, setCustomerCount] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch("/api/dashboard/summary"),
      apiFetch("/api/auth/me").catch(() => null),
      apiFetch("/api/invoices").catch(() => []),
      apiFetch("/api/customers").catch(() => []),
    ])
      .then(([s, me, inv, cust]) => {
        if (!alive) return;
        setSummary(s);
        setUser(me);
        setInvoices(Array.isArray(inv) ? inv : []);
        setCustomerCount(Array.isArray(cust) ? cust.length : null);
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const sc = summary?.statusCounts || {};
  const pending = (sc.sent || 0) + (sc.draft || 0);
  const recent = useMemo(() => invoices.slice(0, 5), [invoices]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header: greeting + user ka naam + live time + date */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-ledger-ink">
              {greetingFor(h)}
              {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
          </div>
          <div className="self-start md:self-auto text-right">
            <p className="font-mono text-2xl font-semibold text-ledger-ink tabular-nums">{timeText(now)}</p>
            <p className="text-sm text-gray-500 flex items-center justify-end gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {dateText(now)} · PKT
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 px-4 py-3 text-sm">
            Dashboard load nahi ho saka: {error}
          </div>
        )}

        {/* Sales overview + Status donut */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-2xl border border-ledger-line p-6 shadow-[0_6px_24px_rgba(124,58,237,0.06)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-ledger-ink">Sales Overview</h2>
                <p className="text-sm text-gray-500">Last 6 months sales (Debit Notes are deducted)</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold text-ledger-ink">{summary ? rs(summary.totalSales) : "—"}</p>
                <p className="text-xs text-gray-400">Total sales</p>
              </div>
            </div>
            <div className="mt-4">
              {summary ? (
                <SalesLine data={summary.monthlySales} />
              ) : (
                <div className="h-56 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-ledger-line p-6 shadow-[0_6px_24px_rgba(124,58,237,0.06)]">
            <h2 className="text-lg font-semibold text-ledger-ink">Invoice Status</h2>
            <p className="text-sm text-gray-500 mb-5">Breakdown of all invoices</p>
            {summary ? (
              <StatusDonut paid={sc.paid || 0} pending={pending} overdue={sc.overdue || 0} />
            ) : (
              <div className="h-36 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
            )}
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <KpiCard label="Total Invoices" value={summary ? fmtNum(summary.totalCount) : "—"} hint="All" tone="violet" icon="🧾" />
          <KpiCard label="Total Sales" value={summary ? `Rs. ${compact(summary.totalSales)}` : "—"} hint={summary ? rs(summary.totalSales) : ""} tone="emerald" icon="💰" />
          <KpiCard label="Pending Invoices" value={summary ? fmtNum(pending) : "—"} hint="Draft + Sent" tone="amber" icon="⏳" />
          <KpiCard label="Customers" value={customerCount === null ? "—" : fmtNum(customerCount)} hint="Registered" tone="sky" icon="👥" />
        </div>

        {/* Quick actions + Reports */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-ledger-line p-6">
            <h2 className="text-lg font-semibold text-ledger-ink mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {QUICK_ACTIONS.map((q) => (
                <Link key={q.label} href={q.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${q.tone}`}>
                  <span className={`h-8 w-8 rounded-lg text-white flex items-center justify-center ${q.badge}`}>{q.icon}</span>
                  {q.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-ledger-line p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-ledger-ink">Reports</h2>
              <Link href="/reports" className="text-sm font-medium text-violet-600 hover:underline">View All →</Link>
            </div>
            <ul className="divide-y divide-ledger-line">
              {REPORTS.map((r) => (
                <li key={r.label}>
                  <Link href={r.href} className="flex items-center justify-between py-3 text-sm font-medium text-gray-700 hover:text-violet-600">
                    {r.label}
                    <Icon name="chevron" className="h-4 w-4 text-gray-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recent invoices */}
        <div className="bg-white rounded-2xl border border-ledger-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-ledger-ink">Recent Invoices</h2>
            <Link href="/reports" className="text-sm font-medium text-violet-600 hover:underline">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-ledger-line">
                  <th className="py-2 font-medium">Invoice #</th>
                  <th className="py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium text-right">Amount</th>
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-400">
                      {summary ? "No recent invoices" : "Loading…"}
                    </td>
                  </tr>
                )}
                {recent.map((inv) => (
                  <tr key={inv._id} className="border-b border-ledger-line/60 last:border-0 hover:bg-violet-50/40">
                    <td className="py-3 font-medium text-ledger-ink">{inv.number}</td>
                    <td className="py-3 text-gray-600">{inv.client?.name || "—"}</td>
                    <td className="py-3 text-right text-ledger-ink">{rs(inv.total)}</td>
                    <td className="py-3 text-gray-500">{shortDate(inv.date)}</td>
                    <td className="py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_PILL[inv.status] || STATUS_PILL.draft}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-sm text-gray-400 italic">
          “Create by <a href="https://softtechnix.com" target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">Soft-Technix</a>.”
        </p>
      </div>
    </AppShell>
  );
}