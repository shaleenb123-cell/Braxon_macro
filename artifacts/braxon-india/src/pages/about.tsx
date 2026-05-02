import { Cpu, ShieldCheck, Zap, Factory } from "lucide-react";

export default function About() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
        <div className="container relative mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Engineered for <br/>
            <span className="text-primary">Hyper-Productivity.</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Braxon India was founded on a simple premise: professionals spend 8-12 hours a day at their computers. Their tools should be extraordinary.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24 container mx-auto px-4 max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-foreground">The Origin</h2>
            <p className="text-muted-foreground leading-relaxed">
              We were frustrated. We saw brilliant software engineers, video editors, and financial analysts wasting thousands of keystrokes daily on repetitive tasks. They were using 100-key keyboards to do the same 5 actions over and over.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Mainstream brands built macropads that felt cheap, looked like plastic toys, and relied on bloated, resource-heavy software. We wanted something that looked at home next to a premium laptop, felt like a precision instrument, and ran on open-source firmware.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              So we built Braxon. Proudly designed and assembled in India.
            </p>
          </div>
          <div className="aspect-square rounded-2xl bg-secondary/30 border border-border p-8 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-overlay"></div>
            <div className="text-center relative z-10">
              <Factory className="h-16 w-16 text-primary mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground">Made in India</h3>
              <p className="text-muted-foreground mt-2 font-mono text-sm">Machined. Assembled. Tested.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-24 bg-secondary/30 border-t border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-16 text-center">Our Engineering Philosophy</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border border-border">
              <ShieldCheck className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold text-foreground mb-3">No Plastic Allowed</h3>
              <p className="text-muted-foreground leading-relaxed">
                A tool that lives on your desk should have gravity. Every Braxon case is CNC machined from solid blocks of aerospace-grade aluminum. It won't slide around, and it will outlast the computer you plug it into.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-border">
              <Cpu className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold text-foreground mb-3">Open Firmware</h3>
              <p className="text-muted-foreground leading-relaxed">
                We use QMK and VIA. Your macros are saved directly to the device's onboard memory. No background apps eating up your RAM, no cloud accounts required just to bind a key. Plug it into any PC or Mac, and your layout is instantly there.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-border">
              <Zap className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold text-foreground mb-3">Mechanical Tactility</h3>
              <p className="text-muted-foreground leading-relaxed">
                We use premium mechanical switches and hot-swap sockets. The physical feedback of a high-quality switch builds muscle memory faster. When you execute a macro, you should feel it engage.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
