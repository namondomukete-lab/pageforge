"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Globe, Eye, Zap, CreditCard,
  Search, ChevronUp, ChevronDown, Shield,
  FileCode2, ArrowLeft, Plus, X, Check, Loader2,
  Activity, UserPlus, Sparkles, RefreshCw, SlidersHorizontal,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";
import { toast } from "sonner";

/* ─── Types ──────────────────────────────────────────────────── */

type UserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: Date;
  credits: number;
  stripeCustomerId: string | null;
  projectCount: number;
  publishedCount: number;
  totalViews: number;
};

type Summary = {
  totalUsers: number;
  totalPages: number;
  totalPublished: number;
  totalViews: number;
  totalCreditsRemaining: number;
};

type ActivityEvent = {
  id: string;
  type: "signup" | "generate" | "publish";
  userId: string;
  userEmail: string;
  userName: string | null;
  metadata: string | null;
  createdAt: string;
};

type SortKey = keyof Pick<UserRow, "createdAt" | "credits" | "projectCount" | "publishedCount" | "totalViews">;

/* ─── Helpers ─────────────────────────────────────────────────── */

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function Avatar({ user }: { user: UserRow }) {
  if (user.image)
    return <img src={user.image} alt={user.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />;
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
      {(user.name || user.email)[0].toUpperCase()}
    </div>
  );
}

const EVENT_META: Record<ActivityEvent["type"], { icon: React.ElementType; color: string; label: string }> = {
  signup:   { icon: UserPlus,  color: "#34d399", label: "New signup" },
  generate: { icon: Sparkles,  color: "#a78bfa", label: "Page generated" },
  publish:  { icon: Globe,     color: "#22d3ee", label: "Page published" },
};

function eventDescription(event: ActivityEvent): string {
  try {
    const meta = event.metadata ? JSON.parse(event.metadata) : {};
    if (event.type === "generate" && meta.title) return `Generated "${meta.title}"`;
    if (event.type === "publish" && meta.title) return `Published "${meta.title}"`;
  } catch { /* ignore */ }
  return EVENT_META[event.type].label;
}

/* ─── Activity Feed ───────────────────────────────────────────── */

function ActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [spinning, setSpinning] = useState(false);

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setSpinning(true);
    try {
      const res = await fetch("/api/admin/activity?limit=60");
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events ?? []);
        setLastRefreshed(new Date());
      }
    } finally {
      setLoading(false);
      if (showSpinner) setSpinning(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(() => load(), 30_000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <div className="rounded-2xl overflow-hidden mt-6"
      style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-violet-400" />
          Activity
          <span className="text-xs text-muted-foreground font-normal ml-1">(latest 60)</span>
        </h2>
        <div className="flex items-center gap-3">
          {lastRefreshed && (
            <span className="text-[11px] text-muted-foreground hidden sm:block">
              Updated {timeAgo(lastRefreshed)}
            </span>
          )}
          <button
            onClick={() => load(true)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white transition-colors hover:bg-white/5"
            title="Refresh">
            <RefreshCw className={`w-3.5 h-3.5 ${spinning ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground text-sm">No activity yet</p>
      ) : (
        <div className="divide-y divide-white/[0.04]">
          {events.map((event, i) => {
            const meta = EVENT_META[event.type];
            const Icon = meta.icon;
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.015 }}
                className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                {/* Icon */}
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${meta.color}15`, border: `1px solid ${meta.color}25` }}>
                  <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                </div>
                {/* Description */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{eventDescription(event)}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {event.userName || event.userEmail}
                  </p>
                </div>
                {/* Badge + time */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded font-medium"
                    style={{ color: meta.color, background: `${meta.color}15`, border: `1px solid ${meta.color}20` }}>
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                    {timeAgo(new Date(event.createdAt))}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Grant Modal ─────────────────────────────────────────────── */

const QUICK_AMOUNTS = [5, 10, 25, 50];

function GrantModal({
  user,
  onClose,
  onGranted,
}: {
  user: UserRow;
  onClose: () => void;
  onGranted: (userId: string, newCredits: number) => void;
}) {
  const [amount, setAmount] = useState(10);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  const effectiveAmount = custom !== "" ? parseInt(custom, 10) : amount;
  const valid = Number.isInteger(effectiveAmount) && effectiveAmount >= 1 && effectiveAmount <= 1000;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleGrant = async () => {
    if (!valid || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/grant-credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, amount: effectiveAmount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      onGranted(user.id, data.credits);
      toast.success(`Granted ${effectiveAmount} credits to ${user.name || user.email}. New balance: ${data.credits}`);
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to grant credits");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={overlayRef}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        onClick={(e) => e.target === overlayRef.current && onClose()}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-sm rounded-2xl p-6"
          style={{ background: "#0f0f14", border: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <h3 className="text-white font-semibold text-base">Grant Credits</h3>
              <p className="text-muted-foreground text-xs mt-0.5 truncate max-w-[200px]">
                {user.name || user.email}
              </p>
            </div>
            <button onClick={onClose}
              className="text-muted-foreground hover:text-white transition-colors p-1 -mt-1 -mr-1 rounded-lg hover:bg-white/5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between mb-4 px-3 py-2.5 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <span className="text-xs text-muted-foreground">Current balance</span>
            <span className="flex items-center gap-1 text-sm font-bold text-cyan-300">
              <Zap className="w-3.5 h-3.5" />{user.credits} credits
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-2">Quick amounts</p>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {QUICK_AMOUNTS.map((q) => (
              <button key={q}
                onClick={() => { setAmount(q); setCustom(""); }}
                className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                  custom === "" && amount === q ? "text-white" : "text-muted-foreground hover:text-white"
                }`}
                style={{
                  background: custom === "" && amount === q
                    ? "linear-gradient(135deg,rgba(124,58,237,0.4),rgba(8,145,178,0.4))"
                    : "rgba(255,255,255,0.04)",
                  border: `1px solid ${custom === "" && amount === q ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.08)"}`,
                }}>+{q}</button>
            ))}
          </div>
          <div className="relative mb-5">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">Custom</span>
            <input type="number" min={1} max={1000} value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Enter amount…"
              className="w-full pl-16 pr-3 py-2.5 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500/50"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }} />
          </div>
          {valid && (
            <p className="text-[11px] text-muted-foreground mb-4 text-center">
              New balance after grant:{" "}
              <span className="text-cyan-300 font-semibold">{user.credits + effectiveAmount} credits</span>
            </p>
          )}
          <div className="flex gap-2">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-white transition-colors"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
              Cancel
            </button>
            <button onClick={handleGrant} disabled={!valid || loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              {loading ? "Granting…" : `Grant ${valid ? effectiveAmount : "—"}`}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Main component ──────────────────────────────────────────── */

export default function AdminClient({ adminEmail, users: initialUsers, summary: initialSummary }: {
  adminEmail: string;
  users: UserRow[];
  summary: Summary;
}) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [summary, setSummary] = useState<Summary>(initialSummary);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [grantTarget, setGrantTarget] = useState<UserRow | null>(null);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const handleGranted = (userId: string, newCredits: number) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const diff = newCredits - u.credits;
        setSummary((s) => ({ ...s, totalCreditsRemaining: s.totalCreditsRemaining + diff }));
        return { ...u, credits: newCredits };
      })
    );
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users
      .filter((u) => !q || u.email.toLowerCase().includes(q) || (u.name ?? "").toLowerCase().includes(q))
      .sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        const cmp = av instanceof Date
          ? av.getTime() - (bv as Date).getTime()
          : (av as number) - (bv as number);
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [users, search, sortKey, sortDir]);

  const SortIcon = ({ k }: { k: SortKey }) => sortKey !== k ? null : (
    sortDir === "asc" ? <ChevronUp className="w-3 h-3 ml-1 inline" /> : <ChevronDown className="w-3 h-3 ml-1 inline" />
  );

  const statCards = [
    { icon: Users,    label: "Total users",       value: fmt(summary.totalUsers),             color: "#a78bfa" },
    { icon: FileCode2,label: "Pages generated",   value: fmt(summary.totalPages),             color: "#34d399" },
    { icon: Globe,    label: "Published pages",   value: fmt(summary.totalPublished),         color: "#22d3ee" },
    { icon: Eye,      label: "Total views",       value: fmt(summary.totalViews),             color: "#f59e0b" },
    { icon: Zap,      label: "Credits remaining", value: fmt(summary.totalCreditsRemaining),  color: "#f472b6" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {grantTarget && (
        <GrantModal user={grantTarget} onClose={() => setGrantTarget(null)} onGranted={handleGranted} />
      )}

      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard"
              className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-white">PageForge Admin</span>
                <span className="ml-2 text-[10px] text-violet-400 border border-violet-500/30 bg-violet-500/10 rounded px-1.5 py-0.5">
                  ADMIN
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/search"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-white transition-colors hover:bg-white/5"
              style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
              <Search className="w-3 h-3" />
              <span className="hidden sm:inline">Search</span>
            </Link>
            <span className="text-xs text-muted-foreground hidden md:block">{adminEmail}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Overview</h1>
          <p className="text-muted-foreground mt-1 text-sm">Platform-wide stats across all users</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
          {statCards.map((stat, i) => (
            <motion.div key={stat.label}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="rounded-xl p-4 flex flex-col gap-2"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `${stat.color}18`, border: `1px solid ${stat.color}30` }}>
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-2xl font-black text-white leading-none">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Users table */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/5">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              Users
              <span className="text-xs text-muted-foreground font-normal ml-1">({filtered.length})</span>
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users…"
                className="pl-8 pr-3 py-1.5 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500/40 w-48"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {([
                    { label: "User",      key: null },
                    { label: "Joined",    key: "createdAt" as SortKey },
                    { label: "Credits",   key: "credits" as SortKey },
                    { label: "Pages",     key: "projectCount" as SortKey },
                    { label: "Published", key: "publishedCount" as SortKey },
                    { label: "Views",     key: "totalViews" as SortKey },
                    { label: "Stripe",    key: null },
                    { label: "",          key: null },
                  ] as const).map((col, i) => (
                    <th key={i}
                      onClick={() => col.key && handleSort(col.key)}
                      className={`text-left px-5 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap ${col.key ? "cursor-pointer hover:text-white transition-colors select-none" : ""}`}>
                      {col.label}
                      {col.key && <SortIcon k={col.key} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-muted-foreground text-sm">No users found</td>
                  </tr>
                ) : (
                  filtered.map((u, i) => (
                    <motion.tr key={u.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar user={u} />
                          <Link href={`/admin/users/${u.id}`} className="min-w-0 group/link">
                            <p className="text-white text-xs font-medium truncate max-w-[140px] group-hover/link:text-violet-300 transition-colors">{u.name || "—"}</p>
                            <p className="text-muted-foreground text-[11px] truncate max-w-[140px]">{u.email}</p>
                          </Link>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {timeAgo(new Date(u.createdAt))}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.credits === 0 ? "text-red-400 bg-red-500/10" :
                          u.credits <= 2  ? "text-amber-400 bg-amber-500/10" :
                          "text-cyan-300 bg-cyan-500/10"
                        }`}>
                          <Zap className="w-2.5 h-2.5" />{u.credits}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-white font-medium">{fmt(u.projectCount)}</td>
                      <td className="px-5 py-3">
                        {u.publishedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {u.publishedCount}
                          </span>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                      <td className="px-5 py-3 text-xs text-white">{fmt(u.totalViews)}</td>
                      <td className="px-5 py-3">
                        {u.stripeCustomerId ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-violet-400">
                            <CreditCard className="w-3 h-3" />Customer
                          </span>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                      <td className="px-5 py-3">
                        <button onClick={() => setGrantTarget(u)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-violet-300 hover:text-white"
                          style={{ background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)" }}>
                          <Plus className="w-3 h-3" />Grant
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity feed */}
        <ActivityFeed />
      </main>
    </div>
  );
}
