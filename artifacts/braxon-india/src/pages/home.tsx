import { useRef } from "react";
import { Link } from "wouter";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight, Code2, Briefcase, Video, Zap,
  ChevronRight, TrendingUp, Users, Clock, Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";

const MACROPAD_HERO_IMG =
  "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=900&q=90&auto=format&fit=crop";

const MACROPAD_DESK_IMG =
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900&q=90&auto=format&fit=crop";

function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 36 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { data: featuredProducts, isLoading: isProductsLoading } =
    useGetFeaturedProducts();

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#05070f]">

        {/* Grid lines background */}
        <div className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right,#6b9eff 1px,transparent 1px),linear-gradient(to bottom,#6b9eff 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Blue glow behind the product */}
        <div className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[700px] max-h-[700px] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />

        <div className="container relative mx-auto px-4 py-16 lg:py-0">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-0">

            {/* Left copy */}
            <div className="flex-1 max-w-xl z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary tracking-widest uppercase mb-8"
              >
                <Zap className="h-3.5 w-3.5" />
                Precision Macropads · Made in India
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="text-5xl md:text-6xl lg:text-[5.5rem] font-extrabold tracking-tight leading-[1.05] text-white mb-6"
              >
                Every<br />
                Second<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-cyan-400">
                  Counts.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.38 }}
                className="text-lg text-zinc-400 leading-relaxed mb-10 max-w-md"
              >
                A programmable macropad that maps your most complex workflows to
                a single keystroke — freeing your hands, sharpening your focus,
                and reclaiming hours that belong to you.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.52 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link href="/products">
                  <Button
                    size="lg"
                    className="h-13 px-8 text-base font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_24px_rgba(59,130,246,0.4)] hover:shadow-[0_0_36px_rgba(59,130,246,0.55)] transition-shadow"
                  >
                    Shop the Collection <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-13 px-8 text-base border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    Our Story
                  </Button>
                </Link>
              </motion.div>

              {/* Inline trust badge */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.72 }}
                className="mt-12 flex items-center gap-6 text-xs text-zinc-500 font-medium"
              >
                <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-primary" />QMK / VIA</span>
                <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-primary" />Hot-swap</span>
                <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-primary" />USB-C</span>
                <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-primary" />1-yr Warranty</span>
              </motion.div>
            </div>

            {/* Right — animated product */}
            <div className="flex-1 flex justify-center lg:justify-end items-center relative">
              {/* Glowing ring */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="absolute w-[340px] h-[340px] md:w-[480px] md:h-[480px] rounded-full border border-primary/15 shadow-[0_0_80px_rgba(59,130,246,0.12)]"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.1, delay: 0.2 }}
                className="absolute w-[260px] h-[260px] md:w-[360px] md:h-[360px] rounded-full border border-primary/10"
              />

              {/* Product image */}
              <motion.div
                initial={{ opacity: 0, y: 70, rotateX: 12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                style={{ perspective: 1000 }}
                className="relative z-10 w-[300px] md:w-[420px] lg:w-[480px]"
              >
                {/* Soft glow behind image */}
                <div className="absolute -inset-8 rounded-3xl bg-primary/8 blur-2xl" />
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                  className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_60px_rgba(59,130,246,0.12)]"
                >
                  <img
                    src={MACROPAD_HERO_IMG}
                    alt="Braxon Macropad"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070f]/60 via-transparent to-transparent" />
                </motion.div>

                {/* Floating stat chip */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.9 }}
                  className="absolute -left-8 md:-left-14 bottom-10 bg-[#0d1117]/90 border border-zinc-800 backdrop-blur-md rounded-xl px-5 py-4 shadow-2xl"
                >
                  <p className="text-3xl font-black text-white">+20%</p>
                  <p className="text-xs text-zinc-400 font-medium mt-0.5">Efficiency Gain</p>
                </motion.div>

                {/* Floating small chip top-right */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 1.05 }}
                  className="absolute -right-6 md:-right-10 top-10 bg-primary/10 border border-primary/25 backdrop-blur-md rounded-xl px-4 py-3 shadow-xl"
                >
                  <p className="text-lg font-black text-primary">9 / 12</p>
                  <p className="text-[10px] text-zinc-400 font-medium">Keys Programmable</p>
                </motion.div>
              </motion.div>
            </div>

          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ── BOAT PROOF STRIP ─────────────────────────────────────── */}
      <section className="relative py-20 overflow-hidden border-y border-zinc-800 bg-[#080c18]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.07)_0%,transparent_70%)]" />
        <div className="container relative mx-auto px-4 text-center max-w-5xl">
          <FadeUp>
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary mb-4">
              Validated by Real Professionals
            </p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-6">
              We gave 10 Braxon pads to employees of{" "}
              <span className="text-primary">boAt</span> — one of India's
              largest consumer electronics brands.
            </h2>
          </FadeUp>
          <FadeUp delay={0.2}>
            <p className="text-lg text-zinc-400 mb-12 leading-relaxed max-w-3xl mx-auto">
              Over a structured 30-day survey, participants tracked their daily
              task completion, shortcut usage, and self-reported focus levels.
              The results were unambiguous.
            </p>
          </FadeUp>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: <TrendingUp className="h-7 w-7" />, stat: "20%", label: "Average efficiency gain across all participants" },
              { icon: <Clock className="h-7 w-7" />, label: "of measurable time savings per hour of focused work", stat: "12 min" },
              { icon: <Users className="h-7 w-7" />, stat: "9/10", label: "participants said they would not return to their old keyboard setup" },
            ].map((item, i) => (
              <FadeUp key={i} delay={0.15 + i * 0.1}>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-left">
                  <div className="text-primary mb-4">{item.icon}</div>
                  <p className="text-5xl font-black text-white mb-2">{item.stat}</p>
                  <p className="text-sm text-zinc-400 leading-snug">{item.label}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── EFFICIENCY MANIFESTO ─────────────────────────────────── */}
      <section className="py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            <FadeUp>
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-border">
                <img
                  src={MACROPAD_DESK_IMG}
                  alt="Professional using Braxon macropad"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-background/70 via-background/10 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="inline-block bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl px-5 py-3">
                    <p className="text-white font-bold text-lg">The average professional types</p>
                    <p className="text-primary font-black text-3xl">40,000+ keystrokes / day</p>
                    <p className="text-zinc-400 text-sm mt-0.5">How many of those are genuinely necessary?</p>
                  </div>
                </div>
              </div>
            </FadeUp>

            <div className="space-y-8">
              <FadeUp>
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary">Why It Matters</p>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mt-3 leading-tight">
                  Efficiency is the only edge that compounds.
                </h2>
              </FadeUp>
              <FadeUp delay={0.1}>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  In modern computing, the bottleneck is never the processor — it is the human
                  interface. Professionals spend up to <strong className="text-foreground">30% of their screen time</strong> repeating
                  the same 10 actions: opening files, switching windows, running scripts,
                  formatting documents. None of these actions require thought. They just require time.
                </p>
              </FadeUp>
              <FadeUp delay={0.2}>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  A Braxon macropad offloads these mechanical actions from your conscious mind
                  to muscle memory. The result is not just speed — it is cognitive clarity.
                  When your hands operate without thinking, your mind is free to solve what
                  actually matters.
                </p>
              </FadeUp>
              <FadeUp delay={0.3}>
                <div className="pt-2 space-y-4">
                  {[
                    "Map 9–12 actions that you do every day, dozens of times",
                    "Each tap saves 3–8 seconds. Over a day, that is 30+ minutes",
                    "After two weeks, it becomes reflex — invisible productivity",
                  ].map((point, i) => (
                    <div key={i} className="flex items-start gap-3 text-muted-foreground text-base">
                      <ChevronRight className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </FadeUp>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────────────── */}
      <section className="py-24 bg-secondary/30 border-t border-border">
        <div className="container mx-auto px-4">
          <FadeUp>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">The Collection</p>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight">
                  Built for the obsessive.
                </h2>
                <p className="text-lg text-muted-foreground mt-3">
                  Two layouts. Unlimited configurations. One mission: eliminate every unnecessary keystroke.
                </p>
              </div>
              <Link href="/products">
                <Button variant="ghost" className="text-primary hover:text-primary/80 hover:bg-transparent shrink-0">
                  View All Models <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isProductsLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-square w-full rounded-xl bg-secondary" />
                  <Skeleton className="h-6 w-2/3 bg-secondary" />
                  <Skeleton className="h-4 w-full bg-secondary" />
                  <Skeleton className="h-6 w-1/3 bg-secondary" />
                </div>
              ))
              : featuredProducts?.length
                ? featuredProducts.map((product, i) => (
                  <FadeUp key={product.id} delay={i * 0.1}>
                    <ProductCard product={product} />
                  </FadeUp>
                ))
                : (
                  <div className="col-span-full py-12 text-center text-muted-foreground">
                    Products are loading. Check back shortly.
                  </div>
                )}
          </div>
        </div>
      </section>

      {/* ── WHO IS IT FOR ────────────────────────────────────────── */}
      <section className="py-24 bg-background border-t border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <FadeUp>
            <div className="text-center mb-16">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">Use Cases</p>
              <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">One pad. Every discipline.</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Whether you write code, cut timelines, or close deals — a Braxon macropad
                maps your most-used actions to an instant, satisfying tap.
              </p>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Code2 className="h-7 w-7" />,
                title: "Software Engineers",
                body: "Bind Git commands, terminal snippets, IDE shortcuts, and test runners. Stay in flow without lifting your hands from your primary keyboard.",
                tags: ["Git push", "Build & Run", "Debugger", "IDE commands"],
              },
              {
                icon: <Briefcase className="h-7 w-7" />,
                title: "Business Professionals",
                body: "Execute Excel macros, paste-formatted data, trigger email templates, and navigate dashboards — all without moving your eyes from the screen.",
                tags: ["Excel macros", "Email templates", "Jira shortcuts", "Slack"],
              },
              {
                icon: <Video className="h-7 w-7" />,
                title: "Creators & Editors",
                body: "Cut, trim, color grade and manage OBS scenes with dedicated physical keys. No more hunting through menus mid-creative-flow.",
                tags: ["Premiere Pro", "After Effects", "OBS scenes", "DaVinci"],
              },
            ].map((card, i) => (
              <FadeUp key={i} delay={0.1 + i * 0.1}>
                <div className="h-full bg-card border border-border rounded-2xl p-8 flex flex-col hover:border-primary/40 hover:shadow-[0_0_20px_rgba(59,130,246,0.08)] transition-all duration-300">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{card.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6 flex-1">{card.body}</p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {card.tags.map((tag) => (
                      <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-secondary text-muted-foreground border border-border">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ───────────────────────────────────────────── */}
      <section className="py-24 border-t border-border bg-[#05070f] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.08)_0%,transparent_65%)]" />
        <div className="container relative mx-auto px-4 text-center max-w-3xl">
          <FadeUp>
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary mb-5">
              Ready to reclaim your time?
            </p>
            <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
              Your fastest hour<br />starts right now.
            </h2>
            <p className="text-lg text-zinc-400 mb-10 leading-relaxed">
              Join professionals across India who have already rewired their
              workflow. Browse our collection and reach out — we'll take it from there.
            </p>
            <Link href="/products">
              <Button
                size="lg"
                className="h-14 px-10 text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_32px_rgba(59,130,246,0.45)] hover:shadow-[0_0_48px_rgba(59,130,246,0.6)] transition-shadow"
              >
                Browse Macropads <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </FadeUp>
        </div>
      </section>

    </div>
  );
}
