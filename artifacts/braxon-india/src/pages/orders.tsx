import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { useListOrders } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, ChevronRight, MapPin, CreditCard, Clock } from "lucide-react";

export default function Orders() {
  const [, setLocation] = useLocation();
  const { isSignedIn, isLoaded } = useAuth();

  const { data: orders, isLoading } = useListOrders({
    query: { enabled: !!isSignedIn }
  });

  if (!isLoaded) return <div className="min-h-[50vh]" />;

  if (!isSignedIn) {
    setLocation("/sign-in");
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "shipped": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "processing": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "cancelled": return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-secondary text-secondary-foreground border-border";
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <Package className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold text-foreground">Order History</h1>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-48 w-full rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border rounded-2xl bg-secondary/10">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-30" />
          <h2 className="text-2xl font-bold text-foreground mb-4">No orders found</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            You haven't placed any orders yet. Start building your ultimate setup today.
          </p>
          <Link href="/products">
            <Button size="lg" className="h-12 px-8 font-bold">
              Browse Collection
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm transition-all hover:border-primary/30">
              <div className="bg-secondary/30 px-6 py-4 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-sm text-muted-foreground">Order #{order.id}</span>
                    <Badge variant="outline" className={getStatusColor(order.status)}>
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="flex flex-col sm:items-end w-full sm:w-auto">
                  <span className="font-bold text-lg">₹{order.total.toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded bg-secondary/50 border border-border flex items-center justify-center font-mono text-xs text-muted-foreground shrink-0">
                          {item.quantity}x
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">₹{item.price.toLocaleString('en-IN')} each</p>
                        </div>
                      </div>
                      <div className="font-medium text-sm">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>
                
                <Separator className="bg-border mb-4" />
                
                <div className="flex justify-between items-center">
                  <div className="flex gap-6 text-sm text-muted-foreground">
                    <div className="hidden sm:flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate max-w-[200px]">{order.shippingAddress}</span>
                    </div>
                    {order.trackingId && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>Tracking: {order.trackingId}</span>
                      </div>
                    )}
                  </div>
                  
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
                      View Details <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
