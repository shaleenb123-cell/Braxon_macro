import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`} className="group h-full flex flex-col">
      <Card className="h-full bg-card border-border overflow-hidden rounded-xl transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_15px_rgba(var(--primary),0.15)] flex flex-col">
        <div className="relative aspect-square overflow-hidden bg-muted/30">
          {product.isFeatured && (
            <Badge className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground">
              Featured
            </Badge>
          )}
          <Badge variant="outline" className="absolute top-3 right-3 z-10 bg-background/80 backdrop-blur-sm">
            {product.size}
          </Badge>
          <img 
            src={product.imageUrl || "/macropad-3x3.png"} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="flex items-center gap-1 mb-2 text-primary">
            <Star className="h-4 w-4 fill-primary" />
            <span className="text-sm font-medium">{product.rating?.toFixed(1) || "5.0"}</span>
            <span className="text-xs text-muted-foreground ml-1">({product.reviewCount || 0})</span>
          </div>
          <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {product.shortDescription || product.description}
          </p>
        </CardContent>
        <CardFooter className="p-5 pt-0 flex items-end justify-between mt-auto">
          <div className="flex flex-col">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-xl font-bold text-foreground">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="text-sm font-medium text-primary opacity-0 transform translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
            View Details &rarr;
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
