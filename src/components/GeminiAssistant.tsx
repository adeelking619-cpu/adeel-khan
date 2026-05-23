import { useState, useEffect } from "react";
import { CartItem } from "../types";
import { Sparkles, RefreshCw, ChefHat, ArrowRight } from "lucide-react";

interface GeminiAssistantProps {
  cart: CartItem[];
  addToCart: (product: any, quantity: number) => void;
  products: any[];
}

export default function GeminiAssistant({ cart, addToCart, products }: GeminiAssistantProps) {
  const [advice, setAdvice] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // Trigger recipe generation when cart changes or on initial tab opening
  const fetchAdvice = async () => {
    setLoading(true);
    try {
      const simplifiedCart = cart.map((item) => ({
        name: item.product.name,
        type: item.product.type,
      }));

      const res = await fetch("/api/gemini/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems: simplifiedCart }),
      });
      const data = await res.json();
      setAdvice(data.advice || "No advice formulated at this moment.");
    } catch (err) {
      console.error(err);
      setAdvice("Failed to formulate culinary styling tips. Verify key setting and try shortly.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvice();
  }, [cart]);

  // Handcrafted lightweight safe markdown elements renderer
  const renderFormattedAdvice = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-xs font-bold uppercase tracking-wider text-slate-700 mt-4 mb-2 first:mt-0 font-sans border-b border-slate-100 pb-2 flex items-center gap-1.5 font-mono">
            <ChefHat className="h-4 w-4 text-emerald-600 shrink-0" />
            {trimmed.replace("### ", "")}
          </h4>
        );
      }
      if (trimmed.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-sm font-semibold text-slate-800 mt-5 mb-2 font-sans tracking-tight">
            {trimmed.replace("## ", "")}
          </h3>
        );
      }
      if (trimmed.startsWith("# ")) {
        return (
          <h2 key={idx} className="text-base font-normal text-slate-900 mt-6 mb-3 font-sans">
            {trimmed.replace("# ", "")}
          </h2>
        );
      }
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        // Handle bold details in list item e.g. **Chef's point**:
        const content = trimmed.substring(2);
        return (
          <li key={idx} className="text-xs text-slate-650 ml-4 list-disc my-1.5 font-sans leading-relaxed">
            {parseBoldText(content)}
          </li>
        );
      }
      if (trimmed === "") {
        return <div key={idx} className="h-1.5" />;
      }
      return (
        <p key={idx} className="text-xs text-slate-650 leading-relaxed my-1.5 font-sans">
          {parseBoldText(trimmed)}
        </p>
      );
    });
  };

  // Helper to replace **bold** markup with safe elements
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-bold text-slate-900 font-sans">{part}</strong>;
      }
      return part;
    });
  };

  // Preset package buttons for users with empty basket to try
  const selectThemeBasket = (theme: "sports" | "artisan") => {
    if (theme === "sports") {
      // Comfort Trainers (s1) + Bananas (g3) + Organic Whole Milk (g4)
      const trainer = products.find((p) => p.id === "s1");
      const bananas = products.find((p) => p.id === "g3");
      const milk = products.find((p) => p.id === "g4");
      
      if (trainer) addToCart(trainer, 1);
      if (bananas) addToCart(bananas, 1);
      if (milk) addToCart(milk, 1);
    } else {
      // Artisan sourdough (g5) + Olive Oil (g7) + Classic Timber Walkers (s2)
      const bread = products.find((p) => p.id === "g5");
      const oil = products.find((p) => p.id === "g7");
      const boot = products.find((p) => p.id === "s2");

      if (bread) addToCart(bread, 1);
      if (oil) addToCart(oil, 1);
      if (boot) addToCart(boot, 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            <span>BuddyBuy AI Assistant</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-normal tracking-tight font-sans text-white">
            Gourmet Kitchen &amp; Footwear Matching
          </h2>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            Want to know what gourmet recipe you can prepare using today's items? Need to match outfit colors with those fresh sneakers? The buddy uses server-side Gemini intelligence to generate live aesthetic suggestions.
          </p>
        </div>
        <span className="absolute -right-6 -bottom-6 text-8xl opacity-10 select-none">🥑👟</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Advice Panel output */}
        <div className="md:col-span-7 space-y-4">
          <div className="rounded-3xl border border-slate-100 bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                Companion Suggestions
              </h3>
              
              <button
                onClick={fetchAdvice}
                disabled={loading}
                className="text-emerald-600 hover:text-emerald-700 disabled:text-slate-305 p-1.5 rounded transition hover:bg-slate-50 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                id="refresh-advice"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
                <span>RE-ANALYZE</span>
              </button>
            </div>

            {loading ? (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="h-7 w-7 animate-spin text-emerald-600 mx-auto" />
                <p className="text-xs text-slate-400 font-sans">Consulting Gemini culinary recipes &amp; dress pairings...</p>
              </div>
            ) : (
              <div className="space-y-1 text-left">
                {renderFormattedAdvice(advice)}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic packages choices sidebar */}
        <div className="md:col-span-5 space-y-6">
          <div className="rounded-3xl border border-slate-150 bg-slate-50 p-5 sm:p-6 space-y-4 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono border-b border-slate-200 pb-2">
              🧪 Combo Presets
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              Empty cart? Tap a pre-crafted combination pack below to load groceries and shoes. Watch the AI formulate suggestions right away:
            </p>

            <div className="space-y-3">
              
              {/* Preset 1 */}
              <button
                onClick={() => selectThemeBasket("sports")}
                className="w-full text-left bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-200 p-4 rounded-2xl transition flex flex-col gap-1.5 focus:outline-none cursor-pointer"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs font-bold text-slate-800 font-sans flex items-center gap-1">
                    👟🍌 Sports Smoothie Pack
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <p className="text-[10px] text-slate-450 leading-relaxed font-sans">
                  Adds Comfort Trainers, Golden Bananas and Whole Milk. Healthy morning vibes.
                </p>
              </button>

              {/* Preset 2 */}
              <button
                onClick={() => selectThemeBasket("artisan")}
                className="w-full text-left bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-200 p-4 rounded-2xl transition flex flex-col gap-1.5 focus:outline-none cursor-pointer"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs font-bold text-slate-800 font-sans flex items-center gap-1">
                    🥖🥾 Artisan Hiking Combo
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <p className="text-[10px] text-slate-450 leading-relaxed font-sans">
                  Adds Sourdough Bread, Premium Olive Oil, and Timber Walkers boots. Woodsy autumn walks.
                </p>
              </button>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
