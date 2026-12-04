// Shop catalogue — watches, wallets and eyewear (same catalogue as the mobile app).
// No remote photos: each product is drawn with <ProductArt> (category icon on a tinted tile),
// so the shop loads instantly, works offline and looks right in light and dark mode.
// Names are kept short so they always fit on one line.

export const SHOP_CATEGORIES = ["All", "Watches", "Wallets", "Specs"];

export const SORTS = [
  ["featured", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["rating", "Top rated"],
];

export const PRODUCTS = [
  // Watches
  {
    id: "w1", name: "Chronos Auto", brand: "Chronos", category: "Watches", price: 1290, mrp: 1490, rating: 4.9, reviews: 412, tone: "navy", stock: 8, badge: "Bestseller",
    description: "A self-winding automatic with a 42-hour power reserve, sapphire crystal and an exhibition case back that shows the movement at work.",
    specs: [["Movement", "Automatic, 21 jewels"], ["Case", "40 mm stainless steel"], ["Water resistance", "100 m"], ["Strap", "Black leather"], ["Warranty", "2 years"]],
    variants: ["Black dial", "Silver dial", "Blue dial"],
  },
  {
    id: "w2", name: "Meridian Chrono", brand: "Meridian", category: "Watches", price: 840, mrp: 990, rating: 4.8, reviews: 286, tone: "slate", stock: 15,
    description: "A sporty quartz chronograph with tachymeter bezel, luminous hands and a brushed steel bracelet.",
    specs: [["Movement", "Quartz chronograph"], ["Case", "42 mm steel"], ["Water resistance", "50 m"], ["Strap", "Steel bracelet"], ["Warranty", "2 years"]],
    variants: ["Steel", "Black PVD"],
  },
  {
    id: "w3", name: "Aurelia Rose", brand: "Aurelia", category: "Watches", price: 1590, mrp: 1790, rating: 4.9, reviews: 197, tone: "rose", stock: 4, badge: "Limited",
    description: "Rose-gold plated case with a mother-of-pearl dial and a slim mesh bracelet — a dress watch for every day.",
    specs: [["Movement", "Swiss quartz"], ["Case", "34 mm rose gold PVD"], ["Water resistance", "30 m"], ["Strap", "Milanese mesh"], ["Warranty", "2 years"]],
    variants: ["Rose gold", "Yellow gold"],
  },
  {
    id: "w4", name: "Noir Minimal", brand: "Noir", category: "Watches", price: 520, mrp: 520, rating: 4.7, reviews: 341, tone: "graphite", stock: 22,
    description: "An all-black minimalist with no numerals, a domed crystal and a quick-release suede strap.",
    specs: [["Movement", "Japanese quartz"], ["Case", "38 mm matte black"], ["Water resistance", "30 m"], ["Strap", "Suede, quick release"], ["Warranty", "1 year"]],
    variants: ["Black", "Grey"],
  },

  // Wallets
  {
    id: "l1", name: "Heritage Bifold", brand: "Heritage", category: "Wallets", price: 185, mrp: 220, rating: 4.8, reviews: 524, tone: "amber", stock: 30, badge: "Bestseller",
    description: "Full-grain leather bifold with six card slots, a cash sleeve and RFID-blocking lining.",
    specs: [["Material", "Full-grain leather"], ["Card slots", "6"], ["RFID blocking", "Yes"], ["Size", "11 × 9 cm"], ["Warranty", "1 year"]],
    variants: ["Tan", "Brown", "Black"],
  },
  {
    id: "l2", name: "Carbon Slim", brand: "Carbon", category: "Wallets", price: 95, mrp: 120, rating: 4.7, reviews: 389, tone: "graphite", stock: 50,
    description: "An ultra-slim carbon-fibre cardholder that holds up to 12 cards with a push-out mechanism.",
    specs: [["Material", "Carbon fibre"], ["Capacity", "Up to 12 cards"], ["RFID blocking", "Yes"], ["Weight", "48 g"], ["Warranty", "Lifetime"]],
    variants: ["Carbon", "Titanium"],
  },
  {
    id: "l3", name: "Saffiano Travel", brand: "Saffiano", category: "Wallets", price: 240, mrp: 280, rating: 4.8, reviews: 168, tone: "teal", stock: 12,
    description: "Zip-around travel organiser with passport pocket, boarding-pass slot and a pen loop.",
    specs: [["Material", "Saffiano leather"], ["Passport pocket", "Yes"], ["Card slots", "8"], ["Closure", "Zip-around"], ["Warranty", "1 year"]],
    variants: ["Navy", "Black"],
  },
  {
    id: "l4", name: "Espresso Trifold", brand: "Espresso", category: "Wallets", price: 210, mrp: 210, rating: 4.6, reviews: 231, tone: "amber", stock: 9,
    description: "Classic trifold in dark espresso leather with an ID window and coin pocket.",
    specs: [["Material", "Vegetable-tanned leather"], ["Card slots", "8"], ["ID window", "Yes"], ["Coin pocket", "Yes"], ["Warranty", "1 year"]],
    variants: ["Espresso"],
  },

  // Specs
  {
    id: "s1", name: "Aviator Gold", brand: "Aviator", category: "Specs", price: 320, mrp: 380, rating: 4.8, reviews: 603, tone: "gold", stock: 18, badge: "Popular",
    description: "Teardrop aviators with a gold metal frame and polarised green lenses with full UV400 protection.",
    specs: [["Frame", "Metal, gold"], ["Lens", "Polarised, UV400"], ["Lens width", "58 mm"], ["Case included", "Yes"], ["Warranty", "1 year"]],
    variants: ["Gold / Green", "Gold / Brown"],
  },
  {
    id: "s2", name: "Wayfarer Tortoise", brand: "Wayfarer", category: "Specs", price: 260, mrp: 260, rating: 4.7, reviews: 478, tone: "amber", stock: 25,
    description: "The timeless wayfarer shape in hand-polished tortoise acetate.",
    specs: [["Frame", "Acetate, tortoise"], ["Lens", "Gradient brown, UV400"], ["Lens width", "52 mm"], ["Case included", "Yes"], ["Warranty", "1 year"]],
    variants: ["Tortoise", "Black"],
  },
  {
    id: "s3", name: "Round Titanium", brand: "Optica", category: "Specs", price: 380, mrp: 420, rating: 4.9, reviews: 142, tone: "slate", stock: 6,
    description: "Featherweight round optical frames in pure titanium, ready for prescription lenses.",
    specs: [["Frame", "Pure titanium"], ["Weight", "12 g"], ["Lens", "Demo lens (Rx ready)"], ["Bridge", "Adjustable nose pads"], ["Warranty", "2 years"]],
    variants: ["Silver", "Gunmetal"],
  },
  {
    id: "s4", name: "Cat-Eye Acetate", brand: "Muse", category: "Specs", price: 295, mrp: 295, rating: 4.7, reviews: 219, tone: "rose", stock: 14,
    description: "A bold cat-eye silhouette in glossy acetate with tinted UV400 lenses.",
    specs: [["Frame", "Acetate"], ["Lens", "Tinted, UV400"], ["Lens width", "54 mm"], ["Case included", "Yes"], ["Warranty", "1 year"]],
    variants: ["Black", "Blush"],
  },
];

export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const discountPct = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
