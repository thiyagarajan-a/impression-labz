"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";

/* ── Particle Network Background ─────────────────────────────────────────── */
function ParticleBg() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    type P = { x: number; y: number; vx: number; vy: number };
    const pts: P[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
    }));
    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > c.width) a.vx *= -1;
        if (a.y < 0 || a.y > c.height) a.vy *= -1;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 155) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(56,189,248,${0.09 * (1 - d / 155)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56,189,248,0.5)";
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0, opacity: 0.55 }}
    />
  );
}

/* ── 3D Rotating Neural Sphere ────────────────────────────────────────────── */
function NeuralSphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const S = 500;
    c.width = S; c.height = S;
    const R = 178, N = 200;
    const pts = Array.from({ length: N }, (_, i) => {
      const phi = Math.acos(1 - 2 * (i + 0.5) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
      };
    });
    let a = 0;
    const draw = () => {
      ctx.clearRect(0, 0, S, S);
      const cosY = Math.cos(a * 0.19), sinY = Math.sin(a * 0.19);
      const cosX = Math.cos(a * 0.08), sinX = Math.sin(a * 0.08);
      const proj = pts.map((p) => {
        const rx = p.x * cosY - p.z * sinY;
        const rz0 = p.x * sinY + p.z * cosY;
        const ry2 = p.y * cosX - rz0 * sinX;
        const rz2 = p.y * sinX + rz0 * cosX;
        const sc = 420 / (420 + rz2 * 90);
        return {
          px: S / 2 + rx * R * sc,
          py: S / 2 + ry2 * R * sc,
          depth: (rz2 + 1) / 2,
        };
      });
      proj.sort((a, b) => a.depth - b.depth);
      for (let i = 0; i < proj.length; i++) {
        for (let j = i + 1; j < proj.length; j++) {
          const d = Math.hypot(proj[i].px - proj[j].px, proj[i].py - proj[j].py);
          if (d < 54) {
            const alpha = (1 - d / 54) * 0.28 * Math.min(proj[i].depth, proj[j].depth);
            ctx.beginPath();
            ctx.moveTo(proj[i].px, proj[i].py);
            ctx.lineTo(proj[j].px, proj[j].py);
            ctx.strokeStyle = `rgba(56,189,248,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      for (const p of proj) {
        const r = 0.7 + p.depth * 2.4;
        ctx.beginPath();
        ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56,189,248,${0.2 + p.depth * 0.8})`;
        ctx.fill();
        if (p.depth > 0.72) {
          ctx.beginPath();
          ctx.arc(p.px, p.py, r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(139,92,246,${(p.depth - 0.72) * 0.14})`;
          ctx.fill();
        }
      }
      a += 0.01;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);
  return (
    <canvas
      ref={ref}
      className="float"
      style={{
        filter:
          "drop-shadow(0 0 50px rgba(56,189,248,0.4)) drop-shadow(0 0 120px rgba(139,92,246,0.18))",
      }}
    />
  );
}

/* ── 3D Tilt Card ─────────────────────────────────────────────────────────── */
function TiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const r = useRef<HTMLDivElement>(null);
  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = r.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 13}deg) rotateX(${-y * 13}deg) scale(1.025)`;
    el.style.boxShadow = `${-x * 24}px ${-y * 24}px 48px rgba(56,189,248,0.1), 0 0 70px rgba(56,189,248,0.04)`;
  }, []);
  const onLeave = useCallback(() => {
    const el = r.current;
    if (!el) return;
    el.style.transform = "";
    el.style.boxShadow = "";
  }, []);
  return (
    <div ref={r} onMouseMove={onMove} onMouseLeave={onLeave} className={`tilt-card ${className}`}>
      {children}
    </div>
  );
}

/* ── Animated Count Up ────────────────────────────────────────────────────── */
function CountUp({
  to,
  suffix = "",
  prefix = "",
}: {
  to: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const dur = 1800;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      setV(Math.round((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return (
    <span ref={ref}>
      {prefix}
      {v.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ── Scroll Reveal ────────────────────────────────────────────────────────── */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}

/* ── Nav ──────────────────────────────────────────────────────────────────── */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = ["Services", "Process", "Results", "Case Studies"];
  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "glass" : ""}`}
      style={{ borderBottom: scrolled ? "1px solid var(--border)" : "1px solid transparent" }}
    >
      <div className="section-shell flex items-center justify-between py-4">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white"
            style={{
              background: "linear-gradient(135deg,#38bdf8,#8b5cf6)",
              boxShadow: "0 0 20px rgba(56,189,248,0.4)",
            }}
          >
            IL
          </div>
          <span
            className="font-bold text-sm tracking-wide"
            style={{ fontFamily: "var(--font-space)" }}
          >
            Impression Labz
          </span>
        </a>
        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l}
              href={`#${l.toLowerCase().replace(" ", "-")}`}
              className="text-sm transition-colors duration-200"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--cyan)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
            >
              {l}
            </a>
          ))}
        </div>
        {/* CTAs */}
        <div className="flex items-center gap-3">
          <a
            href="#intake"
            className="hidden md:block text-sm px-5 py-2 rounded-full font-medium transition-all duration-200"
            style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--cyan)";
              e.currentTarget.style.color = "var(--cyan)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            Contact
          </a>
          <a
            href="#intake"
            className="text-sm px-5 py-2 rounded-full font-semibold text-white transition-all duration-200"
            style={{
              background: "linear-gradient(135deg,#38bdf8,#8b5cf6)",
              boxShadow: "0 0 20px rgba(56,189,248,0.3)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow = "0 0 35px rgba(56,189,248,0.55)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow = "0 0 20px rgba(56,189,248,0.3)")
            }
          >
            Get Started
          </a>
          <button className="md:hidden p-2 flex flex-col gap-1.5" onClick={() => setOpen(!open)}>
            <span className="block w-5 h-0.5 bg-current transition-all" />
            <span className="block w-5 h-0.5 bg-current transition-all" />
            <span className="block w-5 h-0.5 bg-current transition-all" />
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass md:hidden border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="section-shell py-4 flex flex-col gap-3">
              {[...links, "Contact"].map((l) => (
                <a
                  key={l}
                  href={`#${l.toLowerCase().replace(" ", "-")}`}
                  className="text-sm py-2"
                  style={{ color: "var(--text-muted)" }}
                  onClick={() => setOpen(false)}
                >
                  {l}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section
      className="relative min-h-screen flex items-center grid-bg"
      style={{ paddingTop: "6rem" }}
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 1 }}>
        <div
          className="absolute rounded-full"
          style={{
            width: 700,
            height: 700,
            top: "-20%",
            left: "-12%",
            background: "radial-gradient(circle,rgba(56,189,248,0.1) 0%,transparent 65%)",
            filter: "blur(60px)",
            animation: "float 9s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 550,
            height: 550,
            bottom: "5%",
            right: "-8%",
            background: "radial-gradient(circle,rgba(139,92,246,0.09) 0%,transparent 65%)",
            filter: "blur(60px)",
            animation: "float 11s ease-in-out infinite reverse",
          }}
        />
      </div>
      <div className="section-shell relative w-full" style={{ zIndex: 2 }}>
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center py-16">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
                style={{
                  border: "1px solid rgba(56,189,248,0.25)",
                  background: "rgba(56,189,248,0.06)",
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: "var(--cyan)",
                    boxShadow: "0 0 6px var(--cyan)",
                    animation: "gpan 2s ease-in-out infinite",
                    display: "inline-block",
                  }}
                />
                <span className="label">AI Delivery Studio · California</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="font-black leading-none mb-6"
              style={{
                fontFamily: "var(--font-space)",
                fontSize: "clamp(3rem,6vw,5rem)",
                lineHeight: 1.05,
              }}
            >
              We Build
              <br />
              <span className="gradient-text">The AI.</span>
              <br />
              You Run
              <br />
              <span style={{ color: "var(--text-muted)", fontWeight: 300 }}>The Future.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="text-lg leading-relaxed mb-8 max-w-md"
              style={{ color: "var(--text-muted)" }}
            >
              Impression Labz designs, builds, and deploys custom AI agents and automation
              systems that compound returns at every layer of your business — shipped in weeks,
              not quarters.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-wrap gap-3 mb-12"
            >
              <a
                href="#intake"
                className="px-7 py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-200"
                style={{
                  background: "linear-gradient(135deg,#38bdf8,#8b5cf6)",
                  boxShadow: "0 4px 28px rgba(56,189,248,0.38)",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow = "0 8px 44px rgba(56,189,248,0.55)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow = "0 4px 28px rgba(56,189,248,0.38)")
                }
              >
                Start a Project →
              </a>
              <a
                href="#case-studies"
                className="px-7 py-3.5 rounded-xl font-medium text-sm transition-all duration-200"
                style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--cyan)";
                  e.currentTarget.style.color = "var(--text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.color = "var(--text-muted)";
                }}
              >
                View Case Studies
              </a>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-wrap gap-8"
            >
              {[
                { to: 10, suffix: "x", label: "Avg ROI" },
                { to: 2, prefix: "$", suffix: "M+", label: "Revenue Added" },
                { to: 6, suffix: " wks", label: "Time to Deploy" },
              ].map((s, i) => (
                <div key={i}>
                  <div
                    className="text-3xl font-black mb-0.5"
                    style={{
                      fontFamily: "var(--font-space)",
                      color: "var(--cyan)",
                      textShadow: "0 0 24px rgba(56,189,248,0.45)",
                    }}
                  >
                    <CountUp to={s.to} suffix={s.suffix} prefix={s.prefix ?? ""} />
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-dim)" }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — Neural Sphere */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.2 }}
            className="flex justify-center lg:justify-end"
          >
            <NeuralSphere />
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ zIndex: 2 }}
      >
        <span className="text-xs tracking-widest" style={{ color: "var(--text-dim)" }}>
          SCROLL
        </span>
        <motion.div
          animate={{ y: [0, 9, 0] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
          className="w-px h-8 rounded-full"
          style={{ background: "linear-gradient(to bottom,var(--cyan),transparent)" }}
        />
      </motion.div>
    </section>
  );
}

/* ── Ticker ───────────────────────────────────────────────────────────────── */
const TICKER_ITEMS = [
  "AI Agents", "Process Automation", "Neural Networks", "LLM Integration",
  "RAG Systems", "Data Pipelines", "Computer Vision", "Predictive Analytics",
  "Voice AI", "Workflow Orchestration", "Multi-Agent Systems", "Edge AI",
];
function Ticker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      className="py-5 overflow-hidden"
      style={{
        borderTop: "1px solid var(--border)",
        borderBottom: "1px solid var(--border)",
        background: "rgba(56,189,248,0.02)",
      }}
    >
      <div className="flex gap-14 whitespace-nowrap marquee">
        {items.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-3 text-sm font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full inline-block flex-shrink-0"
              style={{
                background: "var(--cyan)",
                boxShadow: "0 0 6px var(--cyan)",
              }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Services ─────────────────────────────────────────────────────────────── */
const SERVICES = [
  {
    icon: "◎",
    title: "AI Agent Development",
    desc: "Custom autonomous agents that reason, plan, and execute complex multi-step tasks — fully supervised or fully autonomous.",
    badge: "Most Requested",
    color: "#38bdf8",
  },
  {
    icon: "◈",
    title: "Data Intelligence",
    desc: "ML pipelines that turn raw data into real-time predictions, segmentation, and decision-ready insights at scale.",
    badge: "High ROI",
    color: "#8b5cf6",
  },
  {
    icon: "⟁",
    title: "Process Automation",
    desc: "End-to-end workflow automation eliminating repetitive work across ops, finance, HR, legal, and customer support.",
    badge: "Fast Delivery",
    color: "#34d399",
  },
  {
    icon: "⬕",
    title: "Enterprise Integration",
    desc: "Plug AI into your existing stack — CRM, ERP, databases, APIs, and legacy systems — without ripping anything out.",
    badge: "Zero Downtime",
    color: "#f97316",
  },
  {
    icon: "⎊",
    title: "AI Strategy & Advisory",
    desc: "Audit your operations, identify leverage points, and build a sequenced AI roadmap tied directly to revenue metrics.",
    badge: "Consulting",
    color: "#f43f5e",
  },
  {
    icon: "⟐",
    title: "Rapid Prototyping",
    desc: "6-week sprint from idea to production MVP. We move fast, ship production-grade, and scale from day one.",
    badge: "6-Week Sprint",
    color: "#fbbf24",
  },
];
function Services() {
  return (
    <section
      id="services"
      style={{ paddingTop: "var(--section-space)", paddingBottom: "var(--section-space)" }}
    >
      <div className="section-shell">
        <Reveal>
          <div className="text-center mb-16">
            <div className="label mb-3">What We Build</div>
            <h2
              className="font-black leading-tight mb-4"
              style={{
                fontFamily: "var(--font-space)",
                fontSize: "clamp(2rem,4vw,3rem)",
              }}
            >
              AI Services That{" "}
              <span className="gradient-text">Scale Your Business</span>
            </h2>
            <p className="max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
              From strategy through production. Every engagement is tied to a measurable outcome
              — no fluff, no bloat.
            </p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s, i) => (
            <Reveal key={i} delay={i * 0.07}>
              <TiltCard className="glass neon-hover rounded-2xl p-7 h-full flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <span
                    className="text-4xl leading-none"
                    style={{
                      color: s.color,
                      textShadow: `0 0 20px ${s.color}80`,
                      fontFamily: "monospace",
                    }}
                  >
                    {s.icon}
                  </span>
                  <span
                    className="text-xs px-2.5 py-1 rounded-full font-semibold"
                    style={{
                      background: `${s.color}18`,
                      color: s.color,
                      border: `1px solid ${s.color}30`,
                    }}
                  >
                    {s.badge}
                  </span>
                </div>
                <h3
                  className="font-bold text-lg"
                  style={{ fontFamily: "var(--font-space)" }}
                >
                  {s.title}
                </h3>
                <p
                  className="text-sm leading-relaxed flex-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  {s.desc}
                </p>
                <a
                  href="#intake"
                  className="text-sm font-semibold flex items-center gap-1.5 mt-auto transition-all duration-200"
                  style={{ color: s.color }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.gap = "0.6rem")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.gap = "0.375rem")
                  }
                >
                  Get a Quote →
                </a>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Process ──────────────────────────────────────────────────────────────── */
const STEPS = [
  {
    num: "01",
    title: "Discover",
    desc: "We audit your operations, identify AI leverage points, and define success metrics — all in the first two weeks.",
    color: "#38bdf8",
  },
  {
    num: "02",
    title: "Build",
    desc: "Rapid development with daily standups. You see working software by week 3, not a deck with timelines.",
    color: "#8b5cf6",
  },
  {
    num: "03",
    title: "Deploy & Scale",
    desc: "Production launch, monitoring, retraining pipelines, and growth planning. We stay until the ROI is real.",
    color: "#34d399",
  },
];
function Process() {
  return (
    <section
      id="process"
      style={{ paddingTop: "var(--section-space)", paddingBottom: "var(--section-space)" }}
    >
      <div className="section-shell">
        <Reveal>
          <div className="text-center mb-16">
            <div className="label mb-3">How We Work</div>
            <h2
              className="font-black leading-tight"
              style={{
                fontFamily: "var(--font-space)",
                fontSize: "clamp(2rem,4vw,3rem)",
              }}
            >
              From Zero to{" "}
              <span className="gradient-text">Production in 6 Weeks</span>
            </h2>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 relative">
          {STEPS.map((s, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <TiltCard className="glass neon-hover rounded-2xl p-8 relative">
                <div
                  className="text-5xl font-black mb-4 leading-none"
                  style={{
                    fontFamily: "var(--font-space)",
                    color: s.color,
                    textShadow: `0 0 30px ${s.color}50`,
                    opacity: 0.9,
                  }}
                >
                  {s.num}
                </div>
                <h3
                  className="font-bold text-xl mb-3"
                  style={{ fontFamily: "var(--font-space)", color: s.color }}
                >
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {s.desc}
                </p>
                {i < STEPS.length - 1 && (
                  <div
                    className="hidden md:block absolute top-12 right-0 translate-x-1/2"
                    style={{
                      width: 48,
                      height: 1,
                      background: `linear-gradient(90deg,${s.color},${STEPS[i + 1].color})`,
                      opacity: 0.3,
                      zIndex: 10,
                    }}
                  />
                )}
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Results / Stats ──────────────────────────────────────────────────────── */
const STATS = [
  { to: 10, suffix: "x", label: "Average client ROI in year one" },
  { to: 2, prefix: "$", suffix: "M+", label: "Revenue generated for clients" },
  { to: 40, suffix: "+", label: "AI agents shipped to production" },
  { to: 99, suffix: "%", label: "Client retention rate" },
];
function Results() {
  return (
    <section
      id="results"
      style={{
        paddingTop: "var(--section-space)",
        paddingBottom: "var(--section-space)",
        background: "rgba(56,189,248,0.02)",
        borderTop: "1px solid var(--border)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="section-shell">
        <Reveal>
          <div className="text-center mb-14">
            <div className="label mb-3">By the Numbers</div>
            <h2
              className="font-black leading-tight"
              style={{
                fontFamily: "var(--font-space)",
                fontSize: "clamp(2rem,4vw,3rem)",
              }}
            >
              Results That <span className="gradient-text">Speak Loudly</span>
            </h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="text-center">
                <div
                  className="font-black mb-2"
                  style={{
                    fontFamily: "var(--font-space)",
                    fontSize: "clamp(2.5rem,5vw,4rem)",
                    lineHeight: 1,
                    color: "var(--cyan)",
                    textShadow: "0 0 30px rgba(56,189,248,0.5)",
                  }}
                >
                  <CountUp to={s.to} suffix={s.suffix} prefix={s.prefix ?? ""} />
                </div>
                <div className="text-xs leading-relaxed" style={{ color: "var(--text-dim)" }}>
                  {s.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Case Studies ─────────────────────────────────────────────────────────── */
const CASES = [
  {
    tag: "E-Commerce",
    company: "NeuralShift Commerce",
    challenge: "Manual product recommendations losing $800K/yr in missed conversions.",
    solution: "Deployed a real-time personalization agent across 2.4M SKUs.",
    metrics: [{ v: "340%", l: "Revenue lift" }, { v: "18ms", l: "Latency" }, { v: "6 wks", l: "Time to launch" }],
    color: "#38bdf8",
  },
  {
    tag: "Legal",
    company: "Meridian Legal Group",
    challenge: "12 attorneys spending 60% of their time on document review.",
    solution: "AI review pipeline that extracts, classifies, and flags 98% accurately.",
    metrics: [{ v: "80%", l: "Time saved" }, { v: "$1.1M", l: "Annual savings" }, { v: "98%", l: "Accuracy" }],
    color: "#8b5cf6",
  },
  {
    tag: "Logistics",
    company: "Cloudpath Logistics",
    challenge: "Route planning done manually, costing $1.2M in excess fuel and delays.",
    solution: "Multi-variable optimization agent running continuous re-routing.",
    metrics: [{ v: "$1.2M", l: "Saved/year" }, { v: "31%", l: "Fuel reduction" }, { v: "4 wks", l: "Deployment" }],
    color: "#34d399",
  },
];
function CaseStudies() {
  return (
    <section
      id="case-studies"
      style={{ paddingTop: "var(--section-space)", paddingBottom: "var(--section-space)" }}
    >
      <div className="section-shell">
        <Reveal>
          <div className="text-center mb-16">
            <div className="label mb-3">Case Studies</div>
            <h2
              className="font-black leading-tight"
              style={{
                fontFamily: "var(--font-space)",
                fontSize: "clamp(2rem,4vw,3rem)",
              }}
            >
              Real Businesses,{" "}
              <span className="gradient-text">Real Outcomes</span>
            </h2>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6">
          {CASES.map((c, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <TiltCard className="glass neon-hover rounded-2xl p-7 h-full flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs px-2.5 py-1 rounded-full font-semibold"
                    style={{
                      background: `${c.color}18`,
                      color: c.color,
                      border: `1px solid ${c.color}30`,
                    }}
                  >
                    {c.tag}
                  </span>
                </div>
                <div>
                  <h3
                    className="font-bold text-base mb-1"
                    style={{ fontFamily: "var(--font-space)", color: c.color }}
                  >
                    {c.company}
                  </h3>
                  <p className="text-sm" style={{ color: "var(--text-dim)" }}>
                    <span style={{ color: "var(--text-muted)" }}>Challenge:</span>{" "}
                    {c.challenge}
                  </p>
                </div>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "var(--text-muted)" }}>
                  <span style={{ color: "var(--text)" }}>Solution:</span>{" "}
                  {c.solution}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
                  {c.metrics.map((m, j) => (
                    <div key={j} className="text-center">
                      <div
                        className="font-black text-lg"
                        style={{
                          fontFamily: "var(--font-space)",
                          color: c.color,
                          textShadow: `0 0 16px ${c.color}60`,
                        }}
                      >
                        {m.v}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>
                        {m.l}
                      </div>
                    </div>
                  ))}
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Intake Form ──────────────────────────────────────────────────────────── */
function IntakeForm() {
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    message: "",
    budget: "",
    timeline: "",
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1600));
    setSent(true);
    setLoading(false);
  };

  return (
    <section
      id="intake"
      style={{ paddingTop: "var(--section-space)", paddingBottom: "var(--section-space)" }}
    >
      <div className="section-shell">
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <div className="text-center mb-10">
              <div className="label mb-3">Start a Project</div>
              <h2
                className="font-black leading-tight mb-3"
                style={{
                  fontFamily: "var(--font-space)",
                  fontSize: "clamp(2rem,4vw,3rem)",
                }}
              >
                Let&apos;s Build{" "}
                <span className="gradient-text">Something Powerful</span>
              </h2>
              <p style={{ color: "var(--text-muted)" }}>
                Tell us what you&apos;re working on. We&apos;ll respond within one business day.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div
              className="glass rounded-3xl p-8 md:p-10 relative overflow-hidden"
              style={{ boxShadow: "0 0 80px rgba(56,189,248,0.06)" }}
            >
              {/* Corner glow */}
              <div
                className="absolute top-0 right-0 pointer-events-none"
                style={{
                  width: 300,
                  height: 300,
                  background:
                    "radial-gradient(circle at top right,rgba(139,92,246,0.1),transparent 60%)",
                }}
              />
              <div
                className="absolute bottom-0 left-0 pointer-events-none"
                style={{
                  width: 250,
                  height: 250,
                  background:
                    "radial-gradient(circle at bottom left,rgba(56,189,248,0.07),transparent 60%)",
                }}
              />

              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-10 relative z-10"
                  >
                    <div
                      className="text-5xl mb-4"
                      style={{ filter: "drop-shadow(0 0 16px rgba(56,189,248,0.6))" }}
                    >
                      ✦
                    </div>
                    <h3
                      className="font-black text-2xl mb-3 gradient-text"
                      style={{ fontFamily: "var(--font-space)" }}
                    >
                      Request Received
                    </h3>
                    <p style={{ color: "var(--text-muted)" }}>
                      We&apos;ll review your project and reach out within one business day.
                    </p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 relative z-10"
                  >
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="label">Full Name *</label>
                        <input
                          required
                          placeholder="Jane Smith"
                          value={form.name}
                          onChange={set("name")}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="label">Company *</label>
                        <input
                          required
                          placeholder="Acme Corp"
                          value={form.company}
                          onChange={set("company")}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="label">Work Email *</label>
                      <input
                        required
                        type="email"
                        placeholder="jane@acme.com"
                        value={form.email}
                        onChange={set("email")}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="label">What would you like to build? *</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Describe the problem you want AI to solve, or the workflow you'd like automated..."
                        value={form.message}
                        onChange={set("message")}
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="label">Estimated Budget</label>
                        <div className="relative">
                          <select value={form.budget} onChange={set("budget")}>
                            <option value="">Select a range</option>
                            <option>Under $25K</option>
                            <option>$25K – $100K</option>
                            <option>$100K – $500K</option>
                            <option>$500K+</option>
                          </select>
                          <span
                            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs"
                            style={{ color: "var(--text-dim)" }}
                          >
                            ▾
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="label">Timeline</label>
                        <div className="relative">
                          <select value={form.timeline} onChange={set("timeline")}>
                            <option value="">When do you need this?</option>
                            <option>ASAP (within 4 weeks)</option>
                            <option>1 – 3 months</option>
                            <option>3 – 6 months</option>
                            <option>Exploring options</option>
                          </select>
                          <span
                            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs"
                            style={{ color: "var(--text-dim)" }}
                          >
                            ▾
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-2 py-3.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all duration-200"
                      style={{
                        background: loading
                          ? "rgba(56,189,248,0.3)"
                          : "linear-gradient(135deg,#38bdf8,#8b5cf6)",
                        boxShadow: loading ? "none" : "0 4px 24px rgba(56,189,248,0.35)",
                        cursor: loading ? "not-allowed" : "pointer",
                      }}
                      onMouseEnter={(e) => {
                        if (!loading)
                          e.currentTarget.style.boxShadow = "0 8px 40px rgba(56,189,248,0.55)";
                      }}
                      onMouseLeave={(e) => {
                        if (!loading)
                          e.currentTarget.style.boxShadow = "0 4px 24px rgba(56,189,248,0.35)";
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner" />
                          Sending...
                        </>
                      ) : (
                        "Send Project Brief →"
                      )}
                    </button>

                    <p className="text-center text-xs" style={{ color: "var(--text-dim)" }}>
                      No spam. No sales calls without permission. We respect your inbox.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ───────────────────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)" }}>
      <div className="section-shell py-14">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg,#38bdf8,#8b5cf6)",
                  boxShadow: "0 0 16px rgba(56,189,248,0.35)",
                }}
              >
                IL
              </div>
              <span
                className="font-bold text-sm"
                style={{ fontFamily: "var(--font-space)" }}
              >
                Impression Labz
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs mb-5" style={{ color: "var(--text-muted)" }}>
              AI product delivery and consulting for businesses that want to move fast and compound
              returns with intelligent automation.
            </p>
            <div className="flex gap-4">
              {[
                { label: "Email", href: "mailto:hello@impressionlabz.com" },
                { label: "GitHub", href: "https://github.com/impressionlabz" },
              ].map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-xs font-semibold transition-colors duration-200"
                  style={{ color: "var(--text-dim)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--cyan)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-dim)")}
                >
                  {l.label} ↗
                </a>
              ))}
            </div>
          </div>

          {/* Services col */}
          <div>
            <div className="label mb-4">Services</div>
            <ul className="flex flex-col gap-2.5">
              {["AI Agent Development", "Data Intelligence", "Process Automation", "Enterprise Integration", "AI Strategy"].map((l) => (
                <li key={l}>
                  <a
                    href="#services"
                    className="text-sm transition-colors duration-200"
                    style={{ color: "var(--text-muted)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company col */}
          <div>
            <div className="label mb-4">Company</div>
            <ul className="flex flex-col gap-2.5">
              {[
                { l: "Case Studies", h: "#case-studies" },
                { l: "Process", h: "#process" },
                { l: "Start a Project", h: "#intake" },
                { l: "llms.txt", h: "/llms.txt" },
              ].map(({ l, h }) => (
                <li key={l}>
                  <a
                    href={h}
                    className="text-sm transition-colors duration-200"
                    style={{ color: "var(--text-muted)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <p className="text-xs" style={{ color: "var(--text-dim)" }}>
            © {new Date().getFullYear()} Impression Labz. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: "var(--text-dim)" }}>
            Built with precision · California, USA
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────────── */
export default function Page() {
  return (
    <>
      <ParticleBg />
      <div className="relative" style={{ zIndex: 1 }}>
        <Nav />
        <main>
          <Hero />
          <Ticker />
          <Services />
          <Process />
          <Results />
          <CaseStudies />
          <IntakeForm />
        </main>
        <Footer />
      </div>
    </>
  );
}
