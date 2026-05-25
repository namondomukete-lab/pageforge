"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Sparkles, Zap, Globe, Edit3, ArrowRight, CheckCircle2,
  Star, Code2, Palette, Smartphone, Play, ChevronRight,
  MousePointer2, Layers, Lock, Check,
} from "lucide-react";

/* ─── data ─────────────────────────────────────────────────── */

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Generation",
    desc: "Describe your product in plain English. Gemini AI writes complete, polished HTML in under 30 seconds.",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.08)",
    border: "rgba(167,139,250,0.15)",
  },
  {
    icon: Edit3,
    title: "Live Visual Editor",
    desc: "Edit raw HTML with a split-pane live preview. Every keystroke reflects instantly on your page.",
    color: "#22d3ee",
    bg: "rgba(34,211,238,0.08)",
    border: "rgba(34,211,238,0.15)",
  },
  {
    icon: Globe,
    title: "One-Click Publish",
    desc: "Hit publish and get a shareable link instantly. Share it with clients, investors, or the world.",
    color: "#34d399",
    bg: "rgba(52,211,153,0.08)",
    border: "rgba(52,211,153,0.15)",
  },
  {
    icon: Smartphone,
    title: "Mobile-First Output",
    desc: "Every generated page is fully responsive — pixel-perfect on phones, tablets, and desktops.",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.08)",
    border: "rgba(251,191,36,0.15)",
  },
  {
    icon: Palette,
    title: "Brand-Matched Design",
    desc: "Mention your colors and vibe. The AI adapts the palette, typography, and tone to match your brand.",
    color: "#f472b6",
    bg: "rgba(244,114,182,0.08)",
    border: "rgba(244,114,182,0.15)",
  },
  {
    icon: Code2,
    title: "Clean Export",
    desc: "No frameworks, no bloat. Export pure HTML/CSS that loads in milliseconds anywhere.",
    color: "#60a5fa",
    bg: "rgba(96,165,250,0.08)",
    border: "rgba(96,165,250,0.15)",
  },
];

const steps = [
  {
    num: "01",
    title: "Describe your idea",
    desc: "Tell the AI your product name, audience, key features, and the feeling you want to convey.",
    detail: "The more detail you give, the better the result.",
    icon: MousePointer2,
  },
  {
    num: "02",
    title: "AI builds the page",
    desc: "Gemini creates a complete landing page — hero, features, testimonials, CTA, and more.",
    detail: "Usually ready in under 30 seconds.",
    icon: Sparkles,
  },
  {
    num: "03",
    title: "Edit & publish",
    desc: "Tweak anything in the live editor, then publish to get your unique shareable link.",
    detail: "Zero setup. No domain needed.",
    icon: Globe,
  },
];

const testimonials = [
  {
    quote: "I pitched my startup with a PageForge page before we even had a product. The AI nailed the design — investors loved it.",
    author: "Marcus Chen",
    role: "Founder @ Flowbit",
    avatar: "MC",
    stars: 5,
    gradient: "from-violet-500 to-purple-600",
  },
  {
    quote: "My agency used to spend 2 days on landing page drafts. Now I show clients a working page in our first call.",
    author: "Sofia Reyes",
    role: "Creative Director",
    avatar: "SR",
    stars: 5,
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    quote: "Shipped a product hunt page in 20 minutes. The copy was better than anything I could have written myself.",
    author: "James Wright",
    role: "Indie Hacker",
    avatar: "JW",
    stars: 5,
    gradient: "from-emerald-500 to-teal-600",
  },
];

const stats = [
  { value: 12000, suffix: "+", label: "Pages generated" },
  { value: 4800, suffix: "+", label: "Happy builders" },
  { value: 30, suffix: "s", label: "Avg. generation time" },
  { value: 99, suffix: "%", label: "Uptime" },
];

/* ─── animated counter ─────────────────────────────────────── */
function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { duration: 1600, bounce: 0 });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString() + suffix);

  useEffect(() => {
    if (inView) motionVal.set(value);
  }, [inView, motionVal, value]);

  return <motion.span ref={ref}>{display}</motion.span>;
}

/* ─── floating orb ─────────────────────────────────────────── */
function FloatingOrb({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
      animate={{ y: [-20, 20, -20], opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

/* ─── hero mock preview ─────────────────────────────────────── */
function HeroPreview() {
  const lines = [
    { w: "60%", color: "#a78bfa", h: "10px" },
    { w: "40%", color: "#64748b", h: "7px" },
    { w: "80%", color: "#334155", h: "7px" },
    { w: "70%", color: "#334155", h: "7px" },
    { w: "50%", color: "#334155", h: "7px" },
  ];
  const cards = ["#7c3aed22", "#0e7490aa", "#06423533"];
  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden border shadow-2xl"
      style={{
        background: "hsl(240 10% 5%)",
        borderColor: "rgba(255,255,255,0.08)",
        boxShadow: "0 40px 120px rgba(124,58,237,0.25), 0 0 0 1px rgba(255,255,255,0.05)",
      }}
    >
      {/* Browser chrome */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)", background: "hsl(240 10% 4%)" }}
      >
        <div className="flex gap-1.5">
          {["#ef4444", "#f59e0b", "#22c55e"].map((c, i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: c, opacity: 0.6 }} />
          ))}
        </div>
        <div
          className="flex-1 rounded-md text-xs px-3 py-1 text-center mx-4"
          style={{ background: "rgba(255,255,255,0.04)", color: "#64748b" }}
        >
          pageforge.app/p/my-saas-landing
        </div>
      </div>

      {/* Fake page content */}
      <div className="p-6 space-y-4">
        {/* Hero section sim */}
        <div className="space-y-2">
          {lines.map((l, i) => (
            <motion.div
              key={i}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: l.w, opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.12, duration: 0.5, ease: "easeOut" }}
              className="rounded-full"
              style={{ height: l.h, background: l.color }}
            />
          ))}
        </div>

        {/* Feature cards sim */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          {cards.map((bg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.15 }}
              className="rounded-xl p-3 border"
              style={{ background: bg, borderColor: "rgba(255,255,255,0.06)", height: 56 }}
            />
          ))}
        </div>

        {/* CTA button sim */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.7 }}
          className="mx-auto rounded-xl px-6 py-2.5 w-fit text-xs font-semibold"
          style={{
            background: "linear-gradient(135deg, #7c3aed, #0891b2)",
            color: "white",
          }}
        >
          Get started free →
        </motion.div>
      </div>

      {/* Typing indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs"
        style={{
          background: "rgba(124,58,237,0.2)",
          border: "1px solid rgba(124,58,237,0.3)",
          color: "#a78bfa",
        }}
      >
        <motion.div
          className="w-1.5 h-1.5 rounded-full bg-violet-400"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
        AI generating...
      </motion.div>
    </div>
  );
}

/* ─── main ─────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* ── Nav ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          borderBottom: navScrolled ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent",
          backdropFilter: navScrolled ? "blur(20px)" : "none",
          background: navScrolled ? "rgba(9,9,19,0.85)" : "transparent",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
              style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)" }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white">PageForge</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm" style={{ color: "hsl(240 5% 55%)" }}>
            {["Features", "How it works", "Testimonials"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                className="hover:text-white transition-colors duration-200"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="hidden sm:block text-sm transition-colors duration-200 hover:text-white"
              style={{ color: "hsl(240 5% 55%)" }}
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="text-sm font-semibold text-white px-4 py-2 rounded-lg transition-all duration-200"
              style={{
                background: "linear-gradient(135deg, #7c3aed, #0891b2)",
                boxShadow: "0 0 20px rgba(124,58,237,0.35)",
              }}
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 pb-8 px-4 overflow-hidden">
        {/* Ambient background */}
        <FloatingOrb className="top-[10%] left-[15%] w-[500px] h-[500px]" style={{ background: "rgba(124,58,237,0.12)" }} />
        <FloatingOrb className="top-[20%] right-[10%] w-[400px] h-[400px]" delay={2} style={{ background: "rgba(8,145,178,0.1)" }} />
        <FloatingOrb className="bottom-[10%] left-[30%] w-[350px] h-[350px]" delay={4} style={{ background: "rgba(124,58,237,0.08)" }} />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative max-w-6xl w-full mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left — copy */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 mb-6 rounded-full border px-4 py-1.5 text-sm font-medium"
              style={{
                borderColor: "rgba(167,139,250,0.3)",
                background: "rgba(167,139,250,0.08)",
                color: "#a78bfa",
              }}
            >
              <Zap className="w-3.5 h-3.5" />
              Powered by Gemini 2.0 Flash
            </motion.div>

            <motion.h1
              initial="hidden" animate="visible" variants={fadeUp}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.06] tracking-tight mb-6"
            >
              <span className="text-white block">Turn a prompt</span>
              <span className="text-white block">into a stunning</span>
              <span
                className="block"
                style={{
                  background: "linear-gradient(to right, #a78bfa, #818cf8, #22d3ee)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                landing page
              </span>
            </motion.h1>

            <motion.p
              initial="hidden" animate="visible" variants={fadeUp}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-lg leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0"
              style={{ color: "hsl(240 5% 55%)" }}
            >
              Describe your business and watch AI generate a complete, fully responsive
              landing page — hero, features, testimonials, and CTA — in seconds.
            </motion.p>

            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
            >
              <Link
                href="/sign-up"
                className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-white font-bold text-base transition-all duration-200"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #0891b2 100%)",
                  boxShadow: "0 8px 40px rgba(124,58,237,0.35)",
                }}
              >
                Build my page — free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold text-base transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.07)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
              >
                <Play className="w-3.5 h-3.5" />
                See how it works
              </a>
            </motion.div>

            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-8 justify-center lg:justify-start text-sm"
              style={{ color: "hsl(240 5% 55%)" }}
            >
              {["Free to start", "No credit card", "Publish in 60 seconds"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right — preview mock */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full max-w-lg lg:max-w-none"
          >
            <div
              className="relative"
              style={{ perspective: "1200px" }}
            >
              <motion.div
                animate={{ rotateY: [-1, 1, -1], rotateX: [1, -1, 1] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              >
                <HeroPreview />
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ color: "hsl(240 5% 40%)" }}
        >
          <span className="text-xs">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-5 h-8 rounded-full border flex items-start justify-center pt-1.5"
            style={{ borderColor: "rgba(255,255,255,0.1)" }}
          >
            <div className="w-1 h-2 rounded-full" style={{ background: "rgba(167,139,250,0.5)" }} />
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 px-4 border-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={fadeUp} transition={{ delay: i * 0.08 }}
              className="text-center"
            >
              <div
                className="text-4xl font-black mb-1 tabular-nums"
                style={{
                  background: "linear-gradient(to right, #a78bfa, #22d3ee)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                <Counter value={s.value} suffix={s.suffix} />
              </div>
              <div className="text-sm" style={{ color: "hsl(240 5% 55%)" }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-28 px-4 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingOrb className="top-1/2 right-0 w-[500px] h-[500px]" delay={1} style={{ background: "rgba(8,145,178,0.06)" }} />
        </div>
        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} className="text-center mb-16"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium mb-4"
              style={{ borderColor: "rgba(34,211,238,0.25)", background: "rgba(34,211,238,0.06)", color: "#67e8f9" }}
            >
              <Layers className="w-3.5 h-3.5" />
              Everything you need
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Designed for speed,{" "}
              <span style={{ background: "linear-gradient(to right,#a78bfa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                built for results
              </span>
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: "hsl(240 5% 55%)" }}>
              From AI generation to publishing, every tool is crafted to get you
              from idea to live page as fast as possible.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} transition={{ delay: i * 0.07 }}
                className="relative rounded-2xl p-6 overflow-hidden group cursor-default transition-all duration-300"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid rgba(255,255,255,0.06)`,
                  backdropFilter: "blur(8px)",
                }}
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
              >
                {/* Hover glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                  style={{ background: f.bg }}
                />
                <div className="relative">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: f.bg, border: `1px solid ${f.border}` }}
                  >
                    <f.icon className="w-5 h-5" style={{ color: f.color }} />
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "hsl(240 5% 55%)" }}>{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-28 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(124,58,237,0.07) 0%, transparent 70%)",
            }}
          />
        </div>
        <div className="max-w-5xl mx-auto relative">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} className="text-center mb-20"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium mb-4"
              style={{ borderColor: "rgba(167,139,250,0.25)", background: "rgba(167,139,250,0.06)", color: "#a78bfa" }}
            >
              <Play className="w-3.5 h-3.5" />
              Simple process
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Launch in{" "}
              <span style={{ background: "linear-gradient(to right,#a78bfa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                three steps
              </span>
            </h2>
            <p className="text-lg" style={{ color: "hsl(240 5% 55%)" }}>
              No design skills. No code. Just describe and ship.
            </p>
          </motion.div>

          {/* Steps */}
          <div className="relative">
            {/* Connector line */}
            <div
              className="hidden lg:block absolute top-10 left-[calc(16.66%+20px)] right-[calc(16.66%+20px)] h-px"
              style={{ background: "linear-gradient(to right, rgba(124,58,237,0.4), rgba(8,145,178,0.4))" }}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {steps.map((s, i) => (
                <motion.div
                  key={s.num}
                  initial="hidden" whileInView="visible" viewport={{ once: true }}
                  variants={fadeUp} transition={{ delay: i * 0.12 }}
                  className="flex flex-col items-center lg:items-start text-center lg:text-left gap-4"
                >
                  <div className="relative">
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center"
                      style={{
                        background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(8,145,178,0.2))",
                        border: "1px solid rgba(124,58,237,0.2)",
                      }}
                    >
                      <span
                        className="text-3xl font-black"
                        style={{
                          background: "linear-gradient(to right, #a78bfa, #22d3ee)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                        }}
                      >
                        {s.num}
                      </span>
                    </div>
                    {/* Step icon badge */}
                    <div
                      className="absolute -bottom-2 -right-2 w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: "hsl(240 10% 6%)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      <s.icon className="w-3.5 h-3.5" style={{ color: "#a78bfa" }} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                    <p className="text-sm leading-relaxed mb-1" style={{ color: "hsl(240 5% 55%)" }}>{s.desc}</p>
                    <p className="text-xs font-medium" style={{ color: "#a78bfa" }}>{s.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Demo prompt box */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} transition={{ delay: 0.3 }}
            className="mt-20 rounded-2xl overflow-hidden"
            style={{
              border: "1px solid rgba(124,58,237,0.2)",
              background: "rgba(124,58,237,0.05)",
            }}
          >
            <div
              className="flex items-center gap-2 px-5 py-3 border-b text-xs"
              style={{ borderColor: "rgba(124,58,237,0.15)", color: "#a78bfa" }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Example prompt
            </div>
            <div className="px-5 py-4">
              <p className="text-sm leading-relaxed" style={{ color: "hsl(240 5% 70%)" }}>
                <span className="text-white font-medium">"</span>
                Build a landing page for <span className="text-violet-300 font-medium">TaskFlow</span>, a minimalist project management app for
                freelancers. Emphasize speed, simplicity, and a clean dark aesthetic.
                Include a pricing section with a free tier and a Pro plan at $12/mo.
                <span className="text-white font-medium">"</span>
              </p>
            </div>
            <div
              className="flex items-center justify-between px-5 py-3 border-t text-xs"
              style={{ borderColor: "rgba(124,58,237,0.15)", color: "hsl(240 5% 45%)" }}
            >
              <span>→ Gemini generates a complete page in ~20 seconds</span>
              <Link
                href="/sign-up"
                className="flex items-center gap-1 font-semibold transition-colors"
                style={{ color: "#a78bfa" }}
              >
                Try it free
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} className="text-center mb-16"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium mb-4"
              style={{ borderColor: "rgba(251,191,36,0.25)", background: "rgba(251,191,36,0.06)", color: "#fcd34d" }}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              Loved by builders
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Real people,{" "}
              <span style={{ background: "linear-gradient(to right,#a78bfa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                real results
              </span>
            </h2>
            <p className="text-lg" style={{ color: "hsl(240 5% 55%)" }}>
              Thousands of founders, freelancers, and makers ship faster with PageForge.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.author}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} transition={{ delay: i * 0.1 }}
                className="flex flex-col gap-5 rounded-2xl p-6 transition-all duration-300 group"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "hsl(0 0% 85%)" }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 bg-gradient-to-br ${t.gradient}`}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.author}</p>
                    <p className="text-xs" style={{ color: "hsl(240 5% 50%)" }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security note ── */}
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl px-6 py-5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
              style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}
            >
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-white font-semibold text-sm">Secure & private by default</p>
              <p className="text-xs mt-0.5" style={{ color: "hsl(240 5% 55%)" }}>
                Your pages and prompts are private until you choose to publish. Sign in with Google, GitHub, or email.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-28 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <FloatingOrb className="bottom-0 left-1/4 w-[500px] h-[500px]" delay={3} style={{ background: "rgba(124,58,237,0.07)" }} />
        </div>
        <div className="max-w-5xl mx-auto relative">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} className="text-center mb-16"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium mb-4"
              style={{ borderColor: "rgba(52,211,153,0.25)", background: "rgba(52,211,153,0.06)", color: "#6ee7b7" }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Simple pricing
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Start free,{" "}
              <span style={{ background: "linear-gradient(to right,#a78bfa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                scale when ready
              </span>
            </h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: "hsl(240 5% 55%)" }}>
              No surprise fees. No credit card required to start. Upgrade only when you need more.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Free */}
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={fadeUp} transition={{ delay: 0.05 }}
              className="rounded-2xl p-8 flex flex-col gap-6"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "hsl(240 5% 55%)" }}>Free</p>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black text-white">$0</span>
                  <span className="text-sm pb-2" style={{ color: "hsl(240 5% 55%)" }}>/month</span>
                </div>
                <p className="text-sm mt-2" style={{ color: "hsl(240 5% 50%)" }}>
                  Everything you need to get started and ship your first page.
                </p>
              </div>

              <ul className="flex flex-col gap-3 flex-1">
                {[
                  "3 landing pages",
                  "AI generation with Gemini",
                  "Live HTML editor",
                  "Free publish & shareable link",
                  "Mobile responsive output",
                  "Community support",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm" style={{ color: "hsl(0 0% 80%)" }}>
                    <Check className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-up"
                className="block text-center py-3 rounded-xl font-semibold text-sm transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "white",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.09)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
              >
                Get started free
              </Link>
            </motion.div>

            {/* Pro */}
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={fadeUp} transition={{ delay: 0.12 }}
              className="rounded-2xl p-8 flex flex-col gap-6 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(8,145,178,0.1) 100%)",
                border: "1px solid rgba(124,58,237,0.35)",
                boxShadow: "0 0 50px rgba(124,58,237,0.12)",
              }}
            >
              {/* Recommended badge */}
              <div
                className="absolute top-0 right-6 px-3 py-1 rounded-b-xl text-xs font-bold"
                style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)", color: "white" }}
              >
                Most popular
              </div>

              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "#a78bfa" }}>Pro</p>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black text-white">$12</span>
                  <span className="text-sm pb-2" style={{ color: "hsl(240 5% 55%)" }}>/month</span>
                </div>
                <p className="text-sm mt-2" style={{ color: "hsl(240 5% 55%)" }}>
                  For builders, freelancers, and teams who ship pages regularly.
                </p>
              </div>

              <ul className="flex flex-col gap-3 flex-1">
                {[
                  "Unlimited landing pages",
                  "Priority AI generation",
                  "AI-powered editing & refine",
                  "Custom domain publishing",
                  "Remove PageForge branding",
                  "Page analytics & views",
                  "Export clean HTML/CSS",
                  "Priority support",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm" style={{ color: "hsl(0 0% 90%)" }}>
                    <Check className="w-4 h-4 flex-shrink-0 text-violet-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-up"
                className="block text-center py-3 rounded-xl font-bold text-sm text-white transition-all duration-200"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #0891b2 100%)",
                  boxShadow: "0 6px 30px rgba(124,58,237,0.35)",
                }}
              >
                Start Pro free for 14 days
              </Link>
            </motion.div>
          </div>

          {/* Comparison note */}
          <motion.p
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} transition={{ delay: 0.2 }}
            className="text-center text-sm mt-8"
            style={{ color: "hsl(240 5% 45%)" }}
          >
            All plans include SSL, global CDN, and instant deploys. No setup required.
          </motion.p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-28 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(124,58,237,0.12) 0%, transparent 70%)",
            }}
          />
        </div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }}
          variants={fadeUp}
          className="relative max-w-3xl mx-auto text-center"
        >
          <div
            className="rounded-3xl px-8 sm:px-16 py-16 overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
              boxShadow: "0 0 80px rgba(124,58,237,0.15)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(ellipse 80% 80% at 50% 0%, rgba(124,58,237,0.1), transparent)",
              }}
            />
            <div className="relative">
              <div
                className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)", boxShadow: "0 0 40px rgba(124,58,237,0.4)" }}
              >
                <Sparkles className="w-8 h-8 text-white" />
              </div>

              <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
                Your next landing page<br />
                <span style={{ background: "linear-gradient(to right,#a78bfa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  starts with one prompt
                </span>
              </h2>

              <p className="text-lg mb-8 max-w-xl mx-auto" style={{ color: "hsl(240 5% 55%)" }}>
                Free to start. No credit card required. Your first page is ready in under a minute.
              </p>

              <Link
                href="/sign-up"
                className="group inline-flex items-center gap-2.5 px-10 py-4 rounded-xl text-white font-bold text-lg transition-all duration-200"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #0891b2 100%)",
                  boxShadow: "0 12px 50px rgba(124,58,237,0.4)",
                }}
              >
                Create your first page
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <div className="flex items-center justify-center gap-6 mt-8 text-sm flex-wrap" style={{ color: "hsl(240 5% 50%)" }}>
                {["Google & GitHub OAuth", "Cancel anytime", "Publish unlimited pages"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t px-4 py-10" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)" }}
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-white">PageForge</span>
          </Link>

          <div className="flex items-center gap-6 text-xs" style={{ color: "hsl(240 5% 45%)" }}>
            <Link href="/sign-in" className="hover:text-white transition-colors">Sign in</Link>
            <Link href="/sign-up" className="hover:text-white transition-colors">Get started</Link>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
          </div>

          <p className="text-xs" style={{ color: "hsl(240 5% 40%)" }}>
            &copy; {new Date().getFullYear()} PageForge. Powered by Gemini AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
