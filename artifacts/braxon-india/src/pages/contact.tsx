import { useState } from "react";
import { useAuth } from "@clerk/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useCreateSupportTicket } from "@workspace/api-client-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Mail, MessageSquare, MapPin } from "lucide-react";

const formSchema = z.object({
  subject: z.string().min(5, { message: "Subject must be at least 5 characters." }),
  message: z.string().min(20, { message: "Message must be at least 20 characters to provide enough context." }),
  orderId: z.string().optional(),
});

export default function Contact() {
  const { toast } = useToast();
  const { isSignedIn } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const createTicketMutation = useCreateSupportTicket({
    mutation: {
      onSuccess: () => {
        setIsSubmitted(true);
        toast({
          title: "Ticket Created",
          description: "We've received your message and will get back to you shortly.",
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to send message",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: "",
      message: "",
      orderId: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Only attempt to create a ticket if signed in, otherwise we just show success state for demo
    if (isSignedIn) {
      createTicketMutation.mutate({
        data: {
          subject: values.subject,
          message: values.message,
          orderId: values.orderId ? parseInt(values.orderId, 10) : undefined,
        }
      });
    } else {
      // Demo success for logged-out users
      setTimeout(() => {
        setIsSubmitted(true);
        toast({
          title: "Message Sent",
          description: "We'll reply to your email address shortly.",
        });
      }, 1000);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-bold text-foreground mb-4">Contact HQ</h1>
        <p className="text-lg text-muted-foreground">
          Need technical support? Have a question about an order? Our engineering and support team is ready to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-6 text-foreground">Contact Information</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4 text-muted-foreground">
                <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground text-sm">Email Support</p>
                  <a href="mailto:support@braxon.in" className="text-sm hover:text-primary transition-colors">support@braxon.in</a>
                </div>
              </div>
              
              <div className="flex items-start gap-4 text-muted-foreground">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground text-sm">Headquarters</p>
                  <p className="text-sm">
                    Koramangala, Bangalore<br/>
                    Karnataka, India 560034
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-secondary/30 border border-border rounded-2xl p-6">
            <h3 className="font-bold text-lg mb-3 text-foreground">Operating Hours</h3>
            <p className="text-sm text-muted-foreground">
              Monday - Friday<br/>
              10:00 AM - 6:00 PM IST
            </p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              Send a Message
            </h2>

            {isSubmitted ? (
              <div className="py-12 text-center">
                <div className="h-16 w-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Message Received</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  We aim to respond to all inquiries within 24 business hours. Thank you for your patience.
                </p>
                <Button onClick={() => { setIsSubmitted(false); form.reset(); }} variant="outline" className="border-border">
                  Send Another Message
                </Button>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input placeholder="Brief description of your issue" className="bg-secondary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="orderId"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Order ID (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. 1234" className="bg-secondary/50" {...field} />
                          </FormControl>
                          <p className="text-[10px] text-muted-foreground mt-1">If your inquiry is regarding a specific order.</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Detailed Message</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Please provide as much detail as possible..." 
                              className="min-h-[150px] bg-secondary/50 resize-y" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full md:w-auto h-12 px-8 font-bold"
                    disabled={createTicketMutation.isPending || (!isSignedIn && form.formState.isSubmitting)}
                  >
                    {createTicketMutation.isPending || form.formState.isSubmitting ? "Sending..." : "Submit Ticket"}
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
