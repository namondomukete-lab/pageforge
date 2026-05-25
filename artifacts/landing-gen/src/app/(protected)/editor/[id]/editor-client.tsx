"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Save, Globe, ArrowLeft, Eye, Code2, Columns2,
  Loader2, Copy, Check, ExternalLink, Share2, CheckCircle2,
  RefreshCw, Wand2, Send, X, ChevronDown, RotateCcw,
  MessageSquarePlus,
} from "lucide-react";
import { useEditorStore } from "@/store/editor";
import { toast } from "sonner";
import type { Project } from "@workspace/db";

/* ─── types ── */
interface AiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  htmlSnapshot?: string;
}

const QUICK_PROMPTS = [
  "Make the color scheme dark with purple accents",
  "Add a pricing section with Free and Pro tiers",
  "Change the hero headline to be more compelling",
  "Add a FAQ section at the bottom",
  "Make the CTA button larger and more prominent",
  "Add customer logo strip below the hero",
  "Change the font to something more modern",
  "Add a video embed placeholder in the hero",
];

/* ─── component ── */
export default function EditorClient({ project }: { project: Project }) {
  const {
    html, title, isDirty, isSaving, isPublishing, viewMode, publishedSlug,
    setHtml, setTitle, setIsSaving, setIsPublishing, setViewMode, setPublishedSlug,
    init, markSaved,
  } = useEditorStore();

  const previewRef = useRef<HTMLIFrameElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [showPublishedBanner, setShowPublishedBanner] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // AI panel state
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiInstruction, setAiInstruction] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [htmlHistory, setHtmlHistory] = useState<string[]>([]);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);

  useEffect(() => {
    init({
      html: project.htmlContent,
      title: project.title,
      publishedSlug: project.publishedSlug ?? null,
    });
    setHtmlHistory([project.htmlContent]);
  }, [project, init]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  /* ── auto-save ── */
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
    saveTimerRef.current = setTimeout(() => autoSave(newHtml, title), 1500);
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => autoSave(html, newTitle), 1500);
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

  /* ── AI refine ── */
  const handleRefine = useCallback(async (instruction: string) => {
    if (!instruction.trim() || isRefining) return;

    const userMsg: AiMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: instruction,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setAiInstruction("");
    setIsRefining(true);
    setShowQuickPrompts(false);

    try {
      const res = await fetch(`/api/refine/${project.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction, currentHtml: html }),
      });

      if (!res.ok) {
        const err = await res.json() as { error?: string };
        throw new Error(err.error ?? "Refine failed");
      }

      const data = await res.json() as { html: string };
      const newHtml = data.html;

      // Save snapshot for undo
      setHtmlHistory((prev) => [...prev, newHtml]);
      setHtml(newHtml);
      markSaved();

      const aiMsg: AiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: "Done! I've updated your page based on your instruction. You can see the changes in the preview.",
        timestamp: new Date(),
        htmlSnapshot: newHtml,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const aiMsg: AiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: `Sorry, I couldn't apply that change: ${err instanceof Error ? err.message : "Unknown error"}. Please try rephrasing your instruction.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      toast.error("AI refine failed");
    } finally {
      setIsRefining(false);
    }
  }, [html, isRefining, project.id, setHtml, markSaved]);

  const handleUndo = () => {
    if (htmlHistory.length <= 1) {
      toast("Nothing to undo");
      return;
    }
    const prev = htmlHistory[htmlHistory.length - 2];
    setHtmlHistory((h) => h.slice(0, -1));
    setHtml(prev);
    autoSave(prev, title);
    toast.success("Undone!");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleRefine(aiInstruction);
    }
  };

  /* ── layout widths ── */
  const editorWidth = aiPanelOpen
    ? viewMode === "split" ? "w-[calc(50%-180px)]" : viewMode === "code" ? "w-[calc(100%-360px)]" : "w-0"
    : viewMode === "split" ? "w-1/2" : viewMode === "code" ? "w-full" : "w-0";

  const previewWidth = aiPanelOpen
    ? viewMode === "split" ? "w-[calc(50%-180px)]" : viewMode === "preview" ? "w-[calc(100%-360px)]" : "w-0"
    : viewMode === "split" ? "w-1/2" : viewMode === "preview" ? "w-full" : "w-0";

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">

      {/* ── Toolbar ── */}
      <header className="border-b border-border/40 bg-background/90 backdrop-blur-xl flex-shrink-0 z-40">
        <div className="h-14 px-3 flex items-center gap-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-white transition-colors text-sm px-2 py-1.5 rounded-lg hover:bg-white/5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:block">Back</span>
          </Link>

          <div className="w-px h-5 bg-border" />

          <div className="flex items-center gap-1.5 flex-1 min-w-0 px-1">
            <Sparkles className="w-4 h-4 text-violet-400 flex-shrink-0" />
            <input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-transparent focus:border-violet-500/50 transition-colors w-full max-w-xs"
              placeholder="Page title"
            />
          </div>

          {/* View mode */}
          <div className="hidden sm:flex items-center bg-secondary/50 rounded-lg p-1 gap-0.5">
            {([
              { mode: "code" as const, icon: Code2, label: "Code" },
              { mode: "split" as const, icon: Columns2, label: "Split" },
              { mode: "preview" as const, icon: Eye, label: "Preview" },
            ] as const).map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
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

          <div className="w-px h-5 bg-border" />

          {/* AI Edit button */}
          <button
            onClick={() => setAiPanelOpen((o) => !o)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              aiPanelOpen
                ? "bg-violet-600 text-white shadow shadow-violet-500/30"
                : "text-violet-300 hover:text-white border border-violet-500/30 hover:border-violet-500/60 bg-violet-500/10 hover:bg-violet-500/20"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span className="hidden sm:block">AI Edit</span>
          </button>

          <div className="flex items-center gap-1.5 ml-auto">
            {/* Save status */}
            <div className="hidden sm:flex items-center text-xs">
              {isSaving ? (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving
                </span>
              ) : isDirty ? (
                <button
                  onClick={handleManualSave}
                  className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
                >
                  <Save className="w-3 h-3" />
                  Save
                </button>
              ) : (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  Saved
                </span>
              )}
            </div>

            {htmlHistory.length > 1 && (
              <button
                onClick={handleUndo}
                title="Undo last AI change"
                className="p-1.5 text-muted-foreground hover:text-white transition-colors rounded-lg hover:bg-white/5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}

            {publishedSlug && (
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-lg border border-border/60 hover:border-border transition-all bg-secondary/30 hover:bg-secondary/60"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Share"}
              </button>
            )}

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg text-white transition-all disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg,#7c3aed,#0891b2)",
                boxShadow: "0 0 16px rgba(124,58,237,0.3)",
              }}
            >
              {isPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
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
              <div className="flex items-center gap-2 text-emerald-400 text-sm flex-wrap">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span className="font-medium">Published!</span>
                <Link href={`/p/${publishedSlug}`} target="_blank"
                  className="underline hover:text-emerald-300 flex items-center gap-1 text-xs">
                  /p/{publishedSlug}
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <button onClick={handleCopyLink}
                className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy link
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile view switcher */}
      <div className="sm:hidden flex items-center border-b border-border/40 bg-background flex-shrink-0">
        {([
          { mode: "code" as const, icon: Code2, label: "Code" },
          { mode: "split" as const, icon: Columns2, label: "Split" },
          { mode: "preview" as const, icon: Eye, label: "Preview" },
        ] as const).map(({ mode, icon: Icon, label }) => (
          <button key={mode} onClick={() => setViewMode(mode)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-all ${
              viewMode === mode ? "text-violet-400 border-b-2 border-violet-500" : "text-muted-foreground"
            }`}>
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Main area ── */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* Code pane */}
        <AnimatePresence initial={false}>
          {(viewMode === "code" || viewMode === "split") && (
            <motion.div
              key="code"
              initial={{ width: 0 }}
              animate={{ width: undefined }}
              className={`flex flex-col overflow-hidden border-r border-border/40 transition-all duration-200 ${editorWidth}`}
            >
              <div className="px-4 py-2 bg-[#0a0a12] border-b border-border/40 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Code2 className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-mono">index.html</span>
                </div>
                <button
                  onClick={() => handleHtmlChange(html)}
                  title="Format / refresh"
                  className="text-muted-foreground hover:text-white transition-colors"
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
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview pane */}
        <AnimatePresence initial={false}>
          {(viewMode === "preview" || viewMode === "split") && (
            <motion.div
              key="preview"
              className={`flex flex-col overflow-hidden bg-white transition-all duration-200 ${previewWidth}`}
            >
              <div className="px-4 py-2 bg-card/50 border-b border-border/40 flex items-center gap-2 flex-shrink-0">
                <div className="flex gap-1.5">
                  {["#ef4444", "#f59e0b", "#22c55e"].map((c, i) => (
                    <div key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: c, opacity: 0.7 }} />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">Preview</span>
                {isRefining && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="ml-auto flex items-center gap-1.5 text-xs text-violet-400"
                  >
                    <Loader2 className="w-3 h-3 animate-spin" />
                    AI updating...
                  </motion.div>
                )}
              </div>
              <iframe
                ref={previewRef}
                srcDoc={html}
                sandbox="allow-scripts allow-same-origin"
                className="flex-1 w-full border-none"
                title="Preview"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── AI Panel ── */}
        <AnimatePresence>
          {aiPanelOpen && (
            <motion.div
              key="ai-panel"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex-shrink-0 flex flex-col border-l border-border/40 overflow-hidden"
              style={{ background: "hsl(240 10% 4.5%)" }}
            >
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-md flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}
                  >
                    <Wand2 className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">AI Editor</p>
                    <p className="text-muted-foreground text-xs">Powered by Gemini</p>
                  </div>
                </div>
                <button
                  onClick={() => setAiPanelOpen(false)}
                  className="p-1.5 text-muted-foreground hover:text-white transition-colors rounded-lg hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages + quick prompts */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Welcome message */}
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-6"
                  >
                    <div
                      className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                      style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.25)" }}
                    >
                      <MessageSquarePlus className="w-6 h-6 text-violet-400" />
                    </div>
                    <p className="text-white font-semibold text-sm mb-1">Ask AI to edit your page</p>
                    <p className="text-muted-foreground text-xs leading-relaxed max-w-[240px] mx-auto">
                      Describe any change — colors, copy, sections, layout — and Gemini will update the HTML for you.
                    </p>
                  </motion.div>
                )}

                {/* Chat messages */}
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    {msg.role === "assistant" && (
                      <div
                        className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5"
                        style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[240px] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "rounded-tr-sm text-white"
                          : "rounded-tl-sm text-white/90"
                      }`}
                      style={
                        msg.role === "user"
                          ? { background: "rgba(124,58,237,0.3)", border: "1px solid rgba(124,58,237,0.4)" }
                          : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }
                      }
                    >
                      {msg.text}
                      {msg.role === "assistant" && msg.htmlSnapshot && (
                        <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5 text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          <span className="text-xs">Page updated</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Thinking indicator */}
                {isRefining && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2.5"
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}
                    >
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    </div>
                    <div
                      className="rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      {[0, 0.15, 0.3].map((delay, i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-violet-400"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Quick prompts */}
              <AnimatePresence>
                {showQuickPrompts && messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-border/40 overflow-hidden"
                  >
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-muted-foreground">Quick edits</p>
                        <button
                          onClick={() => setShowQuickPrompts(false)}
                          className="text-muted-foreground hover:text-white transition-colors"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_PROMPTS.slice(0, 6).map((prompt) => (
                          <button
                            key={prompt}
                            onClick={() => handleRefine(prompt)}
                            disabled={isRefining}
                            className="text-xs px-2.5 py-1.5 rounded-lg transition-all disabled:opacity-50 text-violet-300 hover:text-white"
                            style={{
                              background: "rgba(124,58,237,0.1)",
                              border: "1px solid rgba(124,58,237,0.2)",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(124,58,237,0.2)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(124,58,237,0.1)"; }}
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Input */}
              <div className="p-3 border-t border-border/40 flex-shrink-0">
                <div
                  className="rounded-xl overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <textarea
                    value={aiInstruction}
                    onChange={(e) => setAiInstruction(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe what to change… (⌘↵ to send)"
                    disabled={isRefining}
                    rows={3}
                    className="w-full bg-transparent text-white text-xs leading-relaxed px-3 pt-3 resize-none focus:outline-none placeholder:text-muted-foreground disabled:opacity-50"
                  />
                  <div className="flex items-center justify-between px-3 pb-2">
                    <span className="text-xs text-muted-foreground">⌘↵ to send</span>
                    <button
                      onClick={() => handleRefine(aiInstruction)}
                      disabled={!aiInstruction.trim() || isRefining}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg,#7c3aed,#0891b2)" }}
                    >
                      {isRefining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      {isRefining ? "Working…" : "Send"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
