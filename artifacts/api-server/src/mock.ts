const CATEGORIES_CONFIG = [
  { id: 5,  name: "T-Shirt",         slug: "t-shirt",         gender: "both",   sizes: ["XS","S","M","L","XL","XXL"] },
  { id: 6,  name: "Gömlek",          slug: "gomlek",          gender: "both",   sizes: ["XS","S","M","L","XL"] },
  { id: 7,  name: "Pantolon",        slug: "pantolon",        gender: "both",   sizes: ["28","30","32","34","36","38"] },
  { id: 8,  name: "Elbise",          slug: "elbise",          gender: "women",  sizes: ["XS","S","M","L","XL"] },
  { id: 9,  name: "Mont & Kaban",    slug: "mont-kaban",      gender: "both",   sizes: ["S","M","L","XL","XXL"] },
  { id: 10, name: "Kazak & Hırka",   slug: "kazak-hirka",     gender: "both",   sizes: ["XS","S","M","L","XL"] },
  { id: 11, name: "Sweatshirt",      slug: "sweatshirt",      gender: "both",   sizes: ["XS","S","M","L","XL","XXL"] },
  { id: 12, name: "Eşofman",         slug: "esofman",         gender: "both",   sizes: ["S","M","L","XL","XXL"] },
  { id: 13, name: "Ceket & Blazer",  slug: "ceket-blazer",    gender: "both",   sizes: ["XS","S","M","L","XL"] },
  { id: 14, name: "Etek",            slug: "etek",            gender: "women",  sizes: ["XS","S","M","L","XL"] },
  { id: 15, name: "Şort",            slug: "sort",            gender: "both",   sizes: ["XS","S","M","L","XL","XXL"] },
  { id: 16, name: "Çanta",           slug: "canta",           gender: "women",  sizes: ["One Size"] },
  { id: 17, name: "Ayakkabı",        slug: "ayakkabi",        gender: "both",   sizes: ["36","37","38","39","40","41","42","43","44"] },
  { id: 18, name: "Spor Giyim",      slug: "spor-giyim",      gender: "both",   sizes: ["XS","S","M","L","XL","XXL"] },
  { id: 19, name: "Accessories",     slug: "accessories",     gender: "both",   sizes: ["One Size"] },
];

const COLORS_POOL = ["Black","Charcoal","Ivory","Off-White","Deep Navy","Stone","Camel","Tan","Brown","Graphite","Navy","White"];

const NAMES: Record<string, string[]> = {
  "T-Shirt": ["Basic", "Oversize", "Crop", "Slim Fit", "Polo", "Henley", "Ribbed", "V-Yaka", "Uzun Kollu", "Grafik Baskılı", "Keten", "Pamuk", "Bambu", "Çizgili", "Düz", "Derin Yaka", "Cep Detaylı", "Asymmetric", "Boxy", "Essential"],
  "Gömlek": ["Klasik", "Oxford", "Linen", "Oversized", "Slim Fit", "Poplin", "Denim", "Çizgili", "Flannel", "Keten Blend", "Relaxed Fit", "Double Collar", "Mandarin Yaka", "Dokuma", "Minimal", "Ekose", "Pied-de-Poule", "Saten Finish", "Traveller", "Essential"],
  "Pantolon": ["Slim", "Straight Leg", "Wide Leg", "Tapered", "Chino", "Cargo", "Jogger", "Cropped", "High-Rise", "Relaxed", "Linen Blend", "Twill", "Pleated", "Barrel Fit", "Tailored", "Overshirt", "Bermuda Cut", "Ponte Knit", "Track", "Essential"],
  "Elbise": ["Mini", "Midi", "Maxi", "Wrap", "Slip", "Shirt", "Knit", "A-Line", "Bodycon", "Off-Shoulder", "Square Neck", "Asymmetric", "Flare", "Blazer", "Linen", "Ruched", "Cut-Out", "Halter", "Satin", "Essential"],
  "Mont & Kaban": ["Trench", "Overcoat", "Puffer", "Teddy", "Wool Blend", "Double Breasted", "Longline", "Belted", "Boxy", "Shearling", "Quilted", "Raincoat", "Duffle", "Topcoat", "Cashmere Blend", "Tailored", "Oversized", "Structured", "Checked", "Essential"],
  "Kazak & Hırka": ["Ribbed", "Cable Knit", "Chunky", "Fine Knit", "Turtleneck", "Oversized", "Crop", "V-Yaka", "Crewneck", "Open Front", "Longline", "Boxy", "Color Block", "Fisherman", "Merino", "Cashmere Blend", "Textured", "Balloon Sleeve", "High-Low", "Essential"],
  "Sweatshirt": ["Classic", "Oversized", "Hoodie", "Crop", "Quarter Zip", "Half-Zip", "Fleece", "French Terry", "Graphic", "Embroidered", "Colour Block", "Brushed Back", "Boxy Fit", "Essential", "Vintage Wash", "Minimal", "Tie-Dye", "Panel", "Rib-Trim", "Premium"],
  "Eşofman": ["Jogger", "Wide Leg", "Slim Fit", "Cargo", "Track", "Relaxed", "High-Rise", "Cuffed", "Straight", "Tapered", "French Terry", "Fleece", "Ribbed", "Two-Piece", "Minimal", "Essential", "Premium", "Colour Block", "Printed", "Classic"],
  "Ceket & Blazer": ["Single Breasted", "Double Breasted", "Oversized", "Crop", "Tailored", "Linen", "Checked", "Pinstripe", "Boxy", "Long Line", "Structured", "Relaxed", "Power", "Classic", "Tweed", "Velvet", "Herringbone", "Minimal", "Premium", "Essential"],
  "Etek": ["Mini", "Midi", "Maxi", "A-Line", "Pencil", "Pleated", "Wrap", "Denim", "Slit", "Asymmetric", "Tiered", "Bias Cut", "High-Waist", "Cargo", "Knit", "Linen", "Satin", "Ruffled", "Leather Look", "Essential"],
  "Şort": ["Classic", "Bermuda", "Cargo", "Denim", "Linen", "Tailored", "Wide Leg", "Running", "Board", "Biker", "Ribbed", "Knit", "Track", "Essential", "Minimal", "High-Waist", "Swim", "Chino", "Pleated", "Premium"],
  "Çanta": ["Tote", "Shoulder", "Crossbody", "Mini", "Bucket", "Clutch", "Backpack", "Saddle", "Hobo", "Baguette", "Suede", "Leather", "Chain Strap", "Woven", "Top Handle", "Camera", "Half Moon", "Barrel", "Pouch", "Essential"],
  "Ayakkabı": ["Sneaker", "Loafer", "Oxford", "Derby", "Chelsea Boot", "Ankle Boot", "Mule", "Sandal", "Platform", "Slingback", "Ballet Flat", "Pump", "Kitten Heel", "Block Heel", "Wedge", "Espadrille", "Slip-On", "Lug Sole", "Chunky", "Essential"],
  "Spor Giyim": ["Running", "Training", "Yoga", "High-Impact", "Low-Impact", "Compression", "Seamless", "Moisture-Wicking", "Sports Bra", "Legging", "Crop Top", "Tank", "Wind Jacket", "Shorts", "Tight", "Biker Short", "Mesh Panel", "Four-Way Stretch", "Reflective", "Essential"],
  "Accessories": ["Gözlük", "Kemer", "Şapka", "Bere", "Atkı", "Eldiven", "Takı Seti", "Kolye", "Bileklik", "Yüzük", "Küpe", "Saat", "Güneş Gözlüğü", "Bandana", "Fular", "Essential"],
};

const ADJECTIVES = ["Premium", "Relaxed", "Slim", "Classic", "Minimal", "Modern", "Soft", "Tailored", "Luxe", "Urban", "Elegant", "Chic", "Bold", "Refined", "Signature", "Limited", "Select", "Noir", "Studio", "Atelier"];

const IMAGES: Record<string, string[]> = {
  "T-Shirt": [
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80",
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&q=80",
    "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&q=80",
    "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&q=80",
    "https://images.unsplash.com/photo-1527719327859-c6ce80353573?w=600&q=80",
    "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80",
  ],
  "Gömlek": [
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
    "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&q=80",
    "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80",
    "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=600&q=80",
    "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&q=80",
    "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600&q=80",
  ],
  "Pantolon": [
    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
    "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&q=80",
    "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600&q=80",
    "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
    "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
  ],
  "Elbise": [
    "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80",
    "https://images.unsplash.com/photo-1614251056216-f748f76cd228?w=600&q=80",
    "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600&q=80",
    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80",
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
    "https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=600&q=80",
  ],
  "Mont & Kaban": [
    "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80",
    "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=600&q=80",
    "https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=600&q=80",
    "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80",
    "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&q=80",
  ],
  "Kazak & Hırka": [
    "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=600&q=80",
    "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80",
    "https://images.unsplash.com/photo-1520586985072-7d4caab4c9cf?w=600&q=80",
    "https://images.unsplash.com/photo-1508427953056-b00b30c0b275?w=600&q=80",
    "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80",
  ],
  "Sweatshirt": [
    "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80",
    "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80",
    "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=600&q=80",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&q=80",
  ],
  "Eşofman": [
    "https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&q=80",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&q=80",
    "https://images.unsplash.com/photo-1550639524-a9cfe40e5716?w=600&q=80",
  ],
  "Ceket & Blazer": [
    "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80",
    "https://images.unsplash.com/photo-1594938298603-c8148c4b4e27?w=600&q=80",
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80",
    "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&q=80",
    "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80",
  ],
  "Etek": [
    "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80",
    "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80",
  ],
  "Şort": [
    "https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600&q=80",
    "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80",
    "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
  ],
  "Çanta": [
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80",
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
    "https://images.unsplash.com/photo-1613482074613-9bf19e3ab2e5?w=600&q=80",
  ],
  "Ayakkabı": [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80",
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80",
    "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600&q=80",
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80",
  ],
  "Spor Giyim": [
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    "https://images.unsplash.com/photo-1573689705047-df40c5f47e48?w=600&q=80",
    "https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&q=80",
    "https://images.unsplash.com/photo-1539794830467-1f1755804d13?w=600&q=80",
    "https://images.unsplash.com/photo-1584952811565-c4c4032cf218?w=600&q=80",
  ],
  "Accessories": [
    "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80",
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80",
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80",
    "https://images.unsplash.com/photo-1598537023073-90b5b27409c5?w=600&q=80",
  ]
};

export const MOCK_CATEGORIES = CATEGORIES_CONFIG.map(cat => ({
  id: cat.id,
  name: cat.name,
  slug: cat.slug,
  imageUrl: IMAGES[cat.name]?.[0] || "https://via.placeholder.com/600x800",
}));

export const MOCK_COLLECTIONS = [
  { id: 1, name: "Noir Essence", slug: "noir-essence", season: "Fall", year: 2024, description: "Minimalist black designs.", imageUrl: "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=800&auto=format&fit=crop&q=60" },
  { id: 2, name: "Urban Edge", slug: "urban-edge", season: "Winter", year: 2024, description: "City street silhouettes.", imageUrl: "https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?w=800&auto=format&fit=crop&q=60" }
];

export interface MockProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  originalPrice: string | null;
  categoryId: number;
  categoryName: string;
  collectionId: number | null;
  collectionName: string | null;
  imageUrl: string;
  hoverImageUrl: string;
  gender: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  colors: string[];
  sizes: string[];
  badge: string | null;
}

export const MOCK_PRODUCTS: MockProduct[] = [];

// Programmatically generate 100 products per category
let productGlobalId = 1;
for (const cat of CATEGORIES_CONFIG) {
  const names = NAMES[cat.name] || ["Item"];
  const images = IMAGES[cat.name] || ["https://via.placeholder.com/600x800"];

  for (let i = 0; i < 100; i++) {
    const adj = ADJECTIVES[(i * 3 + Math.floor(i / names.length)) % ADJECTIVES.length];
    const baseName = names[i % names.length];
    const name = `${adj} ${baseName}`;
    const priceVal = Math.floor(Math.random() * 280) + 20; // 20 - 300
    const price = priceVal.toFixed(2);
    const hasDiscount = Math.random() < 0.3;
    const originalPrice = hasDiscount ? (priceVal * (1 + Math.random() * 0.4 + 0.1)).toFixed(2) : null;
    const img = images[i % images.length];
    const hoverImg = images[(i + 1) % images.length];
    
    // Create consistent slug containing unique ID
    const slug = `${cat.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${adj.toLowerCase()}-${baseName.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${productGlobalId}`;
    
    const colorPool = [...COLORS_POOL].sort(() => 0.5 - Math.random());
    const colors = colorPool.slice(0, Math.floor(Math.random() * 3) + 1);
    
    let gender = "women";
    if (cat.gender === "men") gender = "men";
    else if (cat.gender === "both") gender = i % 2 === 0 ? "women" : "men";

    const isNew = Math.random() < 0.15;
    const isFeatured = Math.random() < 0.1;
    const badge = isNew ? "NEW" : (hasDiscount ? "SALE" : null);

    // Assign to a collection if featured
    let collectionId: number | null = null;
    let collectionName: string | null = null;
    if (isFeatured) {
      const colIndex = productGlobalId % 2;
      const col = MOCK_COLLECTIONS[colIndex];
      collectionId = col.id;
      collectionName = col.name;
    }

    MOCK_PRODUCTS.push({
      id: productGlobalId++,
      name,
      slug,
      description: `${name} is high-quality clothing item from our custom ${cat.name} line. Made with premium fabrics for comfort and durability.`,
      price,
      originalPrice,
      categoryId: cat.id,
      categoryName: cat.name,
      collectionId,
      collectionName,
      imageUrl: img,
      hoverImageUrl: hoverImg,
      gender,
      isFeatured,
      isNewArrival: isNew,
      colors,
      sizes: cat.sizes,
      badge,
    });
  }
}
