"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ArrowLeft, Shield, Zap, FileCode2,
  Globe, UserCheck, CreditCard, Clock, Loader2,
  Sparkles,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";

type UserResult = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  createdAt: string;
  credits: number | null;
  stripeCustomerId: string | null;
  projectCount: number;
  publishedCount: number;
};

function fmt(n: number) {
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function UserAvatar({ user }: { user: UserResult }) {
  if (user.image)
    return <img src={user.image} alt={user.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />;
  return (
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
      {(user.name || user.email)[0].toUpperCase()}
    </div>
  );
}

function UserCard({ user, index }: { user: UserResult; index: number }) {
  const credits = user.credits ?? 0;
  const creditColor = credits === 0 ? "#f87171" : credits <= 2 ? "#fbbf24" : "#22d3ee";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}>
      <Link href={`/admin/users/${user.id}`}
        className="block rounded-xl p-4 transition-all hover:scale-[1.01]"
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.border = "1px solid rgba(124,58,237,0.35)";
          (e.currentTarget as HTMLElement).style.background = "rgba(124,58,237,0.06)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.border = "1px solid rgba(255,255,255,0.07)";
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
        }}>
        {/* Top row: avatar + name + badges */}
        <div className="flex items-start gap-3">
          <UserAvatar user={user} />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <p className="text-sm font-semibold text-white truncate max-w-[160px]">
                {user.name || "—"}
              </p>
              {user.emailVerified && (
                <span className="inline-flex items-center gap-0.5 text-[9px] px-1 py-0.5 rounded font-medium text-emerald-400"
                  style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
                  <UserCheck className="w-2 h-2" />Verified
                </span>
              )}
              {user.stripeCustomerId && (
                <span className="inline-flex items-center gap-0.5 text-[9px] px-1 py-0.5 rounded font-medium text-violet-400"
                  style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
                  <CreditCard className="w-2 h-2" />Stripe
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/[0.05]">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{ color: creditColor, background: `${creditColor}15` }}>
            <Zap className="w-2.5 h-2.5" />{credits}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <FileCode2 className="w-3 h-3" />{fmt(user.projectCount)}
          </span>
          {user.publishedCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-emerald-400">
              <Globe className="w-3 h-3" />{user.publishedCount}
            </span>
          )}
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground ml-auto">
            <Clock className="w-3 h-3" />{timeAgo(new Date(user.createdAt))}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function SearchClient() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserResult[]>([]);
  const [isRecent, setIsRecent] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchResults = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.users ?? []);
        setIsRecent(data.isRecent ?? false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Load recent users on mount
  useEffect(() => {
    fetchResults("");
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [fetchResults]);

  // Debounce search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchResults(query), 280);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, fetchResults]);

  const sectionLabel = query.length >= 1
    ? `${loading ? "Searching…" : `${results.length} result${results.length !== 1 ? "s" : ""} for`} "${query}"`
    : isRecent ? "Recently joined" : "";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <Link href="/admin"
            className="text-muted-foreground hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5 flex-shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}>
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          {/* Inline search bar in header */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email…"
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500/50 transition-all"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground animate-spin" />
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

        {/* Empty query — hint */}
        <AnimatePresence>
          {query.length === 0 && !loading && results.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center py-16">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
                <Sparkles className="w-6 h-6 text-violet-400" />
              </div>
              <p className="text-white font-medium">Search users</p>
              <p className="text-muted-foreground text-sm mt-1">Start typing a name or email address</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Section label */}
        {(results.length > 0 || (query.length >= 1 && !loading)) && (
          <motion.p
            key={sectionLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-muted-foreground mb-4 font-medium">
            {sectionLabel}
          </motion.p>
        )}

        {/* No results */}
        <AnimatePresence>
          {!loading && query.length >= 1 && results.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-center py-16">
              <p className="text-white font-medium">No users found</p>
              <p className="text-muted-foreground text-sm mt-1">
                Try a different name or email address
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results grid */}
        {results.length > 0 && (
          <motion.div
            key={query}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {results.map((u, i) => (
              <UserCard key={u.id} user={u} index={i} />
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
