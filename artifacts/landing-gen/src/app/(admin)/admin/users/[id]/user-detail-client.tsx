"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, Shield, Globe, Eye, Zap, FileCode2,
  UserCheck, CreditCard, Activity, Sparkles, UserPlus,
  ExternalLink, Clock, Calendar,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";

/* ─── Types ──────────────────────────────────────────────────── */

type TargetUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  createdAt: Date;
};

type ProjectRow = {
  id: string;
  title: string;
  prompt: string;
  status: string;
  publishedSlug: string | null;
  createdAt: Date;
  updatedAt: Date;
  totalViews: number;
};

type ActivityRow = {
  id: string;
  type: "signup" | "generate" | "publish";
  metadata: string | null;
  createdAt: Date;
};

type Stats = {
  totalProjects: number;
  publishedCount: number;
  totalViews: number;
  credits: number;
};

/* ─── Helpers ─────────────────────────────────────────────────── */

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

const EVENT_META: Record<ActivityRow["type"], { icon: React.ElementType; color: string; label: string; desc: (meta: Record<string, string>) => string }> = {
  signup:   { icon: UserPlus,  color: "#34d399", label: "Signed up",       desc: ()       => "Created their account" },
  generate: { icon: Sparkles,  color: "#a78bfa", label: "Generated page",  desc: (m)      => m.title ? `Generated "${m.title}"` : "Generated a landing page" },
  publish:  { icon: Globe,     color: "#22d3ee", label: "Published page",  desc: (m)      => m.title ? `Published "${m.title}"` : "Published a landing page" },
};

function parseMeta(raw: string | null): Record<string, string> {
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

function UserAvatar({ user, size = "lg" }: { user: TargetUser; size?: "sm" | "lg" }) {
  const dim = size === "lg" ? "w-16 h-16 text-2xl" : "w-9 h-9 text-sm";
  if (user.image)
    return <img src={user.image} alt={user.name} className={`${dim} rounded-full object-cover flex-shrink-0`} />;
  return (
    <div className={`${dim} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}
      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
      {(user.name || user.email)[0].toUpperCase()}
    </div>
  );
}

/* ─── Main ────────────────────────────────────────────────────── */

export default function UserDetailClient({
  targetUser,
  credits,
  stripeCustomerId,
  projects,
  activity,
  stats,
}: {
  targetUser: TargetUser;
  credits: number;
  stripeCustomerId: string | null;
  projects: ProjectRow[];
  activity: ActivityRow[];
  stats: Stats;
}) {
  const statCards = [
    { icon: Zap,       label: "Credits",       value: fmt(stats.credits),        color: credits === 0 ? "#f87171" : credits <= 2 ? "#fbbf24" : "#22d3ee" },
    { icon: FileCode2, label: "Pages",          value: fmt(stats.totalProjects),  color: "#a78bfa" },
    { icon: Globe,     label: "Published",      value: fmt(stats.publishedCount), color: "#34d399" },
    { icon: Eye,       label: "Total views",    value: fmt(stats.totalViews),     color: "#f59e0b" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin"
              className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white hidden sm:block">PageForge Admin</span>
              <span className="text-muted-foreground hidden sm:block">/</span>
              <span className="text-sm text-muted-foreground truncate max-w-[180px]">{targetUser.name || targetUser.email}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

        {/* Profile card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6"
          style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <UserAvatar user={targetUser} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-white">{targetUser.name || "—"}</h1>
                {targetUser.emailVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium text-emerald-400"
                    style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
                    <UserCheck className="w-2.5 h-2.5" />Verified
                  </span>
                )}
                {stripeCustomerId && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium text-violet-400"
                    style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
                    <CreditCard className="w-2.5 h-2.5" />Stripe customer
                  </span>
                )}
              </div>
              <p className="text-muted-foreground text-sm">{targetUser.email}</p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Joined {timeAgo(new Date(targetUser.createdAt))}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(targetUser.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                </span>
              </div>
            </div>
          </div>

          {/* Stat strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {statCards.map((s, i) => (
              <motion.div key={s.label}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}
                className="rounded-xl p-3 flex items-center gap-3"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${s.color}18`, border: `1px solid ${s.color}28` }}>
                  <s.icon className="w-3.5 h-3.5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-base font-black text-white leading-none">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Projects — 3 cols */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="lg:col-span-3 rounded-2xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-violet-400" />
              <h2 className="font-semibold text-white text-sm">
                Projects
                <span className="text-muted-foreground font-normal ml-1.5 text-xs">({projects.length})</span>
              </h2>
            </div>
            {projects.length === 0 ? (
              <p className="text-center py-12 text-muted-foreground text-sm">No projects yet</p>
            ) : (
              <div className="divide-y divide-white/[0.04]">
                {projects.map((p, i) => (
                  <motion.div key={p.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.025 }}
                    className="px-5 py-3.5 flex items-start gap-3 hover:bg-white/[0.02] transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm text-white font-medium truncate max-w-[200px]">{p.title}</p>
                        {p.status === "published" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded text-emerald-400 font-medium"
                            style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
                            <span className="w-1 h-1 rounded-full bg-emerald-400" />Live
                          </span>
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded text-muted-foreground"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{fmt(p.totalViews)} views</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(new Date(p.createdAt))}</span>
                      </div>
                    </div>
                    {p.publishedSlug && (
                      <a href={`/p/${p.publishedSlug}`} target="_blank" rel="noopener noreferrer"
                        className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-cyan-300 transition-colors hover:bg-white/5"
                        title="View published page">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Activity timeline — 2 cols */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="lg:col-span-2 rounded-2xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-400" />
              <h2 className="font-semibold text-white text-sm">
                Timeline
                <span className="text-muted-foreground font-normal ml-1.5 text-xs">({activity.length})</span>
              </h2>
            </div>
            {activity.length === 0 ? (
              <p className="text-center py-12 text-muted-foreground text-sm">No events yet</p>
            ) : (
              <div className="p-4 space-y-1">
                {activity.map((event, i) => {
                  const meta = EVENT_META[event.type];
                  const Icon = meta.icon;
                  const parsed = parseMeta(event.metadata);
                  return (
                    <motion.div key={event.id}
                      initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.02 }}
                      className="flex gap-3 group">
                      {/* Timeline line */}
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ background: `${meta.color}15`, border: `1px solid ${meta.color}25` }}>
                          <Icon className="w-3 h-3" style={{ color: meta.color }} />
                        </div>
                        {i < activity.length - 1 && (
                          <div className="w-px flex-1 mt-1 mb-1" style={{ background: "rgba(255,255,255,0.05)" }} />
                        )}
                      </div>
                      {/* Content */}
                      <div className="pb-3 flex-1 min-w-0">
                        <p className="text-xs text-white">{meta.desc(parsed)}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {timeAgo(new Date(event.createdAt))}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
