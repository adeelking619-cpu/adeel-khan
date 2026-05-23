import { useState, useRef, useEffect, useMemo, FormEvent } from "react";
import { DeliveryState } from "../types";
import { MapPin, Phone, Star, Send, Loader2, Navigation, MessageSquare, Clock, CheckCircle } from "lucide-react";

interface DeliveryTrackerProps {
  delivery: DeliveryState;
  onSendMessage: (text: string) => Promise<void>;
  isSendingMessage: boolean;
}

export default function DeliveryTracker({ delivery, onSendMessage, isSendingMessage }: DeliveryTrackerProps) {
  const [chatInput, setChatInput] = useState("");
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Scroll chats to bottom when log updates
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [delivery.chatHistory]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSendingMessage) return;

    const temp = chatInput;
    setChatInput("");
    await onSendMessage(temp);
  };

  const statusMilestones = useMemo(() => {
    const list = [
      { key: "preparing", title: "Preparing & Packing", desc: "Dave is cooling fresh greens and packing footwear." },
      { key: "transit", title: "Out for Delivery", desc: "Scoooter transit active. Navigation grid coordinated." },
      { key: "delivered", title: "Arrived Safely", desc: "Dave has arrived. Retrieve your purchase package!" },
    ];
    return list;
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {delivery.status === "idle" ? (
        /* Empty state - Order not placed yet */
        <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center bg-white space-y-4 max-w-lg mx-auto">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-700 shadow-sm">
            <Navigation className="h-7 w-7 text-emerald-650" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-800">Live Delivery Tracker Dormant</h3>
            <p className="text-xs text-slate-405 leading-relaxed font-sans">
              No active delivery found. Place an order on our Storefront and complete secure payment to spawn the GPS companion coordinates.
            </p>
          </div>
          <p className="text-[9px] text-emerald-600 font-mono tracking-widest uppercase font-bold">
            Simulated GPS & Gemini Companion Loop Active
          </p>
        </div>
      ) : (
        /* Active GPS tracking and driver live system */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main map and status progress */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Status card */}
            <div className="rounded-3xl border border-slate-100 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-600 font-mono tracking-wider uppercase">Order Active: {delivery.orderId}</span>
                  <h3 className="text-base font-bold text-slate-805 leading-tight">
                    {delivery.status === "preparing" && "Packing Footwear & Grocery coolers..."}
                    {delivery.status === "transit" && "Dave is navigating transit blocks..."}
                    {delivery.status === "delivered" && "Your package has arrived safely!"}
                  </h3>
                </div>
                
                {/* Countdown ETA Badge */}
                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3 text-center min-w-[70px]">
                  <Clock className="h-4.5 w-4.5 text-emerald-600 mx-auto mb-1" />
                  <span className="text-lg font-black text-emerald-900 font-mono block leading-none">{delivery.eta}</span>
                  <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-1">mins</span>
                </div>
              </div>

              {/* Progress Milestones Checklist */}
              <div className="relative pt-2">
                <div className="absolute left-[13px] top-4 bottom-4 w-0.5 bg-slate-100" />
                
                <div className="space-y-4">
                  {statusMilestones.map((milestone) => {
                    const isCompleted = 
                      (milestone.key === "preparing" && (delivery.status === "transit" || delivery.status === "delivered")) ||
                      (milestone.key === "transit" && delivery.status === "delivered") ||
                      (delivery.status === milestone.key);

                    const isActive = delivery.status === milestone.key;

                    return (
                      <div key={milestone.key} className="flex gap-4 items-start relative z-10">
                        <div className={`h-7 w-7 rounded-full flex items-center justify-center border-2 transition ${
                          isCompleted 
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                            : isActive
                              ? "bg-amber-100 border-amber-400 text-amber-700 animate-pulse"
                              : "bg-white border-slate-200 text-slate-300"
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <span className="text-xs font-mono font-bold">●</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className={`text-xs font-bold ${isActive ? "text-amber-800" : isCompleted ? "text-slate-800" : "text-slate-400"}`}>
                            {milestone.title} {isActive && "• Live"}
                          </h4>
                          <p className="text-[10px] text-slate-450 font-sans mt-0.5 leading-relaxed">{milestone.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Custom SVG grid map representing town streets */}
            <div className="rounded-3xl border border-slate-150 bg-slate-50 overflow-hidden relative shadow-inner">
              
              {/* Map header */}
              <div className="absolute top-4 left-4 z-10 bg-white border border-slate-150 rounded-full px-3.5 py-1 text-[10px] font-semibold text-slate-650 flex items-center gap-1.5 shadow-sm uppercase tracking-wider font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>scooter telemetry node tracking</span>
              </div>

              {/* Grid Canvas Map */}
              <svg 
                viewBox="0 0 100 100" 
                className="w-full aspect-[4/3] bg-slate-50 p-2 animate-fade-in"
                id="live-gps-svg"
              >
                {/* Gridlines */}
                <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0,0,0,0.02)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)" />

                {/* Simulated Street roads connecting dots */}
                <line x1="15" y1="80" x2="30" y2="75" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="30" y1="75" x2="42" y2="55" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="42" y1="55" x2="55" y2="58" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="55" y1="58" x2="68" y2="38" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="68" y1="38" x2="80" y2="20" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="3,3" />

                {/* Landmark Landmarks */}
                {/* Depot */}
                <circle cx="15" cy="80" r="4.5" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="15" cy="80" r="1.5" fill="#10b981" />
                <text x="15" y="87" fontSize="2.2" fontWeight="bold" fill="#047857" textAnchor="middle" fontFamily="sans-serif">
                  Buddy Hub Depot
                </text>

                {/* Outlet */}
                <circle cx="42" cy="55" r="4.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="42" cy="55" r="1.5" fill="#64748b" />
                <text x="42" y="49" fontSize="2.2" fontWeight="bold" fill="#334155" textAnchor="middle" fontFamily="sans-serif">
                  Footwear Depot
                </text>

                {/* Home */}
                <polygon points="80,18 83,21 77,21" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="80" cy="20" r="1.5" fill="#10b981" />
                <text x="80" y="26" fontSize="2.2" fontWeight="bold" fill="#047857" textAnchor="middle" fontFamily="sans-serif">
                  Your Address
                </text>

                {/* Secondary decoration block */}
                <circle cx="70" cy="70" r="8" fill="rgba(16, 185, 129, 0.03)" />
                <text x="70" y="71" fontSize="2.2" fill="#047857" opacity="0.3" textAnchor="middle" fontFamily="monospace">Parklands 🌲</text>
                
                <rect x="18" y="25" width="15" height="10" rx="2" fill="rgba(0, 0, 0, 0.01)" stroke="rgba(0,0,0,0.04)" strokeWidth="0.5" />
                <text x="25.5" y="31" fontSize="2.2" fill="#475569" opacity="0.4" textAnchor="middle" fontFamily="monospace">Downtown Blocks</text>

                {/* Moving Driver Dave Scooter Indicator */}
                <g className="transition duration-1000 ease-out">
                  <circle cx={delivery.coordinates.x} cy={delivery.coordinates.y} r="6" fill="rgba(16, 185, 129, 0.15)" className="animate-ping" style={{ transformOrigin: `${delivery.coordinates.x}px ${delivery.coordinates.y}px` }} />
                  <circle cx={delivery.coordinates.x} cy={delivery.coordinates.y} r="4" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={delivery.coordinates.x} y={delivery.coordinates.y + 0.5} fontSize="2.8" fill="#ffffff" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
                    🛵
                  </text>
                  <text x={delivery.coordinates.x} y={delivery.coordinates.y - 7} fontSize="2.3" fontWeight="bold" fill="#0f172a" textAnchor="middle" fontFamily="sans-serif">
                    DAVE ({delivery.progress}%)
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Chat with Dave Column */}
          <div className="lg:col-span-5 h-full">
            <div className="rounded-3xl border border-slate-100 bg-white shadow-sm flex flex-col h-[520px] justify-between overflow-hidden">
              
              {/* Box Header driver details */}
              <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={delivery.driverAvatar}
                    alt={delivery.driverName}
                    className="h-10 w-10 rounded-full object-cover border-2 border-white/20"
                  />
                  <div>
                    <h4 className="text-xs font-semibold font-sans flex items-center gap-1 text-white">
                      {delivery.driverName}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[9px] text-slate-400 font-medium font-mono uppercase tracking-wider">
                      <span className="flex items-center gap-0.5 text-yellow-400">
                        <Star className="h-2.5 w-2.5 fill-yellow-450" />
                        {delivery.driverRating}
                      </span>
                      <span>• Driver Companion</span>
                    </div>
                  </div>
                </div>
                
                <a 
                  href={`tel:${delivery.driverPhone}`} 
                  className="bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition text-white"
                >
                  <Phone className="h-4 w-4" />
                </a>
              </div>

              {/* Chat Dialog logs */}
              <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-3.5 scrollbar-thin">
                {delivery.chatHistory.map((msg) => {
                  const isUser = msg.sender === "user";
                  const isSys = msg.sender === "system";

                  if (isSys) {
                    return (
                      <div key={msg.id} className="text-center">
                        <span className="inline-block rounded-full bg-slate-200/60 px-3 py-1 text-[9px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-normal shadow-sm ${
                        isUser 
                          ? "bg-slate-900 text-white rounded-br-none" 
                          : "bg-white text-slate-700 rounded-bl-none border border-slate-100"
                      }`}>
                        <p className="font-sans whitespace-pre-wrap">{msg.text}</p>
                        <span className="text-[8px] mt-1 block text-right font-mono opacity-50 block uppercase">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Driver is writing visual bubble */}
                {isSendingMessage && (
                  <div className="flex justify-start">
                    <div className="bg-white text-slate-400 rounded-2xl px-4 py-2 border border-slate-100 rounded-bl-none flex items-center gap-1.5 shadow-sm text-xs">
                      <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />
                      <span className="text-[10px] font-mono uppercase text-slate-400">coordinates parsing...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Messaging Form */}
              <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                <input
                  type="text"
                  placeholder={delivery.status === "delivered" ? "Order Delivered! Chat offline." : "Say hi or write a special delivery instruction..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isSendingMessage || delivery.status === "delivered"}
                  className="flex-1 rounded-full border border-slate-150 bg-slate-50 px-4 py-2.5 text-xs outline-none focus:border-emerald-500 focus:bg-white transition"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isSendingMessage || delivery.status === "delivered"}
                  className="rounded-full bg-slate-900 hover:bg-slate-800 text-white p-2.5 transition disabled:bg-slate-100 disabled:text-slate-300 shadow-sm"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
