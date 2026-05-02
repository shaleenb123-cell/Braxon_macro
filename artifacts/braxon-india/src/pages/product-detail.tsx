import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { 
  useGetProduct, 
  useGetProductReviews, 
  useAddToCart,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ChevronRight, Minus, Plus, ShoppingCart, Star, CheckCircle2, ShieldCheck, Truck, Zap } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading: isProductLoading } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });

  const { data: reviews, isLoading: isReviewsLoading } = useGetProductReviews(productId, {
    query: { enabled: !!productId }
  });

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to Cart",
          description: `${quantity}x ${product?.name} added to your cart.`,
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to add to cart",
          description: error.error || "Please sign in to add items to cart.",
          variant: "destructive",
        });
        if (error.error?.toLowerCase().includes("unauthorized") || error.error?.toLowerCase().includes("login")) {
          setLocation("/sign-in");
        }
      }
    }
  });

  const handleAddToCart = () => {
    if (!product) return;
    addToCartMutation.mutate({
      data: {
        productId: product.id,
        quantity
      }
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCartMutation.mutate({
      data: {
        productId: product.id,
        quantity
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setLocation("/checkout");
      }
    });
  };

  if (isProductLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-2xl bg-secondary" />
            <div className="flex gap-4">
              <Skeleton className="h-24 w-24 rounded-lg bg-secondary" />
              <Skeleton className="h-24 w-24 rounded-lg bg-secondary" />
            </div>
          </div>
          <div className="space-y-6 pt-4">
            <Skeleton className="h-10 w-3/4 bg-secondary" />
            <Skeleton className="h-6 w-1/4 bg-secondary" />
            <Skeleton className="h-32 w-full bg-secondary" />
            <Skeleton className="h-12 w-1/3 bg-secondary" />
            <div className="flex gap-4 pt-6">
              <Skeleton className="h-14 flex-1 bg-secondary" />
              <Skeleton className="h-14 flex-1 bg-secondary" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-foreground mb-4">Product not found</h1>
        <p className="text-muted-foreground mb-8">The macropad you're looking for doesn't exist or has been removed.</p>
        <Link href="/products">
          <Button>Back to Collection</Button>
        </Link>
      </div>
    );
  }

  const allImages = [product.imageUrl, ...(product.imageUrls || [])].filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <span className="text-foreground font-medium truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-24">
        {/* Gallery */}
        <div className="space-y-6">
          <div className="aspect-square relative rounded-2xl overflow-hidden bg-secondary/30 border border-border">
            {product.isFeatured && (
              <Badge className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground px-3 py-1">
                Featured
              </Badge>
            )}
            <img 
              src={allImages[selectedImage] || "/macropad-3x3.png"} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          {allImages.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {allImages.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square w-24 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover bg-secondary/30" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="bg-secondary text-secondary-foreground border-border">
                {product.size} Layout
              </Badge>
              {product.categoryName && (
                <Badge variant="outline" className="bg-secondary text-secondary-foreground border-border">
                  {product.categoryName}
                </Badge>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1 text-primary">
                <Star className="h-5 w-5 fill-primary" />
                <span className="font-bold text-lg">{product.rating?.toFixed(1) || "5.0"}</span>
              </div>
              <span className="text-muted-foreground">{product.reviewCount || 0} reviews</span>
              <Separator orientation="vertical" className="h-5 bg-border" />
              <span className="text-sm font-mono text-muted-foreground">SKU: {product.sku}</span>
            </div>

            <div className="flex items-end gap-4 mb-6">
              <span className="text-4xl font-bold text-foreground">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xl text-muted-foreground line-through mb-1">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          <div className="space-y-6 mb-10 p-6 rounded-xl bg-secondary/20 border border-border">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">Quantity</span>
              <div className="flex items-center border border-border rounded-md bg-background">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-none hover:bg-secondary hover:text-primary"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="w-12 text-center font-medium">{quantity}</div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-none hover:bg-secondary hover:text-primary"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Button 
                size="lg" 
                variant="outline" 
                className="flex-1 h-14 border-primary text-primary hover:bg-primary/10"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
              <Button 
                size="lg" 
                className="flex-1 h-14 font-bold text-lg"
                onClick={handleBuyNow}
                disabled={addToCartMutation.isPending || product.stock === 0}
              >
                Buy Now
              </Button>
            </div>
            
            {product.stock > 0 ? (
              <p className="text-sm text-green-500 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> In Stock & Ready to Ship
              </p>
            ) : (
              <p className="text-sm text-destructive flex items-center justify-center gap-1.5">
                Out of Stock
              </p>
            )}
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-4 mt-auto">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <ShieldCheck className="h-8 w-8 text-primary opacity-80" />
              <span>1 Year Premium Warranty</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Truck className="h-8 w-8 text-primary opacity-80" />
              <span>Free Shipping across India</span>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive Tabs */}
      <Tabs defaultValue="description" className="w-full">
        <TabsList className="w-full justify-start border-b border-border rounded-none h-auto p-0 bg-transparent mb-8">
          <TabsTrigger 
            value="description" 
            className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-8 py-4 text-base font-medium transition-none"
          >
            Engineering
          </TabsTrigger>
          <TabsTrigger 
            value="specs" 
            className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-8 py-4 text-base font-medium transition-none"
          >
            Tech Specs
          </TabsTrigger>
          <TabsTrigger 
            value="reviews" 
            className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-8 py-4 text-base font-medium transition-none"
          >
            Reviews ({product.reviewCount || 0})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="description" className="mt-0">
          <div className="prose prose-invert prose-lg max-w-4xl">
            <p>{product.description}</p>
            
            {product.features && product.features.length > 0 && (
              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 not-prose">
                {product.features.map((feature, i) => (
                  <div key={i} className="flex gap-4 p-6 rounded-xl bg-secondary/30 border border-border">
                    <Zap className="h-6 w-6 text-primary shrink-0" />
                    <p className="text-foreground font-medium leading-relaxed">{feature}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="specs" className="mt-0">
          <div className="max-w-3xl rounded-xl border border-border overflow-hidden">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-border">
                <tr className="bg-secondary/20">
                  <th className="px-6 py-4 font-medium text-muted-foreground w-1/3">Layout</th>
                  <td className="px-6 py-4 text-foreground font-mono">{product.size}</td>
                </tr>
                <tr>
                  <th className="px-6 py-4 font-medium text-muted-foreground">Keys</th>
                  <td className="px-6 py-4 text-foreground font-mono">{product.keyCount}</td>
                </tr>
                <tr className="bg-secondary/20">
                  <th className="px-6 py-4 font-medium text-muted-foreground">Material</th>
                  <td className="px-6 py-4 text-foreground">CNC Machined Aluminum</td>
                </tr>
                <tr>
                  <th className="px-6 py-4 font-medium text-muted-foreground">Firmware</th>
                  <td className="px-6 py-4 text-foreground">QMK / VIA Compatible</td>
                </tr>
                <tr className="bg-secondary/20">
                  <th className="px-6 py-4 font-medium text-muted-foreground">Switches</th>
                  <td className="px-6 py-4 text-foreground">Hot-swappable MX Compatible</td>
                </tr>
                <tr>
                  <th className="px-6 py-4 font-medium text-muted-foreground">Lighting</th>
                  <td className="px-6 py-4 text-foreground">Per-key RGB</td>
                </tr>
                <tr className="bg-secondary/20">
                  <th className="px-6 py-4 font-medium text-muted-foreground">Connectivity</th>
                  <td className="px-6 py-4 text-foreground font-mono">USB Type-C</td>
                </tr>
              </tbody>
            </table>
          </div>
        </TabsContent>
        
        <TabsContent value="reviews" className="mt-0">
          <div className="max-w-4xl">
            {isReviewsLoading ? (
              <div className="space-y-6">
                {[1, 2].map(i => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl bg-secondary" />
                ))}
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="space-y-8">
                {reviews.map(review => (
                  <div key={review.id} className="p-6 rounded-xl bg-secondary/20 border border-border">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                          {review.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-foreground flex items-center gap-2">
                            {review.userName}
                            {review.verified === "true" && (
                              <Badge variant="outline" className="text-[10px] h-5 border-green-500/30 text-green-500 bg-green-500/10">Verified Buyer</Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </div>
                        </div>
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-primary text-primary' : 'text-muted'}`} />
                        ))}
                      </div>
                    </div>
                    <h4 className="font-bold text-lg mb-2">{review.title}</h4>
                    <p className="text-muted-foreground leading-relaxed">{review.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-border rounded-2xl bg-secondary/10">
                <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">No reviews yet</h3>
                <p className="text-muted-foreground">Be the first to review this macropad.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
