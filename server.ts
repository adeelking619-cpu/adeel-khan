import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { INITIAL_PRODUCTS, Product, SecurePaymentDetails, SecurePaymentResponse, DeliveryState, ChatMessage, Coordinates } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory active stores
let products: Product[] = [...INITIAL_PRODUCTS];
let sseClients: any[] = [];

// Delivery path steps from dispatch to customer
const PATH_WAYPOINTS: Coordinates[] = [
  { x: 15, y: 80 },  // Depot
  { x: 30, y: 75 },  // Main Street Junction
  { x: 42, y: 55 },  // Shoe Partnership Studio pick up complete
  { x: 55, y: 58 },  // Highway bypass
  { x: 68, y: 38 },  // Residential block entering
  { x: 80, y: 20 },  // Customer doorstep (Deliverered destination)
];

let activeDelivery: DeliveryState = {
  orderId: "",
  status: "idle",
  driverName: "Dave 'QuickFeet' Thompson",
  driverPhone: "+1 (555) 732-2839",
  driverAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  driverRating: 4.9,
  coordinates: PATH_WAYPOINTS[0],
  eta: 0,
  progress: 0,
  chatHistory: [
    {
      id: "init",
      sender: "system",
      text: "Buddy driver Dave assigned to your upcoming buy!",
      timestamp: new Date().toLocaleTimeString(),
    }
  ],
  lastUpdate: new Date().toISOString(),
};

// Lazy initialization of Gemini
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is missing. Gemini helper running in safe mockup fallback.");
    return null;
  }
  try {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    return aiClient;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
    return null;
  }
}

// System SSE Broadcast helper for real-time inventory
function broadcastInventory() {
  const json = JSON.stringify(products);
  sseClients.forEach((client) => {
    client.write(`data: ${json}\n\n`);
  });
}

// Background Simulated Inventory Activity
// Every 12 seconds, we randomly change the stock of 1 product slightly to simulate active other shoppers
setInterval(() => {
  if (products.length === 0) return;
  // Pick an index
  const index = Math.floor(Math.random() * products.length);
  const prod = products[index];
  
  // Decide if deplete or restock
  if (prod.stock <= 3) {
    // Restock
    prod.stock += Math.floor(Math.random() * 20) + 10;
  } else {
    // Deplete a few units
    const diff = Math.floor(Math.random() * 3) + 1;
    prod.stock = Math.max(0, prod.stock - diff);
  }
  
  broadcastInventory();
}, 12000);

// Background Delivery Progress Emulator
// Ticks every 4 seconds when in "transit"
setInterval(() => {
  if (activeDelivery.status !== "transit") return;

  const currentIdx = Math.floor(activeDelivery.progress / 20);
  const nextIdx = Math.min(PATH_WAYPOINTS.length - 1, currentIdx + 1);
  const targetWaypoint = PATH_WAYPOINTS[nextIdx];
  const startWaypoint = PATH_WAYPOINTS[Math.min(PATH_WAYPOINTS.length - 1, currentIdx)];

  // Linear interpolation for coordinates
  const stepPercent = (activeDelivery.progress % 20) / 20;
  const currX = startWaypoint.x + (targetWaypoint.x - startWaypoint.x) * stepPercent;
  const currY = startWaypoint.y + (targetWaypoint.y - startWaypoint.y) * stepPercent;

  activeDelivery.coordinates = { x: Math.round(currX), y: Math.round(currY) };
  activeDelivery.progress = Math.min(100, activeDelivery.progress + 4);
  activeDelivery.eta = Math.max(1, Math.ceil((100 - activeDelivery.progress) / 6));

  if (activeDelivery.progress >= 100) {
    activeDelivery.status = "delivered";
    activeDelivery.progress = 100;
    activeDelivery.eta = 0;
    activeDelivery.coordinates = PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1];
    activeDelivery.chatHistory.push({
      id: `sys-${Date.now()}`,
      sender: "system",
      text: "Buddy Driver Dave has arrived with your order! Please come retrieve your shoes and greens.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }
}, 4000);

// API Endpoints
// Get active inventory listings
app.get("/api/inventory", (req, res) => {
  res.json(products);
});

// SSE endpoint for inventory updates
app.get("/api/inventory/stream", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  // Immediately send current products
  res.write(`data: ${JSON.stringify(products)}\n\n`);

  const clientRes = res;
  sseClients.push(clientRes);

  req.on("close", () => {
    sseClients = sseClients.filter((c) => c !== clientRes);
  });
});

// Secure Checkout Clearing Processor
app.post("/api/checkout", (req, res) => {
  const { cart, paymentDetails } = req.body as { cart: { id: string; qty: number }[]; paymentDetails: SecurePaymentDetails };

  if (!cart || cart.length === 0) {
    res.status(400).json({ success: false, errorMessage: "The basket is empty. Cannot process empty orders." });
    return;
  }

  const logs: string[] = [
    `[${new Date().toLocaleTimeString()}] BuddySafe Handshake established. Target endpoint verified over HTTPS TLS 1.3...`,
    `[${new Date().toLocaleTimeString()}] Compiling PCI-DSS compliance mask for: ${paymentDetails.cardHolder || "Unknown Holder"}.`,
    `[${new Date().toLocaleTimeString()}] Zero-knowledge encryption applied to CVV & PIN credentials...`,
    `[${new Date().toLocaleTimeString()}] Triggering Buddy Shield fraud analysis engine (risk_scoring_matrix evaluated: PASS)...`,
    `[${new Date().toLocaleTimeString()}] Contacting direct card banking acquiring grid network...`,
  ];

  // Validate quantities & deduct stock
  let overLimit = false;
  let overLimitName = "";
  let totalCost = 0;

  for (const item of cart) {
    const parent = products.find((p) => p.id === item.id);
    if (!parent) continue;
    if (parent.stock < item.qty) {
      overLimit = true;
      overLimitName = parent.name;
    }
    totalCost += parent.price * item.qty;
  }

  if (overLimit) {
    logs.push(`[${new Date().toLocaleTimeString()}] TRANSACT_FAIL: Out-of-Stock mismatch triggered for '${overLimitName}'.`);
    res.json({
      success: false,
      transactionId: `TX-ERR-${Math.floor(Math.random() * 89999 + 10000)}`,
      authorizedAmount: 0,
      logs,
      errorMessage: `Could not process checkout: some products (including '${overLimitName}') went out of stock during transaction review.`,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Deduct actual quantities
  cart.forEach((item) => {
    const parent = products.find((p) => p.id === item.id);
    if (parent) {
      parent.stock -= item.qty;
    }
  });

  // Broad inventory levels right away
  broadcastInventory();

  // Block dummy sample failure digits if customer types all zeros
  const isDeclined = paymentDetails.cardNumber.replace(/\s+/g, "") === "0000000000000000";

  if (isDeclined) {
    logs.push(`[${new Date().toLocaleTimeString()}] SECURE_GATEWAY: Card issuer declined transaction. Insufficient experimental funds or invalid account rules.`);
    res.json({
      success: false,
      transactionId: `TX-DEC-${Math.floor(Math.random() * 89999 + 10000)}`,
      authorizedAmount: 0,
      logs,
      errorMessage: "The payment network declined this card. Try another card number for simulation.",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Success
  logs.push(`[${new Date().toLocaleTimeString()}] AUTHORIZED: Ledger token generated successfully.`);
  logs.push(`[${new Date().toLocaleTimeString()}] FUNDS_SETTLED: Authorized amount totaling $${totalCost.toFixed(2)} captured cleanly.`);
  logs.push(`[${new Date().toLocaleTimeString()}] DISPATCH: Forwarding grocery packing sequence to central warehouse loading bay.`);

  const txId = `TX-SET-${Math.floor(Math.random() * 899999 + 100000)}`;

  // Start Delivery Loop
  activeDelivery = {
    orderId: txId,
    status: "preparing",
    driverName: "Dave 'QuickFeet' Thompson",
    driverPhone: "+1 (555) 732-2839",
    driverAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    driverRating: 4.9,
    coordinates: PATH_WAYPOINTS[0],
    eta: 12,
    progress: 0,
    chatHistory: [
      {
        id: `sys-${Date.now()}`,
        sender: "system",
        text: `Buddy system created order ${txId}! Dave is packing your shoes and grocery items into the cooler trunk.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ],
    lastUpdate: new Date().toISOString(),
  };

  // Simulate prompt driver dispatch after 6 seconds
  setTimeout(() => {
    if (activeDelivery.orderId === txId && activeDelivery.status === "preparing") {
      activeDelivery.status = "transit";
      activeDelivery.chatHistory.push({
        id: `sys-${Date.now() + 1}`,
        sender: "system",
        text: "Dave is active! His electric scooter has departed the packing hub. Track his route on the live compass.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
  }, 6000);

  res.json({
    success: true,
    transactionId: txId,
    authorizedAmount: totalCost,
    logs,
    timestamp: new Date().toISOString(),
  });
});

// Get current delivery progress
app.get("/api/delivery", (req, res) => {
  res.json(activeDelivery);
});

// Message driver endpoint using Gemini API
app.post("/api/delivery/chat", async (req, res) => {
  const { text, cartItems } = req.body as { text: string; cartItems: string[] };

  if (!text) {
    res.status(400).json({ error: "Empty chat message" });
    return;
  }

  // Store user message
  const userMsg: ChatMessage = {
    id: `u-${Date.now()}`,
    sender: "user",
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  activeDelivery.chatHistory.push(userMsg);

  const gemini = getGemini();

  if (!gemini) {
    // Safe mockup response
    setTimeout(() => {
      const respText = `Thanks for the heads up! I'm on my scooter navigating the route. Your items are safe in my thermal backpack and shoe pockets!`;
      const systemReply: ChatMessage = {
        id: `d-${Date.now()}`,
        sender: "driver",
        text: respText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      activeDelivery.chatHistory.push(systemReply);
      res.json(activeDelivery);
    }, 1500);
    return;
  }

  try {
    const prompt = `You are Dave 'QuickFeet' Thompson, a friendly, professional, energetic delivery driver/courier for 'Buddy Buy' (grocery and local shoe shopping store).
The user is tracking your scooter on a map. They just placed an order and they sent you a direct layout chat message.
Their order cart contains physical items: ${JSON.stringify(cartItems || [])}.
The user said: "${text}".
Write a super short, conversational, and direct reply as Dave the driver. Reference their grocery items or cool shoes jokingly or supportively if appropriate. Give a quick status update about your speed or safety.
Keep it strictly under 2 sentences. Do not use AI jargon.`;

    const chatResponse = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const replyText = chatResponse.text?.trim() || "Copy that! Steering safely through the blocks, see you shortly!";

    const systemReply: ChatMessage = {
      id: `d-${Date.now()}`,
      sender: "driver",
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    activeDelivery.chatHistory.push(systemReply);
    res.json(activeDelivery);
  } catch (error) {
    console.error("Gemini driver chat failed, using fallback:", error);
    const systemReply: ChatMessage = {
      id: `d-${Date.now()}`,
      sender: "driver",
      text: "Copy that tracker notice! I'm checking the GPS route to make speedier time. Stay safe!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    activeDelivery.chatHistory.push(systemReply);
    res.json(activeDelivery);
  }
});

// Recipe and Shoe Style AI advisor via Gemini API
app.post("/api/gemini/assistant", async (req, res) => {
  const { cartItems } = req.body as { cartItems: { name: string; type: string }[] };

  const gemini = getGemini();

  if (!gemini) {
    const sampleAdvice = `### Buddy Buy Smart Advice
Looks like an amazing basket! Here is what we suggest:
- **Chef's Recipe**: With your ingredients, you can make a roasted vegetable platter with seasoned toast.
- **Shoe pairing advice**: If you got shoes today, those pairs match perfectly with light weekend jeans and fresh walks.
- *API Key Status*: Note that GEMINI_API_KEY is not defined in settings, so this content is pre-composed. Add a secret key to see live recommendations!`;
    res.json({ advice: sampleAdvice });
    return;
  }

  try {
    const prompt = `You are the ultimate 'Buddy Buy Assistant'—part gourmet chef, part streetwear shoe designer.
The user's current shopping cart contains these items:
${JSON.stringify(cartItems)}

Provide a creative, enthusiastic recommendation.
1. If they have grocery items: Suggest an easy, delicious, healthy gourmet recipe they can prepare using those specific items. 
2. If they have footwear items: Suggest a super fun clothing styling tip for those exact shoes.
3. If they have BOTH: Humorously suggest how they can showcase their fresh new kicks while making or eating that culinary masterpiece!
Use clean, beautiful Markdown formatting with bullet points. Speak in a friendly, encouraging companion voice. Keep the response to about 150-200 words.`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ advice: response.text || "Your basket is looking exceptional! Pack your gears and step out in comfort." });
  } catch (err) {
    console.error("Gemini assistant route failed:", err);
    res.status(500).json({ error: "Failed to generate gourmet response. Try again shortly." });
  }
});

// Vite/Static asset serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Buddy Buy Express Server booted on port ${PORT}`);
  });
}

startServer();
