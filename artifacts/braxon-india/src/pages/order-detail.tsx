import { useParams, Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { useGetOrder, useGetOrderTracking } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, ChevronLeft, MapPin, Truck, CheckCircle2, Clock, ShieldCheck, Box } from "lucide-react";

export default function OrderDetail() {
  const { id } = useParams();
  const orderId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { isSignedIn, isLoaded } = useAuth();

  const { data: order, isLoading: isOrderLoading } = useGetOrder(orderId, {
    query: { enabled: !!isSignedIn && !!orderId }
  });

  const { data: tracking, isLoading: isTrackingLoading } = useGetOrderTracking(orderId, {
    query: { enabled: !!isSignedIn && !!orderId }
  });

  if (!isLoaded) return <div className="min-h-[50vh]" />;

  if (!isSignedIn) {
    setLocation("/sign-in");
    return null;
  }

  if (isOrderLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Skeleton className="h-10 w-48 mb-8 bg-secondary" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl bg-secondary" />
            <Skeleton className="h-96 w-full rounded-2xl bg-secondary" />
          </div>
          <Skeleton className="h-[500px] w-full rounded-2xl bg-secondary" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-foreground mb-4">Order not found</h1>
        <p className="text-muted-foreground mb-8">This order might not exist or doesn't belong to you.</p>
        <Link href="/orders">
          <Button>Back to Orders</Button>
        </Link>
      </div>
    );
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
      <Link href="/orders" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">Order #{order.id}</h1>
            <Badge variant="outline" className={getStatusColor(order.status)}>
              {order.status}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-border">Download Invoice</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Tracking Timeline */}
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              Tracking & Delivery
            </h2>

            {isTrackingLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full bg-secondary" />
                <Skeleton className="h-16 w-full bg-secondary" />
              </div>
            ) : tracking ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 mb-8 p-4 rounded-xl bg-secondary/30 border border-border">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Courier</p>
                    <p className="font-medium text-sm">{tracking.courier || "Assigning..."}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Tracking ID</p>
                    <p className="font-mono text-sm">{tracking.trackingId || "Pending"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Estimated Delivery</p>
                    <p className="font-medium text-sm text-primary">
                      {tracking.estimatedDelivery 
                        ? new Date(tracking.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })
                        : "Calculating..."}
                    </p>
                  </div>
                </div>

                <div className="relative border-l-2 border-border ml-3 md:ml-4 space-y-8 pb-4">
                  {tracking.events.map((event, i) => (
                    <div key={i} className="relative pl-6 md:pl-8">
                      <span className={`absolute -left-[11px] top-1 h-5 w-5 rounded-full border-4 border-card ${i === 0 ? 'bg-primary' : 'bg-muted-foreground'}`}></span>
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-1">
                        <h4 className={`font-bold ${i === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{event.status}</h4>
                        <span className="text-xs text-muted-foreground">
                          {new Date(event.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      {event.location && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {event.location}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Box className="h-8 w-8 mx-auto mb-3 opacity-50" />
                <p>Tracking information will appear once your order ships.</p>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Order Items
            </h2>
            
            <div className="space-y-6">
              {order.items.map((item, index) => (
                <div key={item.id}>
                  <div className="flex gap-4">
                    <div className="h-16 w-16 md:h-20 md:w-20 rounded-xl bg-secondary/50 border border-border flex items-center justify-center shrink-0">
                      {/* Usually we'd have the product image here from the API, placeholder for now */}
                      <Package className="h-8 w-8 text-muted-foreground opacity-50" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <Link href={`/products/${item.productId}`} className="hover:text-primary transition-colors inline-block w-fit">
                        <h4 className="font-bold text-foreground">{item.productName}</h4>
                      </Link>
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        <p className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </div>
                  {index < order.items.length - 1 && <Separator className="bg-border mt-6" />}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-8">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Payment Summary</h3>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{order.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-green-500">Free</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax</span>
                <span>Included</span>
              </div>
            </div>
            <Separator className="bg-border mb-4" />
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold">Total</span>
              <span className="text-xl font-bold">₹{order.total.toLocaleString('en-IN')}</span>
            </div>
            
            <div className={`flex items-center justify-center gap-2 py-3 rounded-lg border ${order.paymentStatus === 'paid' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'}`}>
              {order.paymentStatus === 'paid' ? (
                <><CheckCircle2 className="h-5 w-5" /> <span className="font-bold uppercase tracking-wider text-xs">Payment Successful</span></>
              ) : (
                <><Clock className="h-5 w-5" /> <span className="font-bold uppercase tracking-wider text-xs">Payment Pending</span></>
              )}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Shipping Address</h3>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {order.shippingAddress}
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-4">Need Help?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              If you have any issues with your order, our support team is ready to help.
            </p>
            <Link href={`/support?orderId=${order.id}`}>
              <Button variant="outline" className="w-full border-border">Contact Support</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
