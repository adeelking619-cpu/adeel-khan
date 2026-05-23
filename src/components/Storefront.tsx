import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Product, CartItem } from "../types";
import { Search, SlidersHorizontal, ShoppingCart, AlertCircle, Sparkles, Filter, TrendingUp } from "lucide-react";

interface StorefrontProps {
  products: Product[];
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  onProceedToCheckout: () => void;
}

export default function Storefront({
  products,
  cart,
  addToCart,
  removeFromCart,
  updateQuantity,
  onProceedToCheckout,
}: StorefrontProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "price-asc" | "price-desc" | "popularity">("popularity");

  // Track product stock changes to show subtle visual flash indicators
  const categories = useMemo(() => {
    const list = new Set(products.map((p) => p.category));
    return ["all", ...Array.from(list)];
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
        const matchesSearch =
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "popularity") return b.popularity - a.popularity;
        return 0;
      });
  }, [products, searchTerm, selectedCategory, sortBy]);

  const cartTotal = useMemo(() => {
    return cart.reduce((tot, item) => tot + item.product.price * item.quantity, 0);
  }, [cart]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters and Controls Bar */}
      <div className="lg:col-span-3 space-y-6">
        {/* Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-emerald-600 p-6 sm:p-8 text-white shadow-sm flex flex-col justify-between">
          <div className="relative z-10 max-w-xl space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 font-mono text-[10px] font-semibold text-white tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
              <span>BUDDY WEEK METROPOLITAN</span>
            </div>
            <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl font-sans">
              Dynamic Groceries & Styled Footwear
            </h2>
            <p className="text-xs text-emerald-50 leading-relaxed max-w-md">
              Order premium fresh organic produce alongside curated modern footwear. Enjoy live synchronous updates and zero-hassle delivery trackers.
            </p>
          </div>
          <span className="absolute -right-8 -bottom-10 text-9xl opacity-20 rotate-12 select-none">🥑👟</span>
        </div>

        {/* Search, Categories Filter, Sort */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search bananas, milk, runners, boots..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="search-input"
              className="w-full rounded-full border border-slate-150 bg-white pl-11 pr-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-sans bg-white px-3 py-2 rounded-full border border-slate-200">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                id="sort-select"
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 items-center overflow-x-auto pb-1">
          <span className="text-[10px] font-bold text-slate-400 mr-2 flex items-center gap-1 tracking-wider uppercase font-mono">
            <Filter className="h-3 w-3" /> filter
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {cat === "all" ? "All Items" : cat}
            </button>
          ))}
        </div>

        {/* Grid display products */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center text-slate-400 space-y-2 bg-white">
            <AlertCircle className="h-10 w-10 mx-auto text-slate-300" />
            <h3 className="text-sm font-semibold text-slate-700">No matching items found</h3>
            <p className="text-xs">Try selecting a different filter option or clear your search text.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((p) => {
                const isShoe = p.type === "shoe";
                const isOutOfStock = p.stock === 0;
                const isLowStock = p.stock > 0 && p.stock <= 8;
                
                // Check if in cart
                const cartItem = cart.find((item) => item.product.id === p.id);
                const quantityInCart = cartItem ? cartItem.quantity : 0;

                return (
                  <motion.div
                    key={p.id}
                    layoutId={`prod-card-${p.id}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col rounded-3xl border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md hover:border-slate-200 transition duration-300 relative group"
                  >
                    {/* Visual Card Image Representation */}
                    <div className="relative h-44 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden">
                      <span className="text-6xl select-none group-hover:scale-110 transition duration-300">{p.imageEmoji}</span>
                      
                      {/* Popularity Badge */}
                      {p.popularity > 90 && (
                        <div className="absolute top-3 left-3 rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1 shadow-sm">
                          <TrendingUp className="h-2.5 w-2.5 text-emerald-400" />
                          <span>Hot</span>
                        </div>
                      )}

                      {/* Type Pill */}
                      <div className="absolute top-3 right-3 rounded-full bg-white/95 border border-slate-100 px-2.5 py-0.5 text-[9px] font-bold text-slate-600 shadow-sm uppercase tracking-wider font-mono">
                        {isShoe ? "Shoes 👟" : "Fresh 🍏"}
                      </div>

                      {/* Real-time Indicator pulse */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/95 border border-slate-100 rounded-full text-[9px] text-slate-600 px-2.5 py-0.5 font-mono shadow-sm">
                        <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${isOutOfStock ? "bg-red-400" : isLowStock ? "bg-amber-400" : "bg-emerald-500"}`} />
                        <span>STOCK: {p.stock}</span>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex-1 mt-4 space-y-1">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 font-mono">{p.category}</p>
                      <h3 className="text-sm font-semibold text-slate-800" id={`prod-title-${p.id}`}>{p.name}</h3>
                      <p className="text-xs text-slate-400 font-sans line-clamp-2 min-h-[32px]">{p.description}</p>
                    </div>

                    {/* Stock Status Notification Tags */}
                    <div className="mt-2 min-h-[22px]">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 text-[9px] font-semibold text-red-600 px-2.5 py-0.5 uppercase tracking-wider font-mono">
                          restocking shortly
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-[9px] font-bold text-amber-600 px-2.5 py-0.5 uppercase tracking-wider font-mono animate-pulse">
                          low stock risk
                        </span>
                      ) : (
                        <span className="text-[9px] tracking-widest text-slate-400 font-mono uppercase bg-slate-50 px-2 py-0.5 rounded-full inline-block">available</span>
                      )}
                    </div>

                    {/* Product Footer: Price and Add */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 mt-3">
                      <div>
                        <span className="text-base font-black text-slate-800">${p.price.toFixed(2)}</span>
                        <span className="text-[9px] text-slate-400 font-mono block uppercase">per {p.units}</span>
                      </div>

                      {quantityInCart > 0 ? (
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-full p-1">
                          <button
                            onClick={() => updateQuantity(p.id, quantityInCart - 1)}
                            className="bg-white text-slate-800 hover:bg-slate-200 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                          >
                            -
                          </button>
                          <span className="text-slate-800 font-bold text-xs font-mono w-5 text-center">{quantityInCart}</span>
                          <button
                            onClick={() => updateQuantity(p.id, quantityInCart + 1)}
                            disabled={p.stock <= quantityInCart}
                            className="bg-white text-slate-800 hover:bg-slate-200 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs disabled:opacity-35"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(p, 1)}
                          disabled={isOutOfStock}
                          className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 active:scale-95 ${
                            isOutOfStock
                              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                              : "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                          }`}
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Floating Side Basket summary */}
      <div className="lg:col-span-1">
        <div className="sticky top-[86px] rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 flex items-center gap-1.5 text-sm uppercase tracking-wider font-mono">
              <ShoppingCart className="h-4.5 w-4.5 text-emerald-600" />
              Basket
            </h3>
            <span className="text-[10px] font-mono tracking-widest uppercase bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full">
              {cart.reduce((s, c) => s + c.quantity, 0)} items
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="py-8 text-center text-slate-400 space-y-2">
              <ShoppingCart className="h-8 w-8 mx-auto text-slate-200" />
              <p className="text-xs">Your shopping basket is empty. Add delicious greens or shoes to make a gorgeous pair!</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="max-h-[280px] overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex gap-2.5 text-xs items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="text-xl bg-slate-50 p-2 rounded-xl">{item.product.imageEmoji}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-800 truncate">{item.product.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {item.quantity} x ${item.product.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-800 font-mono">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total calculations */}
              <div className="space-y-2 border-t border-slate-100 pt-3.5 text-xs">
                <div className="flex justify-between text-slate-500 font-sans">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-800">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-sans">
                  <span>Delivery</span>
                  <span className="font-mono text-emerald-600 font-semibold uppercase tracking-wider text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">Free</span>
                </div>
                <div className="flex justify-between text-slate-500 font-sans">
                  <span>Estimated Taxes</span>
                  <span className="font-mono text-slate-800">$0.00</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-100 pt-3 font-sans">
                  <span>Total Amount</span>
                  <span className="font-mono text-emerald-600 text-base">${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={onProceedToCheckout}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition active:scale-[0.98] flex items-center justify-center gap-1.5 focus:outline-none shadow-sm shadow-emerald-600/10"
              >
                Go to Checkout
                <span className="font-sans font-semibold bg-emerald-500 text-emerald-50 text-[10px] px-2 py-0.5 rounded-full ml-1">
                  ${cartTotal.toFixed(2)}
                </span>
              </button>
              <p className="text-[9px] text-slate-400 text-center leading-normal font-mono">
                PCI-DSS AES-256 standard security active
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
