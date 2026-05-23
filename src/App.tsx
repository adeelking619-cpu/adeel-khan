import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Product, CartItem, SecurePaymentDetails, SecurePaymentResponse, DeliveryState } from "./types";
import Navbar from "./components/Navbar";
import Storefront from "./components/Storefront";
import Checkout from "./components/Checkout";
import DeliveryTracker from "./components/DeliveryTracker";
import GeminiAssistant from "./components/GeminiAssistant";
import { Sparkles, Terminal, HeartHandshake, AlertCircle } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("store");
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Real-time EventSource Stream states
  const [sseStatus, setSseStatus] = useState<"connecting" | "live" | "offline">("connecting");

  // Delivery simulation states
  const [isOrderActive, setIsOrderActive] = useState<boolean>(false);
  const [delivery, setDelivery] = useState<DeliveryState>({
    orderId: "",
    status: "idle",
    driverName: "Dave Thompson",
    driverPhone: "+1 (555) 732-2839",
    driverAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    driverRating: 4.9,
    coordinates: { x: 15, y: 80 },
    eta: 0,
    progress: 0,
    chatHistory: [],
    lastUpdate: "",
  });

  // Secure Checkout State cache
  const [lastPaymentResponse, setLastPaymentResponse] = useState<SecurePaymentResponse | null>(null);
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);

  // 1. Establish SSE real-time stock sync
  useEffect(() => {
    let devPrefix = "";
    // Connect SSE EventSource
    const eventSource = new EventSource(`${devPrefix}/api/inventory/stream`);

    eventSource.onopen = () => {
      setSseStatus("live");
    };

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        setProducts(payload);
      } catch (err) {
        console.error("Failed to parse stock sync streams:", err);
      }
    };

    eventSource.onerror = () => {
      setSseStatus("offline");
    };

    // Pull products on startup as general fallback
    const fetchFallback = async () => {
      try {
        const res = await fetch("/api/inventory");
        const list = await res.json();
        setProducts(list);
      } catch (err) {
        console.error("Could not fetch inventory fallback:", err);
      }
    };
    fetchFallback();

    return () => {
      eventSource.close();
    };
  }, []);

  // 2. Delivery fast-polling GPS coordinator
  useEffect(() => {
    let trackerInterval: any;
    if (isOrderActive) {
      trackerInterval = setInterval(async () => {
        try {
          const res = await fetch("/api/delivery");
          const update = await res.json() as DeliveryState;
          setDelivery(update);
          if (update.status === "delivered") {
            setIsOrderActive(false); // Settle poller when arrived
          }
        } catch (err) {
          console.error("Error polling delivery coordinates:", err);
        }
      }, 3000);
    }
    return () => clearInterval(trackerInterval);
  }, [isOrderActive]);

  // Cart operations
  const addToCart = (product: Product, quantity: number) => {
    setCart((prev) => {
      const match = prev.find((item) => item.product.id === product.id);
      if (match) {
        // cap by stock limit
        const newQty = Math.min(product.stock, match.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const productDef = products.find((p) => p.id === productId);
    if (!productDef) return;

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(productDef.stock, quantity) }
          : item
      )
    );
  };

  const resetCart = () => {
    setCart([]);
  };

  // Submit payment checkout secure call
  const handlePaymentSubmit = async (details: SecurePaymentDetails): Promise<SecurePaymentResponse | null> => {
    try {
      const payload = {
        cart: cart.map((c) => ({ id: c.product.id, qty: c.quantity })),
        paymentDetails: details,
      };

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as SecurePaymentResponse;
      setLastPaymentResponse(data);

      if (data.success) {
        setIsOrderActive(true); // Fire GPS coordinate tracker active loop
      }
      return data;
    } catch (err) {
      console.error("Payment clearing request failed on grid:", err);
      return null;
    }
  };

  // Chat message send handler
  const handleSendMessageToDriver = async (text: string) => {
    setIsSendingMessage(true);
    try {
      const res = await fetch("/api/delivery/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          cartItems: cart.map((c) => `${c.product.name} (x${c.quantity})`),
        }),
      });
      const updatedDelivery = (await res.json()) as DeliveryState;
      setDelivery(updatedDelivery);
    } catch (err) {
      console.error("Driver chat endpoint error:", err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cart.reduce((tot, item) => tot + item.quantity, 0)}
        sseStatus={sseStatus}
        isOrderActive={isOrderActive || delivery.status === "delivered"}
      />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-8">
        {/* Banner notification warning for offline fallback status */}
        {sseStatus === "offline" && (
          <div className="mb-6 rounded-xl bg-amber-50 p-3.5 text-xs text-amber-700 border border-amber-250 flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            <span>
              <strong>Real-time Stock offline warning:</strong> Connection to our backend broker is standard but streaming endpoints took an exception. Falls back to manual active updates.
            </span>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === "store" && (
              <Storefront
                products={products}
                cart={cart}
                addToCart={addToCart}
                removeFromCart={removeFromCart}
                updateQuantity={updateQuantity}
                onProceedToCheckout={() => setActiveTab("checkout")}
              />
            )}

            {activeTab === "checkout" && (
              <Checkout
                cart={cart}
                onSubmitPayment={handlePaymentSubmit}
                lastResponse={lastPaymentResponse}
                resetCart={resetCart}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === "tracker" && (
              <DeliveryTracker
                delivery={delivery}
                onSendMessage={handleSendMessageToDriver}
                isSendingMessage={isSendingMessage}
              />
            )}

            {activeTab === "assistant" && (
              <GeminiAssistant
                cart={cart}
                products={products}
                addToCart={addToCart}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Branding section */}
      <footer className="border-t border-gray-100 bg-white py-8 mt-12 text-center text-xs text-gray-400 font-sans space-y-2">
        <div className="flex h-6 items-center justify-center gap-1 text-gray-500 font-bold font-sans">
          <span>BUDDY BUY</span>
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
          <span className="text-[10px] tracking-widest text-indigo-500 font-mono">EST 2026</span>
        </div>
        <p className="max-w-md mx-auto leading-normal">
          Buddy Buy brings together organic farming groceries and stylish sports footwear. Pay over certified PCI networks and stream live vehicle positioning node tracking.
        </p>
        <p className="text-[10px] text-gray-300 font-mono">
          PCI-DSS token encryption: AES-256 standard. Gemini Agent Core integrated.
        </p>
      </footer>
    </div>
  );
}
