import { useListFaqs } from "@workspace/api-client-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle } from "lucide-react";

export default function Faq() {
  const { data: faqs, isLoading } = useListFaqs();

  // Group FAQs by category
  const groupedFaqs = faqs?.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, typeof faqs>);

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <HelpCircle className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold text-foreground mb-4">Frequently Asked Questions</h1>
        <p className="text-lg text-muted-foreground">
          Everything you need to know about our hardware, shipping, and warranty.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2, 3].map(group => (
            <div key={group} className="space-y-4">
              <Skeleton className="h-8 w-48 bg-secondary" />
              {[1, 2, 3].map(item => (
                <Skeleton key={item} className="h-16 w-full bg-secondary" />
              ))}
            </div>
          ))}
        </div>
      ) : !faqs || faqs.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          FAQ content is currently being updated.
        </div>
      ) : (
        <div className="space-y-12">
          {Object.entries(groupedFaqs || {}).map(([category, categoryFaqs]) => (
            <div key={category}>
              <h2 className="text-2xl font-bold text-foreground mb-6 capitalize tracking-tight">
                {category.replace('_', ' ')}
              </h2>
              <Accordion type="multiple" className="w-full space-y-4">
                {categoryFaqs.map((faq) => (
                  <AccordionItem 
                    key={faq.id} 
                    value={`item-${faq.id}`}
                    className="border border-border bg-card rounded-xl px-6 overflow-hidden"
                  >
                    <AccordionTrigger className="text-left font-medium hover:text-primary transition-colors py-4">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
