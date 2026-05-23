import { ShoppingBasket, Truck, Sparkles, ShieldCheck } from "lucide-react";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  sseStatus: "connecting" | "live" | "offline";
  isOrderActive: boolean;
}

export default function Navbar({ activeTab, setActiveTab, cartCount, sseStatus, isOrderActive }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <span className="text-xl font-bold font-sans tracking-tight">B</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800 font-sans flex items-center gap-1.5 leading-none">
              Buddy Buy
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-widest font-mono">Clean Market Hub</p>
          </div>
        </div>

        {/* Live sync indicators */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 font-mono text-xs">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                sseStatus === "live" ? "bg-emerald-400" : sseStatus === "connecting" ? "bg-yellow-400" : "bg-rose-400"
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                sseStatus === "live" ? "bg-emerald-500" : sseStatus === "connecting" ? "bg-yellow-500" : "bg-rose-500"
              }`}></span>
            </span>
            <span className="text-slate-500 font-medium lowercase">
              {sseStatus === "live" ? "live inventory" : sseStatus === "connecting" ? "connecting..." : "offline sync"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 font-mono text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="lowercase">secure encryption</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("store")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              activeTab === "store"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <ShoppingBasket className="h-4 w-4" />
            <span className="hidden sm:inline">Storefront</span>
          </button>

          <button
            onClick={() => setActiveTab("checkout")}
            className={`relative flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              activeTab === "checkout"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Checkout</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("tracker")}
            className={`relative flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              activeTab === "tracker"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Truck className="h-4 w-4" />
            <span>Tracker</span>
            {isOrderActive && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("assistant")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              activeTab === "assistant"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden md:inline">Gourmet AI</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
