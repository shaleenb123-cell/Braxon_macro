import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Grid2X2, Grid3X3 } from "lucide-react";

function ProductImagePlaceholder({ size, name }: { size: string; name: string }) {
  const is3x4 = size === "3x4";
  const cols = 3;
  const rows = is3x4 ? 4 : 3;
  const total = cols * rows;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-5 bg-gradient-to-br from-secondary/60 to-secondary/20 p-6">
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className="rounded-md bg-zinc-700/60 border border-zinc-600/40 aspect-square w-9 flex items-center justify-center"
          >
            <div className="w-2 h-2 rounded-full bg-primary/40" />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono tracking-widest uppercase">
        {is3x4 ? <Grid2X2 className="h-3 w-3" /> : <Grid3X3 className="h-3 w-3" />}
        {size} Layout · {total} Keys
      </div>
      <p className="text-[10px] text-zinc-600 italic">Product image coming soon</p>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`} className="group h-full flex flex-col">
      <Card className="h-full bg-card border-border overflow-hidden rounded-xl transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] flex flex-col">
        <div className="relative aspect-square overflow-hidden bg-secondary/30">
          {product.isFeatured && (
            <Badge className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground">
              Featured
            </Badge>
          )}
          <Badge variant="outline" className="absolute top-3 right-3 z-10 bg-background/80 backdrop-blur-sm">
            {product.size}
          </Badge>
          <ProductImagePlaceholder size={product.size} name={product.name} />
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
