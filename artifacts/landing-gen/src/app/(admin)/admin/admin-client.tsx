"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles, Users, Globe, Eye, Zap, CreditCard,
  Search, ChevronUp, ChevronDown, Shield,
  TrendingUp, FileCode2, ArrowLeft,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";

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

type SortKey = keyof Pick<UserRow, "createdAt" | "credits" | "projectCount" | "publishedCount" | "totalViews">;

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function Avatar({ user }: { user: UserRow }) {
  if (user.image) {
    return <img src={user.image} alt={user.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />;
  }
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
      {(user.name || user.email)[0].toUpperCase()}
    </div>
  );
}

export default function AdminClient({ adminEmail, users, summary }: {
  adminEmail: string;
  users: UserRow[];
  summary: Summary;
}) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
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
    { icon: Users, label: "Total users", value: fmt(summary.totalUsers), color: "#a78bfa" },
    { icon: FileCode2, label: "Pages generated", value: fmt(summary.totalPages), color: "#34d399" },
    { icon: Globe, label: "Published pages", value: fmt(summary.totalPublished), color: "#22d3ee" },
    { icon: Eye, label: "Total views", value: fmt(summary.totalViews), color: "#f59e0b" },
    { icon: Zap, label: "Credits remaining", value: fmt(summary.totalCreditsRemaining), color: "#f472b6" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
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
          <span className="text-xs text-muted-foreground hidden sm:block">{adminEmail}</span>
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
          {/* Table header */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/5">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              Users
              <span className="text-xs text-muted-foreground font-normal ml-1">({filtered.length})</span>
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users…"
                className="pl-8 pr-3 py-1.5 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500/40 w-48"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {[
                    { label: "User", key: null },
                    { label: "Joined", key: "createdAt" as SortKey },
                    { label: "Credits", key: "credits" as SortKey },
                    { label: "Pages", key: "projectCount" as SortKey },
                    { label: "Published", key: "publishedCount" as SortKey },
                    { label: "Views", key: "totalViews" as SortKey },
                    { label: "Stripe", key: null },
                  ].map((col) => (
                    <th key={col.label}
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
                    <td colSpan={7} className="text-center py-12 text-muted-foreground text-sm">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filtered.map((u, i) => (
                    <motion.tr key={u.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="border-b border-white/4 hover:bg-white/2 transition-colors">
                      {/* User */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar user={u} />
                          <div className="min-w-0">
                            <p className="text-white text-xs font-medium truncate max-w-[140px]">{u.name || "—"}</p>
                            <p className="text-muted-foreground text-[11px] truncate max-w-[140px]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      {/* Joined */}
                      <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {timeAgo(new Date(u.createdAt))}
                      </td>
                      {/* Credits */}
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.credits === 0 ? "text-red-400 bg-red-500/10" :
                          u.credits <= 2 ? "text-amber-400 bg-amber-500/10" :
                          "text-cyan-300 bg-cyan-500/10"
                        }`}>
                          <Zap className="w-2.5 h-2.5" />
                          {u.credits}
                        </span>
                      </td>
                      {/* Pages */}
                      <td className="px-5 py-3 text-xs text-white font-medium">{fmt(u.projectCount)}</td>
                      {/* Published */}
                      <td className="px-5 py-3">
                        {u.publishedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {u.publishedCount}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      {/* Views */}
                      <td className="px-5 py-3 text-xs text-white">{fmt(u.totalViews)}</td>
                      {/* Stripe */}
                      <td className="px-5 py-3">
                        {u.stripeCustomerId ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-violet-400">
                            <CreditCard className="w-3 h-3" />
                            Customer
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
