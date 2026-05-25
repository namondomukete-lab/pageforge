"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  LogOut,
  Globe,
  Clock,
  Trash2,
  ExternalLink,
  Loader2,
  FileCode2,
  X,
  ChevronRight,
  Wand2,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";
import type { Project } from "@workspace/db";
import type { User } from "better-auth";
import { timeAgo } from "@/lib/utils";

export default function DashboardClient({
  user,
  initialProjects,
}: {
  user: User;
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const error = await res.json() as { error?: string };
        throw new Error(error.error || "Generation failed");
      }

      const data = await res.json() as { project: Project };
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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">PageForge</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name ?? ""}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                  {(user.name ?? user.email)?.[0]?.toUpperCase()}
                </div>
              )}
              <span className="text-sm text-muted-foreground">{user.name || user.email}</span>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Your pages
            </h1>
            <p className="text-muted-foreground mt-1">
              {projects.length === 0
                ? "Create your first AI-generated landing page"
                : `${projects.length} project${projects.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <button
            onClick={() => setShowNewDialog(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            New page
          </button>
        </div>

        {/* Projects grid */}
        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <div className="w-20 h-20 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-6">
              <Wand2 className="w-10 h-10 text-violet-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              No pages yet
            </h2>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              Describe your idea and let AI build a complete landing page in seconds.
            </p>
            <button
              onClick={() => setShowNewDialog(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20"
            >
              <Sparkles className="w-4 h-4" />
              Generate my first page
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence>
              {projects.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl overflow-hidden group"
                >
                  {/* Preview area */}
                  <div className="h-40 bg-gradient-to-br from-violet-900/30 to-cyan-900/20 border-b border-border/40 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                      <FileCode2 className="w-16 h-16 text-violet-400" />
                    </div>
                    <div className="relative text-center px-4">
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {project.prompt}
                      </p>
                    </div>
                    {project.status === "published" && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-2 py-0.5 text-xs text-emerald-400">
                        <Globe className="w-3 h-3" />
                        Live
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-white text-sm mb-1 truncate">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
                      <Clock className="w-3 h-3" />
                      {timeAgo(new Date(project.createdAt))}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/editor/${project.id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 glass glass-hover rounded-lg text-xs font-medium text-white transition-all"
                      >
                        Edit
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                      {project.status === "published" && project.publishedSlug && (
                        <Link
                          href={`/p/${project.publishedSlug}`}
                          target="_blank"
                          className="flex items-center justify-center p-2 glass glass-hover rounded-lg text-emerald-400 transition-all"
                          title="View published page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      <button
                        onClick={() => handleDelete(project.id)}
                        disabled={deletingId === project.id}
                        className="flex items-center justify-center p-2 glass glass-hover rounded-lg text-red-400 transition-all disabled:opacity-50"
                        title="Delete project"
                      >
                        {deletingId === project.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* New Project Dialog */}
      <AnimatePresence>
        {showNewDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isGenerating) setShowNewDialog(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="w-full max-w-lg glass rounded-2xl p-6 shadow-2xl shadow-black/50"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Generate with AI</h2>
                    <p className="text-xs text-muted-foreground">Powered by Gemini</p>
                  </div>
                </div>
                {!isGenerating && (
                  <button
                    onClick={() => setShowNewDialog(false)}
                    className="text-muted-foreground hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="mb-5">
                <label className="text-sm font-medium text-white/80 mb-2 block">
                  Describe your landing page
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A SaaS product for project management targeting small teams. The product is called 'TaskFlow' and focuses on simplicity and speed..."
                  disabled={isGenerating}
                  rows={5}
                  className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all text-sm resize-none disabled:opacity-50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Be descriptive — mention your product name, target audience, key features, and desired tone.
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating your page...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Generate page
                  </>
                )}
              </button>

              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 p-3 bg-violet-500/10 border border-violet-500/20 rounded-lg"
                >
                  <p className="text-xs text-violet-300 text-center">
                    AI is crafting your landing page. This usually takes 15–30 seconds...
                  </p>
                  <div className="mt-2 h-1 bg-border rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: "90%" }}
                      transition={{ duration: 25, ease: "easeOut" }}
                    />
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
