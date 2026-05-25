"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Save,
  Globe,
  ArrowLeft,
  Eye,
  Code2,
  Columns2,
  Loader2,
  Copy,
  Check,
  ExternalLink,
  Share2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useEditorStore } from "@/store/editor";
import { toast } from "sonner";
import type { Project } from "@workspace/db";

export default function EditorClient({ project }: { project: Project }) {
  const router = useRouter();
  const {
    html, title, isDirty, isSaving, isPublishing, viewMode, publishedSlug,
    setHtml, setTitle, setIsSaving, setIsPublishing, setViewMode, setPublishedSlug,
    init, markSaved,
  } = useEditorStore();

  const previewRef = useRef<HTMLIFrameElement>(null);
  const [copied, setCopied] = useState(false);
  const [showPublishedBanner, setShowPublishedBanner] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    init({
      html: project.htmlContent,
      title: project.title,
      publishedSlug: project.publishedSlug ?? null,
    });
  }, [project, init]);

  // Auto-save with debounce
  const autoSave = useCallback(async (htmlToSave: string, titleToSave: string) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ htmlContent: htmlToSave, title: titleToSave }),
      });
      if (!res.ok) throw new Error("Save failed");
      markSaved();
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  }, [project.id, setIsSaving, markSaved]);

  const handleHtmlChange = (newHtml: string) => {
    setHtml(newHtml);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      autoSave(newHtml, title);
    }, 1500);
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      autoSave(html, newTitle);
    }, 1500);
  };

  const handleManualSave = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await autoSave(html, title);
    toast.success("Saved!");
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const res = await fetch(`/api/publish/${project.id}`, { method: "POST" });
      if (!res.ok) throw new Error("Publish failed");
      const data = await res.json() as { slug: string };
      setPublishedSlug(data.slug);
      setShowPublishedBanner(true);
      setTimeout(() => setShowPublishedBanner(false), 8000);
    } catch {
      toast.error("Failed to publish page");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyLink = async () => {
    if (!publishedSlug) return;
    const url = `${window.location.origin}/p/${publishedSlug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied!");
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Toolbar */}
      <header className="border-b border-border/40 bg-background/90 backdrop-blur-xl flex-shrink-0 z-40">
        <div className="h-14 px-4 flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-white transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:block">Dashboard</span>
          </Link>

          <div className="w-px h-5 bg-border mx-1" />

          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <Sparkles className="w-4 h-4 text-violet-400 flex-shrink-0" />
            <input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-transparent focus:border-violet-500/50 transition-colors w-full max-w-xs truncate"
              placeholder="Page title"
            />
          </div>

          {/* View mode toggle */}
          <div className="hidden sm:flex items-center glass rounded-lg p-1 gap-1">
            {[
              { mode: "code" as const, icon: Code2, label: "Code" },
              { mode: "split" as const, icon: Columns2, label: "Split" },
              { mode: "preview" as const, icon: Eye, label: "Preview" },
            ].map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                title={label}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  viewMode === mode
                    ? "bg-violet-600 text-white shadow"
                    : "text-muted-foreground hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:block">{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Save indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs">
              {isSaving ? (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving...
                </span>
              ) : isDirty ? (
                <button
                  onClick={handleManualSave}
                  className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
                >
                  <Save className="w-3 h-3" />
                  Unsaved
                </button>
              ) : (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  Saved
                </span>
              )}
            </div>

            {publishedSlug && (
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 glass glass-hover rounded-lg text-xs font-medium text-white transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Share"}
              </button>
            )}

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-semibold rounded-lg transition-all disabled:opacity-60 shadow shadow-violet-500/20"
            >
              {isPublishing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Globe className="w-3.5 h-3.5" />
              )}
              {publishedSlug ? "Republish" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      {/* Published banner */}
      <AnimatePresence>
        {showPublishedBanner && publishedSlug && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-emerald-500/10 border-b border-emerald-500/20 overflow-hidden flex-shrink-0"
          >
            <div className="px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span className="font-medium">Page published!</span>
                <span className="text-emerald-400/70">Your page is now live at</span>
                <Link
                  href={`/p/${publishedSlug}`}
                  target="_blank"
                  className="underline hover:text-emerald-300 transition-colors flex items-center gap-1"
                >
                  /p/{publishedSlug}
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy link
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile view mode switcher */}
      <div className="sm:hidden flex items-center border-b border-border/40 bg-background flex-shrink-0">
        {[
          { mode: "code" as const, icon: Code2, label: "Code" },
          { mode: "split" as const, icon: Columns2, label: "Split" },
          { mode: "preview" as const, icon: Eye, label: "Preview" },
        ].map(({ mode, icon: Icon, label }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-all ${
              viewMode === mode
                ? "text-violet-400 border-b-2 border-violet-500"
                : "text-muted-foreground"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Editor/Preview area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Code editor */}
        {(viewMode === "code" || viewMode === "split") && (
          <div
            className={`flex flex-col overflow-hidden border-r border-border/40 ${
              viewMode === "split" ? "w-1/2" : "w-full"
            }`}
          >
            <div className="px-4 py-2 bg-card/50 border-b border-border/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-mono">index.html</span>
              </div>
              <button
                onClick={() => router.refresh()}
                className="text-muted-foreground hover:text-white transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            <textarea
              value={html}
              onChange={(e) => handleHtmlChange(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full bg-[#0d0d14] text-[#c9d1d9] font-mono text-xs leading-relaxed p-4 resize-none focus:outline-none focus:ring-0 selection:bg-violet-500/30"
              style={{ tabSize: 2 }}
              placeholder="Your HTML will appear here..."
            />
          </div>
        )}

        {/* Preview */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className={`flex flex-col overflow-hidden bg-white ${viewMode === "split" ? "w-1/2" : "w-full"}`}>
            <div className="px-4 py-2 bg-card/50 border-b border-border/40 flex items-center gap-2 flex-shrink-0">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-xs text-muted-foreground">Preview</span>
            </div>
            <iframe
              ref={previewRef}
              srcDoc={html}
              sandbox="allow-scripts allow-same-origin"
              className="flex-1 w-full border-none"
              title="Preview"
            />
          </div>
        )}
      </div>
    </div>
  );
}
