import { Link } from "wouter";
import { ArrowRight, Code, Gamepad2, Briefcase, Zap, Shield, Cpu, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetFeaturedProducts, useGetStoreStats } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featuredProducts, isLoading: isProductsLoading } = useGetFeaturedProducts();
  const { data: stats } = useGetStoreStats();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background border-b border-border py-20 lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background"></div>
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>
        
        <div className="container relative mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="flex-1 space-y-8 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Zap className="h-4 w-4" />
                <span>Next-Gen Productivity</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
                Command Your <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Workflow.</span>
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed">
                Premium mechanical macropads built for Indian professionals. 
                Hyper-tactile, fully programmable, and designed to obliterate repetitive tasks.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/products">
                  <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
                    Explore Collection <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 text-base border-border hover:bg-secondary">
                    Our Story
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="flex-1 relative w-full max-w-xl lg:max-w-none">
              <div className="aspect-square relative rounded-2xl overflow-hidden border border-border/50 shadow-2xl shadow-primary/10">
                <img 
                  src="/macropad-lifestyle.png" 
                  alt="Braxon Macropad on desk" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent"></div>
              </div>
              
              {/* Floating Stat Card */}
              <div className="absolute -bottom-6 -left-6 md:-left-12 bg-card border border-border rounded-xl p-6 shadow-xl backdrop-blur-sm flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <Activity className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats?.happyCustomers || "5,000"}+</p>
                  <p className="text-sm text-muted-foreground font-medium">Happy Professionals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-b border-border bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-2">
              <p className="text-4xl font-bold text-foreground">{stats?.totalProducts || 12}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Premium Models</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-bold text-foreground">{stats?.totalOrders ? (stats.totalOrders + 1000).toLocaleString() : "2,500+"}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Units Shipped</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-bold text-foreground">{stats?.averageRating?.toFixed(1) || "4.9"}/5</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Average Rating</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-bold text-foreground">100%</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Made in India</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Precision Instruments.</h2>
              <p className="text-lg text-muted-foreground">
                Engineered from solid aluminum blocks. Outfitted with premium mechanical switches.
              </p>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="text-primary hover:text-primary/80 hover:bg-transparent">
                View All Models <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isProductsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-square w-full rounded-xl bg-secondary" />
                  <Skeleton className="h-6 w-2/3 bg-secondary" />
                  <Skeleton className="h-4 w-full bg-secondary" />
                  <Skeleton className="h-6 w-1/3 bg-secondary" />
                </div>
              ))
            ) : featuredProducts?.length ? (
              featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                Products are currently being forged. Check back soon.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24 bg-secondary/50 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Built for the Obsessive.</h2>
            <p className="text-lg text-muted-foreground">
              Whatever your discipline, a Braxon macropad maps complex workflows to a single keystroke.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border border-border">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6">
                <Code className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Developers</h3>
              <p className="text-muted-foreground">
                Map complex Git commands, IDE shortcuts, and build scripts. Save hundreds of keystrokes daily and stay in the flow state.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-border">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Professionals</h3>
              <p className="text-muted-foreground">
                Execute Excel macros, navigate complex spreadsheets, and manage window layouts with absolute precision and zero thought.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-border">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Gamers & Streamers</h3>
              <p className="text-muted-foreground">
                Trigger OBS scenes, manage audio routing, or bind complex MMO macros to tactile, satisfying switches that never miss.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 grid grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="bg-secondary/50 p-6 rounded-2xl border border-border mt-12">
                  <Cpu className="h-8 w-8 text-primary mb-4" />
                  <h4 className="font-bold text-foreground mb-2">QMK/VIA Compatible</h4>
                  <p className="text-sm text-muted-foreground">Fully programmable firmware. Your layout lives on the device, not the software.</p>
                </div>
                <div className="bg-secondary/50 p-6 rounded-2xl border border-border">
                  <Shield className="h-8 w-8 text-primary mb-4" />
                  <h4 className="font-bold text-foreground mb-2">CNC Aluminum</h4>
                  <p className="text-sm text-muted-foreground">Machined from aerospace-grade aluminum. Heavy, stable, and indestructible.</p>
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-secondary/50 p-6 rounded-2xl border border-border">
                  <Zap className="h-8 w-8 text-primary mb-4" />
                  <h4 className="font-bold text-foreground mb-2">Hot-Swappable</h4>
                  <p className="text-sm text-muted-foreground">Change switches without soldering. Tune the feel exactly to your preference.</p>
                </div>
              </div>
            </div>
            
            <div className="order-1 md:order-2 max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Uncompromising Hardware.</h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                We don't do plastic. Every Braxon macropad is designed from the ground up for extreme durability and tactile satisfaction. When you hit a key, you feel the quality.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "Gateron/Cherry MX Mechanical Switches",
                  "Per-key RGB backlighting",
                  "Heavy-duty braided Type-C cables",
                  "1-Year Comprehensive Warranty"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground">
                    <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                      <Zap className="h-3 w-3" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Read Our Engineering Philosophy
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
