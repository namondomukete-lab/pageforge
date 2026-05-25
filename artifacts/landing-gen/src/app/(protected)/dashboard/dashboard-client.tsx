"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Plus, LogOut, Globe, Clock, Trash2, ExternalLink,
  Loader2, X, ChevronRight, Wand2, Eye, TrendingUp, BarChart2,
  Zap, CreditCard, Check, ShoppingCart,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";
import type { Project } from "@workspace/db";
import type { User } from "better-auth";
import { timeAgo } from "@/lib/utils";
import Sparkline from "@/components/sparkline";
import { CREDIT_PACKAGES } from "@/lib/stripe";

/* ─── helpers ────────────────────────────────────────────── */
function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function ViewBadge({ total, data }: { total: number; data: number[] }) {
  const trend = data.length >= 2 ? data[data.length - 1] - data[data.length - 2] : 0;
  return (
    <div className="flex items-center gap-2">
      <Sparkline data={data} width={72} height={24} />
      <div className="text-right">
        <div className="text-xs font-semibold text-white leading-none">{fmt(total)}</div>
        <div className={`text-[10px] leading-none mt-0.5 ${trend > 0 ? "text-emerald-400" : trend < 0 ? "text-red-400" : "text-muted-foreground"}`}>
          {trend > 0 ? `+${trend}` : trend < 0 ? String(trend) : "–"} today
        </div>
      </div>
    </div>
  );
}

function CreditBadge({ credits }: { credits: number }) {
  const low = credits <= 1;
  const empty = credits === 0;
  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
        empty ? "text-red-400 bg-red-500/10 border border-red-500/20" :
        low   ? "text-amber-400 bg-amber-500/10 border border-amber-500/20" :
                "text-cyan-300 bg-cyan-500/10 border border-cyan-500/20"
      }`}
    >
      <Zap className="w-3 h-3" />
      {credits} credit{credits !== 1 ? "s" : ""}
    </div>
  );
}

/* ─── Buy Credits Modal ─────────────────────────────────── */
function BuyCreditsModal({
  open, onClose,
}: { open: boolean; onClose: () => void }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleBuy = async (packageId: string) => {
    setLoadingId(packageId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json() as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Failed to start checkout");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setLoadingId(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            className="w-full max-w-lg rounded-2xl p-6 shadow-2xl shadow-black/50"
            style={{ background: "hsl(240 10% 6%)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(34,211,238,0.15)", border: "1px solid rgba(34,211,238,0.25)" }}>
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Buy Credits</h2>
                  <p className="text-xs text-muted-foreground">1 credit = 1 AI-generated page</p>
                </div>
              </div>
              <button onClick={onClose} className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {CREDIT_PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => handleBuy(pkg.id)}
                  disabled={!!loadingId}
                  className="relative flex flex-col items-center p-4 rounded-xl text-center transition-all disabled:opacity-60 group"
                  style={pkg.popular ? {
                    background: "linear-gradient(135deg,rgba(124,58,237,0.15),rgba(8,145,178,0.12))",
                    border: "1px solid rgba(124,58,237,0.35)",
                    boxShadow: "0 0 20px rgba(124,58,237,0.15)",
                  } : {
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {pkg.popular && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
                      BEST VALUE
                    </div>
                  )}
                  <div className="text-2xl font-black text-white mb-0.5">{pkg.credits}</div>
                  <div className="text-[10px] text-muted-foreground mb-2">credits</div>
                  <div className={`text-base font-bold mb-1 ${pkg.popular ? "text-violet-300" : "text-white"}`}>
                    {pkg.priceDisplay}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {(pkg.price / pkg.credits / 100 * 100).toFixed(0)}¢ each
                  </div>
                  {loadingId === pkg.id ? (
                    <Loader2 className="w-4 h-4 animate-spin mt-2 text-white/60" />
                  ) : (
                    <div className="mt-2 w-full py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
                      style={pkg.popular ? { background: "linear-gradient(135deg,#7c3aed,#0891b2)" } : { background: "rgba(255,255,255,0.08)" }}>
                      Buy
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <CreditCard className="w-3 h-3" />
              Secure payment via Stripe · Credits never expire
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Main ──────────────────────────────────────────────── */
export default function DashboardClient({
  user, initialProjects, initialCredits, viewsByProject, totalViewsByProject,
}: {
  user: User;
  initialProjects: Project[];
  initialCredits: number;
  viewsByProject: Record<string, number[]>;
  totalViewsByProject: Record<string, number>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [credits, setCredits] = useState(initialCredits);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showBuyCredits, setShowBuyCredits] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalPages = projects.length;
  const publishedPages = projects.filter((p) => p.status === "published").length;
  const totalViews = Object.values(totalViewsByProject).reduce((a, b) => a + b, 0);

  // Handle Stripe redirect back
  useEffect(() => {
    const status = searchParams.get("credits");
    if (status === "success") {
      toast.success("Payment successful! Your credits have been added.");
      // Refresh credits
      fetch("/api/credits").then((r) => r.json()).then((d: { credits?: number }) => {
        if (typeof d.credits === "number") setCredits(d.credits);
      });
      router.replace("/dashboard");
    } else if (status === "cancelled") {
      toast.info("Purchase cancelled.");
      router.replace("/dashboard");
    }
  }, [searchParams, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (credits <= 0) {
      setShowNewDialog(false);
      setShowBuyCredits(true);
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) {
        const error = await res.json() as { error?: string; code?: string };
        if (error.code === "NO_CREDITS") {
          setShowNewDialog(false);
          setShowBuyCredits(true);
          setIsGenerating(false);
          return;
        }
        throw new Error(error.error || "Generation failed");
      }
      const data = await res.json() as { project: Project; creditsRemaining: number };
      setCredits(data.creditsRemaining);
      setShowNewDialog(false);
      setPrompt("");
      router.push(`/editor/${data.project.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate page");
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Project deleted");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">PageForge</span>
          </Link>

          <div className="flex items-center gap-3">
            {/* Credits pill */}
            <button onClick={() => setShowBuyCredits(true)} title="Buy more credits">
              <CreditBadge credits={credits} />
            </button>

            <div className="hidden sm:flex items-center gap-2">
              {user.image ? (
                <img src={user.image} alt={user.name ?? ""} className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
                  {(user.name ?? user.email)?.[0]?.toUpperCase()}
                </div>
              )}
              <span className="text-sm text-muted-foreground truncate max-w-[120px]">
                {user.name || user.email}
              </span>
            </div>
            <button onClick={handleSignOut}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-white transition-colors">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {totalPages === 0
                ? "Create your first AI-generated landing page"
                : `${totalPages} page${totalPages !== 1 ? "s" : ""} · ${publishedPages} live`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowBuyCredits(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all"
              style={{ background: "rgba(34,211,238,0.06)", border: "1px solid rgba(34,211,238,0.2)", color: "#22d3ee" }}>
              <ShoppingCart className="w-4 h-4" />
              Buy credits
            </button>
            <button
              onClick={() => credits > 0 ? setShowNewDialog(true) : setShowBuyCredits(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-sm w-full sm:w-auto justify-center transition-all"
              style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)", boxShadow: "0 4px 24px rgba(124,58,237,0.3)" }}>
              <Plus className="w-4 h-4" />
              New page
            </button>
          </div>
        </div>

        {/* No credits banner */}
        {credits === 0 && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 px-4 py-3 rounded-xl flex items-center justify-between gap-4"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <div className="flex items-center gap-2 text-sm text-red-300">
              <Zap className="w-4 h-4 flex-shrink-0" />
              <span>You've used all your free credits. Purchase more to keep building pages.</span>
            </div>
            <button onClick={() => setShowBuyCredits(true)}
              className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
              style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
              Buy credits
            </button>
          </motion.div>
        )}

        {/* Stats bar */}
        {totalPages > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-4 mb-8">
            {[
              { icon: BarChart2, label: "Total pages", value: fmt(totalPages), color: "#a78bfa" },
              { icon: Globe, label: "Published", value: fmt(publishedPages), color: "#34d399" },
              { icon: Eye, label: "Total views", value: fmt(totalViews), color: "#22d3ee" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl px-5 py-4 flex items-center gap-3"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${stat.color}18`, border: `1px solid ${stat.color}30` }}>
                  <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="text-xl font-bold text-white leading-none">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Projects grid */}
        {projects.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
              <Wand2 className="w-10 h-10 text-violet-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No pages yet</h2>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-sm">
              Describe your idea and let Gemini AI build a complete landing page in seconds.
            </p>
            <button
              onClick={() => credits > 0 ? setShowNewDialog(true) : setShowBuyCredits(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all"
              style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)", boxShadow: "0 4px 24px rgba(124,58,237,0.3)" }}>
              <Sparkles className="w-4 h-4" />
              Generate my first page
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence>
              {projects.map((project, i) => {
                const views7d = viewsByProject[project.id] ?? Array(7).fill(0);
                const totalV = totalViewsByProject[project.id] ?? 0;
                const isPublished = project.status === "published";
                return (
                  <motion.div key={project.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                    className="rounded-2xl overflow-hidden flex flex-col group"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    {/* Preview header */}
                    <div className="relative h-36 flex items-center justify-center overflow-hidden"
                      style={{ background: "linear-gradient(135deg,rgba(124,58,237,0.12),rgba(8,145,178,0.08))" }}>
                      <div className="absolute inset-0 flex items-center justify-center opacity-10">
                        <div className="w-16 h-16 rounded-full border-2 border-violet-400" />
                      </div>
                      <p className="relative text-xs text-muted-foreground px-5 text-center line-clamp-3 leading-relaxed">
                        {project.prompt}
                      </p>
                      {isPublished && (
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium text-emerald-300"
                          style={{ background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.25)" }}>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Live
                        </div>
                      )}
                      {isPublished && (
                        <div className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg"
                          style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          <ViewBadge total={totalV} data={views7d} />
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-semibold text-white text-sm mb-1 truncate">{project.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {timeAgo(new Date(project.createdAt))}
                        </span>
                        {isPublished && totalV > 0 && (
                          <span className="flex items-center gap-1 text-cyan-400/80">
                            <Eye className="w-3 h-3" />
                            {fmt(totalV)} view{totalV !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>

                      {isPublished && (
                        <div className="rounded-lg px-3 py-2 mb-3 flex items-center justify-between"
                          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                          <div>
                            <p className="text-[10px] text-muted-foreground mb-1 flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" /> Last 7 days
                            </p>
                            <p className="text-xs font-semibold text-white">
                              {fmt(views7d.reduce((a, b) => a + b, 0))} views
                            </p>
                          </div>
                          <Sparkline data={views7d} width={80} height={28} color="#22d3ee" fillColor="rgba(34,211,238,0.1)" />
                        </div>
                      )}

                      <div className="flex items-center gap-2 mt-auto">
                        <Link href={`/editor/${project.id}`}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-white transition-all"
                          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.09)")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}>
                          Edit <ChevronRight className="w-3 h-3" />
                        </Link>
                        {isPublished && project.publishedSlug && (
                          <Link href={`/p/${project.publishedSlug}`} target="_blank"
                            className="flex items-center justify-center p-2 rounded-lg text-emerald-400 transition-all"
                            style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}
                            title="View live page">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button onClick={() => handleDelete(project.id)} disabled={deletingId === project.id}
                          className="flex items-center justify-center p-2 rounded-lg text-red-400 disabled:opacity-40"
                          style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.12)" }}
                          title="Delete">
                          {deletingId === project.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Generate dialog */}
      <AnimatePresence>
        {showNewDialog && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget && !isGenerating) setShowNewDialog(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="w-full max-w-lg rounded-2xl p-6 shadow-2xl shadow-black/50"
              style={{ background: "hsl(240 10% 6%)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.3)" }}>
                    <Sparkles className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Generate with AI</h2>
                    <p className="text-xs text-muted-foreground">Powered by Gemini 2.0 Flash · Uses 1 credit</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditBadge credits={credits} />
                  {!isGenerating && (
                    <button onClick={() => setShowNewDialog(false)}
                      className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs font-medium text-white/70 mb-2 block">Describe your landing page</label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && e.metaKey) handleGenerate(); }}
                  placeholder="e.g. A project management SaaS called 'TaskFlow' for freelancers. Dark theme, minimalist, emphasise speed and simplicity..."
                  disabled={isGenerating} rows={5}
                  className="w-full px-3.5 py-3 rounded-xl text-white text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40 resize-none disabled:opacity-50 transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }} />
                <p className="text-[11px] text-muted-foreground mt-1.5">The more detail you give, the better the result. ⌘↵ to generate.</p>
              </div>

              <button onClick={handleGenerate} disabled={!prompt.trim() || isGenerating}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)", boxShadow: "0 4px 24px rgba(124,58,237,0.3)" }}>
                {isGenerating ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Generating your page…</>
                ) : (
                  <><Wand2 className="w-4 h-4" /> Generate page</>
                )}
              </button>

              {isGenerating && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 p-3 rounded-xl overflow-hidden"
                  style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)" }}>
                  <p className="text-xs text-violet-300 text-center mb-2">AI is crafting your landing page — usually takes 15–30 seconds…</p>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <motion.div className="h-full rounded-full"
                      style={{ background: "linear-gradient(to right,#7c3aed,#0891b2)" }}
                      initial={{ width: "0%" }} animate={{ width: "90%" }} transition={{ duration: 25, ease: "easeOut" }} />
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buy Credits modal */}
      <BuyCreditsModal open={showBuyCredits} onClose={() => setShowBuyCredits(false)} />
    </div>
  );
}
