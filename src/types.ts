export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageEmoji: string; // fallback if image generation/rendering uses emojis
  imageGradient: string; // background colors
  units: string; // "bag", "kg", "pair", "bottle", etc.
  type: "grocery" | "shoe";
  description: string;
  popularity: number; // For trending items
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SecurePaymentDetails {
  cardHolder: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  postalCode: string;
}

export interface SecurePaymentResponse {
  success: boolean;
  transactionId: string;
  authorizedAmount: number;
  logs: string[];
  errorMessage?: string;
  timestamp: string;
}

export interface Coordinates {
  x: number;
  y: number;
}

export interface ChatMessage {
  id: string;
  sender: "driver" | "user" | "system";
  text: string;
  timestamp: string;
}

export interface DeliveryState {
  orderId: string;
  status: "idle" | "preparing" | "transit" | "delivered";
  driverName: string;
  driverPhone: string;
  driverAvatar: string;
  driverRating: number;
  coordinates: Coordinates;
  eta: number; // in minutes
  progress: number; // 0 to 100 percentage
  chatHistory: ChatMessage[];
  lastUpdate: string;
}

export const INITIAL_PRODUCTS: Product[] = [
  // Groceries - Fruits & Veg
  {
    id: "g1",
    name: "Organic Red Fuji Apples",
    category: "Produce",
    price: 4.89,
    stock: 45,
    imageEmoji: "🍎",
    imageGradient: "from-red-500/10 to-red-600/20 text-red-500",
    units: "1kg bag",
    type: "grocery",
    description: "Crispy, sweet, and locally harvested fuji apples. Rich in vitamins and natural fibers.",
    popularity: 92,
  },
  {
    id: "g2",
    name: "Fresh Avocados (Hass)",
    category: "Produce",
    price: 6.50,
    stock: 28,
    imageEmoji: "🥑",
    imageGradient: "from-green-500/10 to-green-600/20 text-green-600",
    units: "pack of 3",
    type: "grocery",
    description: "Creamy Hass avocados perfect for breakfast dips, salad mixes, or gourmet guacamole.",
    popularity: 88,
  },
  {
    id: "g3",
    name: "Golden Bananas Bunch",
    category: "Produce",
    price: 2.99,
    stock: 50,
    imageEmoji: "🍌",
    imageGradient: "from-yellow-400/10 to-yellow-500/20 text-yellow-500",
    units: "1 bunch",
    type: "grocery",
    description: "Naturally sweet and packed with potassium. Selected at optimal ripening stages.",
    popularity: 95,
  },
  // Groceries - Dairy & Bakery
  {
    id: "g4",
    name: "Organic Whole Milk 3.5%",
    category: "Dairy & Eggs",
    price: 3.49,
    stock: 35,
    imageEmoji: "🥛",
    imageGradient: "from-sky-400/10 to-blue-500/20 text-blue-500",
    units: "1.5L bottle",
    type: "grocery",
    description: "Pasteurized fresh milk sourced from local organic family pasture lands.",
    popularity: 90,
  },
  {
    id: "g5",
    name: "Artisan Sourdough Loaf",
    category: "Bakery",
    price: 5.25,
    stock: 12,
    imageEmoji: "🍞",
    imageGradient: "from-amber-500/10 to-amber-600/20 text-amber-700",
    units: "750g loaf",
    type: "grocery",
    description: "Traditionally baked sourdough with a crisp crust and beautifully soft, airy crumb.",
    popularity: 87,
  },
  {
    id: "g6",
    name: "Free Range Large Eggs",
    category: "Dairy & Eggs",
    price: 4.99,
    stock: 24,
    imageEmoji: "🥚",
    imageGradient: "from-orange-200/20 to-amber-300/20 text-amber-600",
    units: "carton of 12",
    type: "grocery",
    description: "Premium large brown eggs harvested from chickens enjoying free roaming access.",
    popularity: 91,
  },
  // Groceries - Pantry
  {
    id: "g7",
    name: "Premium Olive Oil Extra Virgin",
    category: "Pantry",
    price: 14.90,
    stock: 18,
    imageEmoji: "🫒",
    imageGradient: "from-yellow-600/10 to-green-700/20 text-green-700",
    units: "750ml",
    type: "grocery",
    description: "Cold-pressed extra virgin olive oil perfect for cooking and rich salad dressing notes.",
    popularity: 82,
  },
  {
    id: "g8",
    name: "Buddy Roast Arabica Coffee",
    category: "Pantry",
    price: 11.20,
    stock: 30,
    imageEmoji: "☕",
    imageGradient: "from-yellow-800/10 to-amber-900/20 text-amber-900",
    units: "500g bag",
    type: "grocery",
    description: "Medium roast coffee beans with premium chocolatey notes. Ground carefully to medium size.",
    popularity: 89,
  },

  // Footwear (Shoes section)
  {
    id: "s1",
    name: "BuddyAir Comfort Trainers",
    category: "Footwear",
    price: 79.99,
    stock: 15,
    imageEmoji: "👟",
    imageGradient: "from-blue-600/10 to-indigo-600/20 text-indigo-600",
    units: "1 pair",
    type: "shoe",
    description: "Ultralight breathable sports sneakers with shock-absorbing foam sole. Perfect for grocery runs!",
    popularity: 94,
  },
  {
    id: "s2",
    name: "Classic Timber Walkers",
    category: "Footwear",
    price: 125.00,
    stock: 8,
    imageEmoji: "🥾",
    imageGradient: "from-amber-700/15 to-yellow-800/20 text-amber-800",
    units: "1 pair",
    type: "shoe",
    description: "All-terrain waterproof leather boots with heavy-duty grip soles and supportive ankle collar.",
    popularity: 81,
  },
  {
    id: "s3",
    name: "Elegance Velvet Loafers",
    category: "Footwear",
    price: 89.50,
    stock: 11,
    imageEmoji: "👞",
    imageGradient: "from-purple-500/15 to-pink-600/20 text-purple-600",
    units: "1 pair",
    type: "shoe",
    description: "Sleek velvet slip-on shoes. Perfect combination of indoor high-fashion comfort and premium walks.",
    popularity: 76,
  },
  {
    id: "s4",
    name: "HyperSonic Neon Speedrunners",
    category: "Footwear",
    price: 110.00,
    stock: 5,
    imageEmoji: "🏃",
    imageGradient: "from-lime-500/10 to-emerald-600/20 text-lime-600",
    units: "1 pair",
    type: "shoe",
    description: "High-visibility fluorescent neon running shoes optimized with premium carbon plates.",
    popularity: 89,
  }
];
