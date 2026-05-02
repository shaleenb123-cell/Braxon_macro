import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { 
  useGetCart, 
  useUpdateCartItem, 
  useRemoveCartItem,
  getGetCartQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Trash2, Minus, Plus, ArrowRight, ShieldCheck, ShoppingCart } from "lucide-react";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { isSignedIn, isLoaded } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({
    query: { enabled: !!isSignedIn }
  });

  const updateItemMutation = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const removeItemMutation = useRemoveCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItemMutation.mutate({
      id: productId,
      data: { quantity: newQuantity }
    });
  };

  const handleRemoveItem = (productId: number) => {
    removeItemMutation.mutate({ id: productId });
  };

  if (!isLoaded) return <div className="min-h-[50vh]" />;

  if (!isSignedIn) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-xl">
        <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-50" />
        <h1 className="text-3xl font-bold text-foreground mb-4">Your cart awaits</h1>
        <p className="text-muted-foreground mb-8 text-lg">
          Please sign in to view your cart and checkout. We save your cart across all your devices.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/sign-in">
            <Button size="lg" className="w-full sm:w-auto h-12 px-8">Sign In</Button>
          </Link>
          <Link href="/products">
            <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <h1 className="text-3xl font-bold mb-8">Terminal Setup (Cart)</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-32 w-full rounded-xl bg-secondary" />
            ))}
          </div>
          <div>
            <Skeleton className="h-64 w-full rounded-xl bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Hardware Cart</h1>
      
      {isEmpty ? (
        <div className="text-center py-24 border border-dashed border-border rounded-2xl bg-secondary/10">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-30" />
          <h2 className="text-2xl font-bold text-foreground mb-4">Your cart is empty</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Ready to upgrade your workflow? Browse our collection of premium macropads.
          </p>
          <Link href="/products">
            <Button size="lg" className="h-12 px-8 font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
              Browse Collection
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              {cart.items.map((item, index) => (
                <div key={item.id}>
                  <div className="p-6 flex flex-col sm:flex-row gap-6">
                    {/* Item Image */}
                    <div className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 bg-secondary/30 rounded-xl overflow-hidden border border-border">
                      <img 
                        src={item.product.imageUrl || "/macropad-3x3.png"} 
                        alt={item.product.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Item Details */}
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <div>
                          <Link href={`/products/${item.product.id}`} className="hover:text-primary transition-colors">
                            <h3 className="font-bold text-lg text-foreground line-clamp-1">{item.product.name}</h3>
                          </Link>
                          <p className="text-sm text-muted-foreground font-mono mt-1">SKU: {item.product.sku}</p>
                        </div>
                        <p className="font-bold text-lg whitespace-nowrap">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                      
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <div className="flex items-center border border-border rounded-md bg-secondary/50">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-none hover:bg-secondary hover:text-primary"
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                            disabled={updateItemMutation.isPending || item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <div className="w-10 text-center text-sm font-medium">{item.quantity}</div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-none hover:bg-secondary hover:text-primary"
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                            disabled={updateItemMutation.isPending || item.quantity >= item.product.stock}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemoveItem(item.productId)}
                          disabled={removeItemMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                  {index < cart.items.length - 1 && <Separator className="bg-border" />}
                </div>
              ))}
            </div>
            
            <Link href="/products" className="inline-flex items-center text-sm text-primary hover:text-primary/80 font-medium">
              &larr; Continue Shopping
            </Link>
          </div>
          
          {/* Order Summary */}
          <div>
            <div className="rounded-2xl border border-border bg-card p-6 sticky top-24 shadow-lg shadow-black/5">
              <h2 className="text-xl font-bold text-foreground mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({cart.itemCount} items)</span>
                  <span className="text-foreground font-medium">₹{cart.total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-green-500 font-medium">Free</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Taxes</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              
              <Separator className="bg-border mb-6" />
              
              <div className="flex justify-between items-end mb-8">
                <span className="font-bold text-foreground">Total</span>
                <span className="text-2xl font-bold text-foreground">₹{cart.total.toLocaleString('en-IN')}</span>
              </div>
              
              <Button 
                size="lg" 
                className="w-full h-14 text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground mb-4 shadow-[0_0_15px_rgba(var(--primary),0.3)] hover:shadow-[0_0_25px_rgba(var(--primary),0.4)] transition-all"
                onClick={() => setLocation("/checkout")}
              >
                Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4" />
                <span>Secure 256-bit encrypted checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
