import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { useListSupportTickets } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LifeBuoy, Plus, MessageSquare, ChevronRight, AlertCircle } from "lucide-react";
import { useEffect } from "react";

export default function Support() {
  const [, setLocation] = useLocation();
  const { isSignedIn, isLoaded } = useAuth();

  const { data: tickets, isLoading } = useListSupportTickets({
    query: { enabled: !!isSignedIn }
  });

  // Simple Tawk.to placeholder script injection
  useEffect(() => {
    // We don't actually inject a real third-party script to avoid breaking the repl,
    // but this is where it would go in a real app.
    console.log("Chat widget initialized");
  }, []);

  if (!isLoaded) return <div className="min-h-[50vh]" />;

  if (!isSignedIn) {
    setLocation("/sign-in");
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "open": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "closed": return "bg-secondary text-secondary-foreground border-border";
      default: return "bg-secondary text-secondary-foreground border-border";
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-3">
          <LifeBuoy className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Support Center</h1>
        </div>
        <Link href="/contact">
          <Button className="font-bold">
            <Plus className="mr-2 h-4 w-4" /> New Ticket
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-foreground mb-4">Your Tickets</h2>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map(i => (
                <Skeleton key={i} className="h-32 w-full rounded-2xl bg-secondary" />
              ))}
            </div>
          ) : !tickets || tickets.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-border rounded-2xl bg-secondary/10">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
              <p className="text-muted-foreground font-medium">No support tickets found.</p>
              <p className="text-sm text-muted-foreground mt-1">If you need help, create a new ticket.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map(ticket => (
                <div key={ticket.id} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-colors">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-mono text-xs text-muted-foreground">#{ticket.id}</span>
                        <Badge variant="outline" className={getStatusColor(ticket.status)}>
                          {ticket.status}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-foreground text-lg">{ticket.subject}</h3>
                    </div>
                    <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-primary">
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {ticket.message}
                  </p>
                  
                  <div className="flex justify-between items-center text-xs text-muted-foreground pt-4 border-t border-border">
                    <span>Updated: {new Date(ticket.updatedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                    {ticket.orderId && (
                      <Link href={`/orders/${ticket.orderId}`} className="text-primary hover:underline">
                        Order #{ticket.orderId}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
            <h3 className="font-bold text-primary flex items-center gap-2 mb-3">
              <MessageSquare className="h-5 w-5" />
              Live Chat
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Our support team is online during business hours (10 AM - 6 PM IST).
            </p>
            {/* Real app would trigger the Tawk.to widget here */}
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => alert("Chat widget would open here.")}>
              Start Chat
            </Button>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-3">
              <AlertCircle className="h-5 w-5 text-muted-foreground" />
              Quick Links
            </h3>
            <div className="flex flex-col space-y-3 mt-4">
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-between">
                FAQ & Guides <ChevronRight className="h-4 w-4" />
              </Link>
              <Link href="/downloads" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-between">
                Software Downloads <ChevronRight className="h-4 w-4" />
              </Link>
              <Link href="/orders" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-between">
                Track Order <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
