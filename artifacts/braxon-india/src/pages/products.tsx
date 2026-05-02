import { useState } from "react";
import { useSearch } from "wouter";
import { Search, Filter, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/product-card";
import { useListProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const initialSearch = searchParams.get("search") || "";
  const initialSize = searchParams.get("size") || "";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [sizeFilter, setSizeFilter] = useState<string>(initialSize);

  const { data: products, isLoading } = useListProducts({
    search: debouncedSearch || undefined,
  });

  // Since the API hook might not support filtering by custom fields like 'size' perfectly out of the box in the generic list,
  // we filter client side for sizes if the API returns all.
  const filteredProducts = products?.filter(p => {
    if (sizeFilter && p.size !== sizeFilter) return false;
    return true;
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // Simple debounce simulation
    setTimeout(() => {
      setDebouncedSearch(e.target.value);
    }, 500);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSizeFilter("");
  };

  const hasActiveFilters = debouncedSearch !== "" || sizeFilter !== "";

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Our Arsenal</h1>
          <p className="text-muted-foreground text-lg">Hyper-productive macropads for every workflow.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-10 bg-secondary/50 border-border"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 border-border bg-secondary/50">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-card border-border">
              <SheetHeader>
                <SheetTitle className="text-foreground">Filters</SheetTitle>
                <SheetDescription>
                  Refine the product selection.
                </SheetDescription>
              </SheetHeader>
              
              <div className="py-8 space-y-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground">Size Layout</h3>
                  <ToggleGroup type="single" value={sizeFilter} onValueChange={setSizeFilter} className="justify-start">
                    <ToggleGroupItem value="3x3" aria-label="Toggle 3x3" className="border border-border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                      3x3 (9 Keys)
                    </ToggleGroupItem>
                    <ToggleGroupItem value="3x4" aria-label="Toggle 3x4" className="border border-border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                      3x4 (12 Keys)
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>

                {hasActiveFilters && (
                  <Button variant="outline" className="w-full" onClick={clearFilters}>
                    <X className="mr-2 h-4 w-4" /> Clear All Filters
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-8">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {sizeFilter && (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Size: {sizeFilter}
              <button onClick={() => setSizeFilter("")} className="hover:text-foreground">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {debouncedSearch && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground">
              Search: "{debouncedSearch}"
              <button onClick={() => { setSearchQuery(""); setDebouncedSearch(""); }} className="hover:text-primary">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-square w-full rounded-xl bg-secondary" />
              <Skeleton className="h-6 w-2/3 bg-secondary" />
              <Skeleton className="h-4 w-full bg-secondary" />
              <Skeleton className="h-6 w-1/3 bg-secondary" />
            </div>
          ))}
        </div>
      ) : filteredProducts && filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-2xl bg-secondary/20">
          <Filter className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold text-foreground mb-2">No models found</h3>
          <p className="text-muted-foreground mb-6 max-w-md">
            We couldn't find any macropads matching your current filters. Try broadening your search.
          </p>
          <Button onClick={clearFilters} variant="outline" className="border-primary text-primary">
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
