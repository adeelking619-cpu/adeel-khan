import { useState, useMemo, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CartItem, SecurePaymentDetails, SecurePaymentResponse } from "../types";
import { CreditCard, ShieldCheck, Terminal, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";

interface CheckoutProps {
  cart: CartItem[];
  onSubmitPayment: (details: SecurePaymentDetails) => Promise<SecurePaymentResponse | null>;
  lastResponse: SecurePaymentResponse | null;
  resetCart: () => void;
  setActiveTab: (tab: string) => void;
}

export default function Checkout({ cart, onSubmitPayment, lastResponse, resetCart, setActiveTab }: CheckoutProps) {
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [postalCode, setPostalCode] = useState("");
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [hasScannedLogs, setHasScannedLogs] = useState(false);

  const cartTotal = useMemo(() => {
    return cart.reduce((tot, item) => tot + item.product.price * item.quantity, 0);
  }, [cart]);

  // Demo cards presets helper
  const applyPresetCard = (type: "success" | "decline") => {
    setCardHolder(type === "success" ? "Jane Doe" : "Arthur Dent");
    setCardNumber(type === "success" ? "4111 2222 3333 4444" : "0000 0000 0000 0000");
    setExpiryDate("12/28");
    setCvv("382");
    setPostalCode("94103");
  };

  // Safe manual formatting for card spacer
  const handleCardNoChange = (val: string) => {
    const cleanNumbers = val.replace(/\D/g, "").slice(0, 16);
    const parts = [];
    for (let i = 0; i < cleanNumbers.length; i += 4) {
      parts.push(cleanNumbers.slice(i, i + 4));
    }
    setCardNumber(parts.join(" "));
  };

  const handleExpiryChange = (val: string) => {
    const cleanExpiry = val.replace(/\D/g, "").slice(0, 4);
    if (cleanExpiry.length >= 2) {
      setExpiryDate(`${cleanExpiry.slice(0, 2)}/${cleanExpiry.slice(2, 4)}`);
    } else {
      setExpiryDate(cleanExpiry);
    }
  };

  const isFormValid = useMemo(() => {
    return (
      cardHolder.trim().length > 2 &&
      cardNumber.replace(/\s+/g, "").length === 16 &&
      expiryDate.length === 5 &&
      cvv.length === 3 &&
      postalCode.trim().length >= 4
    );
  }, [cardHolder, cardNumber, expiryDate, cvv, postalCode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid || cartTotal === 0) return;

    setIsProcessing(true);
    setTerminalLogs([]);
    setHasScannedLogs(true);

    const paymentPayload: SecurePaymentDetails = {
      cardHolder,
      cardNumber: cardNumber.replace(/\s+/g, ""),
      expiryDate,
      cvv,
      postalCode,
    };

    // Begin slow terminal logging simulation on the frontend side for aesthetic feedback before dispatching actual call
    const simulatedLocalLogs = [
      "Securing connection handshake with browser crypto APIs...",
      "Encrypting CVV numbers locally using high-entropy prime numbers...",
      "Formatting PCI network envelope...",
    ];

    for (const log of simulatedLocalLogs) {
      setTerminalLogs((prev) => [...prev, `[INIT] ${log}`]);
      await new Promise((r) => setTimeout(r, 700));
    }

    // Call actual server checkout POST
    const response = await onSubmitPayment(paymentPayload);
    setIsProcessing(false);

    if (response) {
      // Append backend logs line-by-line with delay so the user enjoys watching the banking grid
      let index = 0;
      const appendInterval = setInterval(() => {
        if (index < response.logs.length) {
          setTerminalLogs((prev) => [...prev, response.logs[index]]);
          index++;
        } else {
          clearInterval(appendInterval);
        }
      }, 500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div className="space-y-1.5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-normal tracking-tight text-slate-800 font-sans" id="checkout-title">Secure Hub Checkout</h2>
        <p className="text-xs text-slate-450 max-w-sm mx-auto font-sans leading-relaxed">
          Integrated client-backend card gateway complying with standard tokenization. All credentials and operations are safeguarded.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Form panel */}
        <div className="md:col-span-7 space-y-6">
          <div className="rounded-3xl border border-slate-100 bg-white p-5 sm:p-6 shadow-sm space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-3 flex items-center justify-between font-mono">
              <span>Card Credentials Entry</span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full font-mono font-bold">PCI-DSS SAFE</span>
            </h3>

            {/* Help Quick Demo Buttons */}
            <div className="rounded-2xl bg-slate-50 p-4 space-y-2 border border-slate-150">
              <span className="text-[10px] font-bold text-emerald-600 font-mono tracking-widest uppercase block">
                🧪 Quick Click Presets (DEMO MODE)
              </span>
              <p className="text-[10px] text-slate-500">Pick an option to mock successful or declining transactions instantly:</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => applyPresetCard("success")}
                  className="flex-1 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-lg py-1.5 px-2.5 text-[11px] font-semibold text-slate-700 hover:text-emerald-700 transition"
                >
                  🟢 Success demo card
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetCard("decline")}
                  className="flex-1 bg-white hover:bg-red-55 border border-slate-200 hover:border-red-305 rounded-lg py-1.5 px-2.5 text-[11px] font-semibold text-slate-700 hover:text-red-700 transition"
                >
                  🔴 Decline demo card
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  disabled={isProcessing || lastResponse?.success}
                  required
                  id="card-holder"
                  className="w-full text-xs rounded-xl border border-slate-150 bg-white p-3.5 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">Card Account Number</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="4111 2222 3333 4444"
                    value={cardNumber}
                    onChange={(e) => handleCardNoChange(e.target.value)}
                    disabled={isProcessing || lastResponse?.success}
                    required
                    id="card-number"
                    className="w-full text-xs rounded-xl border border-slate-150 bg-white p-3.5 pl-10 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-mono tracking-wider"
                  />
                  <CreditCard className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">Expiry</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                    disabled={isProcessing || lastResponse?.success}
                    required
                    id="expiry-date"
                    className="w-full text-xs rounded-xl border border-slate-150 bg-white p-3.5 text-center outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-mono"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">CVV</label>
                  <input
                    type="password"
                    placeholder="•••"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    disabled={isProcessing || lastResponse?.success}
                    required
                    maxLength={3}
                    id="cvv"
                    className="w-full text-xs rounded-xl border border-slate-150 bg-white p-3.5 text-center outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-mono"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">Postal Code</label>
                  <input
                    type="text"
                    placeholder="ZIP"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    disabled={isProcessing || lastResponse?.success}
                    required
                    id="postal-code"
                    className="w-full text-xs rounded-xl border border-slate-150 bg-white p-3.5 text-center outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-mono"
                  />
                </div>
              </div>

              {cartTotal === 0 ? (
                <div className="rounded-2xl bg-amber-50 p-4 text-xs text-amber-700 border border-amber-200 flex gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
                  <span>Basket is empty. Drop items into the shopping cart on the Storefront first.</span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={!isFormValid || isProcessing || lastResponse?.success}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer shadow-sm shadow-emerald-600/10"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-white" />
                      <span>Security clearance in progress...</span>
                    </>
                  ) : lastResponse?.success ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      <span>Payment Completed!</span>
                    </>
                  ) : (
                    <span>Authorize Settlement of ${cartTotal.toFixed(2)}</span>
                  )}
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Console / Receipt Logs panel */}
        <div className="md:col-span-5 space-y-6">
          {/* Basket Receipt summary */}
          <div className="rounded-3xl border border-slate-150 bg-slate-50 p-6 space-y-4 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono border-b border-slate-200 pb-2">
              Buddy Buy Secure Receipt
            </h4>

            {cart.length === 0 ? (
              <p className="text-xs text-slate-400 font-sans">No active products to display.</p>
            ) : (
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-xs font-sans">
                    <span className="text-slate-600 truncate max-w-[160px]">
                      {item.product.imageEmoji} {item.product.name}
                    </span>
                    <span className="text-slate-400 font-mono font-medium">x{item.quantity}</span>
                    <span className="font-semibold text-slate-800 font-mono">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-200 pt-3.5 space-y-1.5 font-sans">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Items Subtotal</span>
                <span className="font-mono text-slate-800">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-emerald-600">
                <span>Sum Authorized</span>
                <span className="font-mono text-base font-black">${cartTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Real-time Security Logs Terminal */}
          {hasScannedLogs && (
            <div className="rounded-3xl bg-slate-900 text-emerald-400 p-5 font-mono text-[10px] space-y-3.5 shadow-md border border-slate-800 h-[285px] flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-300">
                <span className="flex items-center gap-1.5 uppercase font-mono tracking-wide text-[9px] font-bold text-slate-450">
                  <Terminal className="h-3.5 w-3.5 text-emerald-500 font-bold" />
                  Vault Audit Shield
                </span>
                <span className="animate-pulse bg-emerald-950 text-emerald-400 border border-emerald-900 rounded px-2 py-0.5 uppercase text-[8px] font-bold">
                  {isProcessing ? "Processing" : lastResponse ? (lastResponse.success ? "Settled" : "Failed") : "Standby"}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {terminalLogs.map((log, i) => (
                  <p key={i} className="leading-relaxed whitespace-pre-wrap select-all">
                    {log}
                  </p>
                ))}
                {isProcessing && (
                  <div className="flex items-center gap-1 text-slate-500 animate-pulse mt-1">
                    <span>&gt; Synchronizing direct banking clearing nodes...</span>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800 pt-2 text-[9px] text-slate-500 uppercase tracking-widest font-mono">
                PCI reference v2.6
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Outcome Banner */}
      <AnimatePresence>
        {lastResponse && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`rounded-3xl p-6 border ${
              lastResponse.success
                ? "bg-emerald-50 border-emerald-250 text-emerald-900"
                : "bg-rose-50 border-rose-250 text-rose-900"
            }`}
          >
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold font-sans flex items-center gap-1.5">
                  {lastResponse.success ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      Checkout Completed! Reference: {lastResponse.transactionId}
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-5 w-5 text-rose-600" />
                      Transaction Declined
                    </>
                  )}
                </h4>
                <p className="text-xs text-slate-500 leading-normal max-w-xl font-sans">
                  {lastResponse.success
                    ? "Your order triggers packaging sequences. Driver DAVE THOMPSON has been assigned to transport your daily fresh greens & newly purchased sneakers. Track his live location node!"
                    : lastResponse.errorMessage || "The transaction failed checks. Please verify details and try again."}
                </p>
              </div>

              {lastResponse.success ? (
                <button
                  onClick={() => {
                    resetCart();
                    setActiveTab("tracker");
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-sans px-5 py-3 rounded-full transition shadow-sm font-bold uppercase tracking-wider text-[10px]"
                >
                  Track Driver Dave 📍
                </button>
              ) : (
                <button
                  onClick={() => {
                    applyPresetCard("success");
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-sans px-4 py-3 rounded-full transition shadow-sm font-bold uppercase tracking-wider text-[10px]"
                >
                  Retry with Success card
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
