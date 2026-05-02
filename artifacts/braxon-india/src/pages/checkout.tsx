import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { 
  useGetCart, 
  useCreateOrder, 
  useCreatePaymentOrder, 
  useVerifyPayment,
  useGetUserProfile,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, CreditCard, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  shippingAddress: z.string().min(5, { message: "Address is too short" }),
  shippingCity: z.string().min(2, { message: "City is required" }),
  shippingState: z.string().min(2, { message: "State is required" }),
  shippingPincode: z.string().regex(/^[1-9][0-9]{5}$/, { message: "Valid 6-digit Indian Pincode required" }),
  shippingPhone: z.string().regex(/^[6-9]\d{9}$/, { message: "Valid 10-digit Indian phone number required" }),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isSignedIn, isLoaded: isAuthLoaded } = useAuth();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: cart, isLoading: isCartLoading } = useGetCart({
    query: { enabled: !!isSignedIn }
  });

  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile({
    query: { enabled: !!isSignedIn }
  });

  const createOrderMutation = useCreateOrder();
  const createPaymentOrderMutation = useCreatePaymentOrder();
  const verifyPaymentMutation = useVerifyPayment();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shippingAddress: "",
      shippingCity: "",
      shippingState: "",
      shippingPincode: "",
      shippingPhone: "",
    },
  });

  // Pre-fill form if profile exists
  useEffect(() => {
    if (profile) {
      if (profile.address) form.setValue("shippingAddress", profile.address);
      if (profile.city) form.setValue("shippingCity", profile.city);
      if (profile.state) form.setValue("shippingState", profile.state);
      if (profile.pincode) form.setValue("shippingPincode", profile.pincode);
      if (profile.phone) form.setValue("shippingPhone", profile.phone);
    }
  }, [profile, form]);

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpayScript = () => {
      if (document.getElementById("razorpay-checkout-script")) return;
      const script = document.createElement("script");
      script.id = "razorpay-checkout-script";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    };
    loadRazorpayScript();
  }, []);

  if (!isAuthLoaded) return <div className="min-h-[50vh]" />;
  if (!isSignedIn) {
    setLocation("/sign-in");
    return null;
  }

  if (isCartLoading || isProfileLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Skeleton className="h-10 w-48 mb-8 bg-secondary" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="h-[500px] w-full rounded-xl bg-secondary" />
          <Skeleton className="h-[400px] w-full rounded-xl bg-secondary" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    setLocation("/cart");
    return null;
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsProcessing(true);
      
      // 1. Create order in our DB
      const order = await createOrderMutation.mutateAsync({ data: values });
      
      // 2. Create Razorpay order
      const paymentOrder = await createPaymentOrderMutation.mutateAsync({
        data: {
          orderId: order.id,
          amount: cart.total * 100 // Razorpay expects paise
        }
      });

      // 3. Open Razorpay Checkout
      const options = {
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "Braxon India",
        description: `Order #${order.id}`,
        image: `${window.location.origin}/favicon.svg`, // Assuming we have a logo
        order_id: paymentOrder.razorpayOrderId,
        handler: async function (response: any) {
          try {
            // 4. Verify payment on success
            await verifyPaymentMutation.mutateAsync({
              data: {
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }
            });

            // Clear cart cache and redirect
            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
            toast({
              title: "Payment Successful",
              description: `Order #${order.id} has been placed successfully.`,
            });
            setLocation(`/orders/${order.id}`);
          } catch (err) {
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support.",
              variant: "destructive",
            });
            setIsProcessing(false);
          }
        },
        prefill: {
          name: profile?.name || "",
          email: profile?.email || "",
          contact: values.shippingPhone,
        },
        theme: {
          color: "#3b82f6", // tailwind blue-500 matching our brand
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast({
              title: "Payment Cancelled",
              description: "You cancelled the payment.",
              variant: "destructive",
            });
          }
        }
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.on('payment.failed', function (response: any){
        setIsProcessing(false);
        toast({
          title: "Payment Failed",
          description: response.error.description,
          variant: "destructive",
        });
      });
      razorpay.open();

    } catch (error: any) {
      setIsProcessing(false);
      toast({
        title: "Checkout Failed",
        description: error.message || "An error occurred during checkout.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <Lock className="h-6 w-6 text-primary" />
        <h1 className="text-3xl font-bold text-foreground">Secure Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Shipping Form */}
        <div className="lg:col-span-7">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">1</span>
              Shipping Details
            </h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="shippingPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="10-digit mobile number" className="bg-secondary/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="shippingAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl>
                        <Input placeholder="House/Flat No., Building Name, Street" className="bg-secondary/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="shippingCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Bangalore" className="bg-secondary/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingPincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pincode</FormLabel>
                        <FormControl>
                          <Input placeholder="6 digits" maxLength={6} className="bg-secondary/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="shippingState"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Karnataka" className="bg-secondary/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Alert className="bg-primary/10 border-primary/30 mt-6">
                  <CreditCard className="h-4 w-4 text-primary" />
                  <AlertTitle className="text-primary font-bold">Secure Payment</AlertTitle>
                  <AlertDescription className="text-muted-foreground text-sm">
                    Clicking the button below will open Razorpay's secure checkout. You can pay via UPI, Credit/Debit Cards, or NetBanking.
                  </AlertDescription>
                </Alert>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-base font-bold bg-primary hover:bg-primary/90"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : `Pay ₹${cart.total.toLocaleString('en-IN')} securely`}
                </Button>
              </form>
            </Form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-secondary/20 border border-border rounded-2xl p-6 sticky top-24">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">2</span>
              Order Review
            </h2>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {cart.items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-md bg-secondary/50 border border-border overflow-hidden shrink-0">
                    <img src={item.product.imageUrl || "/macropad-3x3.png"} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="font-medium text-sm text-foreground line-clamp-1">{item.product.name}</h4>
                    <p className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium text-sm flex items-center">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
            
            <Separator className="my-6 bg-border" />
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground">₹{cart.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-green-500">Free</span>
              </div>
            </div>
            
            <Separator className="my-6 bg-border" />
            
            <div className="flex justify-between items-end">
              <span className="font-bold text-foreground">Total</span>
              <span className="text-2xl font-bold text-foreground">₹{cart.total.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-right">Includes all taxes</p>
          </div>
        </div>
      </div>
    </div>
  );
}
