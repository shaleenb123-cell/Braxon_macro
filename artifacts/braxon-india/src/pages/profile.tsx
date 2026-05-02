import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useGetUserProfile, useUpsertUserProfile, getGetUserProfileQueryKey } from "@workspace/api-client-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { User as UserIcon, Save, Mail } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
});

export default function Profile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useGetUserProfile({
    query: { enabled: !!isSignedIn }
  });

  const upsertProfileMutation = useUpsertUserProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
        toast({
          title: "Profile Updated",
          description: "Your shipping information has been saved.",
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to update profile",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || "",
        phone: profile.phone || "",
        address: profile.address || "",
        city: profile.city || "",
        state: profile.state || "",
        pincode: profile.pincode || "",
      });
    } else if (user) {
      form.reset({
        name: user.fullName || "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      });
    }
  }, [profile, user, form]);

  if (!isLoaded) return <div className="min-h-[50vh]" />;

  if (!isSignedIn) {
    setLocation("/sign-in");
    return null;
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    upsertProfileMutation.mutate({ data: values });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <UserIcon className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold text-foreground">Account Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar / Identity Info */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm">
            <div className="w-24 h-24 mx-auto bg-secondary/50 rounded-full border-2 border-primary/20 overflow-hidden mb-4 flex items-center justify-center">
              {user?.imageUrl ? (
                <img src={user.imageUrl} alt={user.fullName || "User"} className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-12 h-12 text-muted-foreground" />
              )}
            </div>
            <h2 className="font-bold text-lg text-foreground truncate">{user?.fullName}</h2>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-1">
              <Mail className="h-3 w-3" />
              <span className="truncate">{user?.primaryEmailAddress?.emailAddress}</span>
            </div>
            <div className="mt-6 text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg border border-border text-left">
              Account managed via Clerk Authentication. Email and password changes are handled securely via your provider.
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-8">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="font-bold text-xl text-foreground mb-2">Shipping Information</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Update your default shipping address for faster checkout.
            </p>

            <Separator className="mb-6 bg-border" />

            {isLoading ? (
              <div className="space-y-6">
                <Skeleton className="h-10 w-full bg-secondary" />
                <Skeleton className="h-10 w-full bg-secondary" />
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-10 w-full bg-secondary" />
                  <Skeleton className="h-10 w-full bg-secondary" />
                </div>
                <Skeleton className="h-12 w-32 bg-secondary" />
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="10-digit number" className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Street Address</FormLabel>
                          <FormControl>
                            <Input placeholder="House/Flat No., Street" className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="pincode"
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

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>State</FormLabel>
                          <FormControl>
                            <Input className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="font-bold"
                    disabled={upsertProfileMutation.isPending}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {upsertProfileMutation.isPending ? "Saving..." : "Save Profile"}
                  </Button>
                </form>
              </Form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
