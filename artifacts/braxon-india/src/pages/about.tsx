import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Cpu, Zap, PlugZap, ChevronRight, Mail, Phone, User } from "lucide-react";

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
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function About() {
  return (
    <div className="flex flex-col min-h-screen bg-background">

      {/* Hero */}
      <section className="relative py-28 overflow-hidden border-b border-border bg-[#05070f]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,_rgba(59,130,246,0.1)_0%,transparent_65%)]" />
        <div className="container relative mx-auto px-4 max-w-4xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-bold tracking-[0.25em] uppercase text-primary mb-5"
          >
            About Braxon India
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight"
          >
            Built for professionals who refuse to accept slow.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22 }}
            className="text-xl text-zinc-400 leading-relaxed"
          >
            Braxon India was founded on a single observation: talented people spend
            enormous portions of their day on repetitive, mindless keystrokes. Their
            tools should eliminate those entirely.
          </motion.p>
        </div>
      </section>

      {/* Origin story */}
      <section className="py-24 container mx-auto px-4 max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <FadeUp className="space-y-6">
            <h2 className="text-3xl font-extrabold text-foreground">Why we built this</h2>
            <p className="text-muted-foreground leading-relaxed">
              We watched engineers, designers, and analysts — smart people solving hard
              problems — burning time on the same five keyboard shortcuts, hour after hour.
              The problem was not effort. It was tooling.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Most macropads available in India were cheap imports with proprietary bloatware,
              unreliable switches, and no warranty support. We wanted something different:
              a programmable pad built to last, powered by open-source firmware, and backed
              by a company that answers the phone.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              So we built Braxon. Designed and assembled in India.
            </p>
          </FadeUp>

          <FadeUp delay={0.15}>
            <div className="rounded-2xl border border-border bg-secondary/30 p-10 space-y-6">
              {[
                { label: "Founded", value: "2025, India" },
                { label: "Layouts available", value: "3×3 · 3×4" },
                { label: "Field tested with", value: "boAt (consumer electronics)" },
                { label: "Efficiency gain recorded", value: "+20% over 30 days" },
                { label: "Firmware", value: "QMK / VIA (open-source)" },
                { label: "Warranty", value: "1 Year comprehensive" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center gap-4 border-b border-border pb-4 last:border-0 last:pb-0">
                  <span className="text-sm text-muted-foreground">{row.label}</span>
                  <span className="text-sm font-bold text-foreground text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Founders */}
      <section className="py-24 bg-secondary/30 border-t border-border">
        <div className="container mx-auto px-4 max-w-5xl">
          <FadeUp className="text-center mb-16">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">The People</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">Meet the founders</h2>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <FadeUp delay={0.1}>
              <div className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/30 transition-colors">
                <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
                  <User className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-1">Aditya Chand</h3>
                <p className="text-sm text-primary font-medium mb-3">Co-Founder</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Driving the vision behind Braxon India — building tools that give professionals
                  their time back.
                </p>
              </div>
            </FadeUp>

            <FadeUp delay={0.15}>
              <div className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/30 transition-colors">
                <div className="h-16 w-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto mb-5">
                  <User className="h-7 w-7 text-zinc-500" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-1">Co-Founder</h3>
                <p className="text-sm text-muted-foreground font-medium mb-3">Details coming soon</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  More information about our second founder will be shared shortly.
                </p>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-24 bg-background border-t border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <FadeUp className="text-center mb-16">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">How we think</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">Our design principles</h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <PlugZap className="h-10 w-10 text-primary" />,
                title: "Plug and Play, Always",
                body: "Your macros live on the device's onboard memory — not in a cloud account, not in a background app. Plug a Braxon pad into any machine on the planet and your layout is instantly there, exactly as you left it.",
              },
              {
                icon: <Cpu className="h-10 w-10 text-primary" />,
                title: "Open Firmware",
                body: "Every Braxon pad ships with QMK firmware and full VIA compatibility. You are never locked into our software. Remap, reflash, and reconfigure as many times as you like — forever.",
              },
              {
                icon: <Zap className="h-10 w-10 text-primary" />,
                title: "Mechanical Tactility",
                body: "Physical feedback builds muscle memory. We use quality mechanical switches with hot-swap sockets so you can tune the feel precisely — linear, tactile, or clicky — without soldering.",
              },
            ].map((card, i) => (
              <FadeUp key={i} delay={0.1 + i * 0.1}>
                <div className="bg-card p-8 rounded-2xl border border-border h-full hover:border-primary/30 transition-colors">
                  <div className="mb-6">{card.icon}</div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{card.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{card.body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Proof section */}
      <section className="py-24 bg-secondary/30 border-t border-border">
        <div className="container mx-auto px-4 max-w-4xl">
          <FadeUp>
            <div className="rounded-2xl bg-primary/5 border border-primary/20 p-10 md:p-14 text-center">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-4">Field Study</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-6 leading-tight">
                30 days. Real professionals. One result.
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
                We placed Braxon macropads with employees at boAt, one of India's
                most recognizable consumer electronics companies. Over a structured
                30-day measurement period, participants tracked daily task completion,
                shortcut usage, and focus levels — reporting an average{" "}
                <strong className="text-foreground">20% improvement in daily task efficiency</strong>,
                with 9 out of 10 saying they would not go back to their old setup.
              </p>
              <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                {[
                  "Structured 30-day survey",
                  "Measured daily task completion",
                  "Cross-functional roles",
                  "Self-reported + observed metrics",
                ].map((point) => (
                  <span key={point} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-primary" />
                    {point}
                  </span>
                ))}
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Website Credits */}
      <section className="py-20 bg-background border-t border-border">
        <div className="container mx-auto px-4 max-w-4xl">
          <FadeUp className="text-center mb-12">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">Website</p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">Designed & developed by</h2>
          </FadeUp>

          <FadeUp delay={0.1}>
            <div className="rounded-2xl border border-border bg-card p-8 md:p-10 text-center max-w-lg mx-auto">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-3">A product of</p>
              <h3 className="text-2xl font-extrabold text-foreground mb-6">Aprajita</h3>
              <div className="flex justify-center gap-8 flex-wrap mb-8">
                {[
                  { name: "Shaleen" },
                  { name: "Devansh" },
                ].map((person) => (
                  <div key={person.name} className="text-center">
                    <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-2">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <p className="text-sm font-bold text-foreground">{person.name}</p>
                  </div>
                ))}
              </div>
              <a
                href="mailto:XXXXX@gmail.com"
                className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
              >
                <Mail className="h-4 w-4" />
                XXXXX@gmail.com
              </a>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 bg-secondary/30 border-t border-border">
        <div className="container mx-auto px-4 max-w-4xl">
          <FadeUp className="text-center mb-12">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-3">Get in touch</p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">Contact us</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Have a question about a product, a bulk order, or just want to say hello?
              Reach out — we're happy to talk.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <FadeUp delay={0.1}>
              <a
                href="tel:XXXXXXXXX"
                className="flex items-center gap-5 bg-card border border-border rounded-2xl p-7 hover:border-primary/40 hover:shadow-[0_0_16px_rgba(59,130,246,0.08)] transition-all group"
              >
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Phone</p>
                  <p className="font-bold text-foreground text-lg">XXXXXXXXX</p>
                </div>
              </a>
            </FadeUp>

            <FadeUp delay={0.15}>
              <a
                href="mailto:support@braxonindia.com"
                className="flex items-center gap-5 bg-card border border-border rounded-2xl p-7 hover:border-primary/40 hover:shadow-[0_0_16px_rgba(59,130,246,0.08)] transition-all group"
              >
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Email</p>
                  <p className="font-bold text-foreground">support@braxonindia.com</p>
                </div>
              </a>
            </FadeUp>
          </div>
        </div>
      </section>

    </div>
  );
}
