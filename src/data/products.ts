// Mock catalogue. The app reads it only through src/services/catalog.ts, so a real
// backend can replace it without touching pages or components.
import heroImage from "@/assets/hero.jpg";
import promoCraftImage from "@/assets/promo-craft.jpg";
import promoBedroomImage from "@/assets/promo-bedroom.jpg";

const files = import.meta.glob<string>("../assets/products/*.jpg", {
  eager: true,
  import: "default",
});

function img(name: string): string {
  const url = files[`../assets/products/${name}.jpg`];
  if (!url) throw new Error(`Missing product image: ${name}`);
  return url;
}

export const siteImages = {
  hero: heroImage,
  promoCraft: promoCraftImage,
  promoBedroom: promoBedroomImage,
};

export type CategoryId = "sofas" | "chairs" | "beds" | "tables" | "wardrobes" | "lighting";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  /** Selling price in INR, inclusive of taxes. */
  price: number;
  /** Original price in INR when the product is on offer. */
  mrp?: number;
  rating: number;
  reviews: number;
  summary: string;
  description: string;
  materials: string;
  dimensions: string;
  colour: string;
  image: string;
  hoverImage: string;
  gallery: string[];
  badge?: "New" | "Bestseller";
  featured: boolean;
  addedOn: string;
}

export const categories: Category[] = [
  { id: "sofas", name: "Sofas", tagline: "Deep, generous seating", image: img("haven-sofa-room") },
  { id: "chairs", name: "Chairs", tagline: "Sculpted for long evenings", image: img("aalto-lounge-chair-room") },
  { id: "beds", name: "Beds", tagline: "Rest, beautifully framed", image: img("serene-platform-bed-room") },
  { id: "tables", name: "Tables", tagline: "Gather, work, linger", image: img("arbor-dining-table-room") },
  { id: "wardrobes", name: "Wardrobes", tagline: "Quiet, considered storage", image: img("atelier-wardrobe-room") },
  { id: "lighting", name: "Lighting", tagline: "A softer kind of glow", image: img("luna-pendant-lamp-room") },
];

export function isCategoryId(value: string): value is CategoryId {
  return categories.some((category) => category.id === value);
}

export function categoryName(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.name ?? id;
}

type Seed = Omit<Product, "id" | "image" | "hoverImage" | "gallery"> & { photo: string };

const seeds: Seed[] = [
  {
    slug: "haven-3-seater-sofa",
    photo: "haven-sofa",
    name: "Haven 3-Seater Sofa",
    category: "sofas",
    price: 64990,
    mrp: 74990,
    rating: 4.8,
    reviews: 214,
    summary: "Feather-soft linen sofa on solid oak legs.",
    description:
      "Haven is the sofa you sink into at the end of the day. Deep, loose cushions are wrapped in a breathable linen blend, while a kiln-dried hardwood frame and solid oak legs keep everything quietly sturdy for years.",
    materials: "Linen-blend upholstery, kiln-dried hardwood frame, solid oak legs",
    dimensions: "W 218 × D 94 × H 82 cm",
    colour: "Oat beige",
    badge: "Bestseller",
    featured: true,
    addedOn: "2026-06-12",
  },
  {
    slug: "cloud-modular-sectional",
    photo: "cloud-sectional",
    name: "Cloud Modular Sectional",
    category: "sofas",
    price: 124900,
    rating: 4.9,
    reviews: 96,
    summary: "Low, modular bouclé sectional you can rearrange.",
    description:
      "Four generous modules lock together in any direction, so Cloud grows and shifts with your home. The bouclé cover is soft to the touch and removable for cleaning, with high-resilience foam that keeps its shape.",
    materials: "Bouclé upholstery, high-resilience foam, engineered wood base",
    dimensions: "W 312 × D 168 × H 68 cm",
    colour: "Ivory bouclé",
    badge: "New",
    featured: true,
    addedOn: "2026-11-02",
  },
  {
    slug: "solene-loveseat",
    photo: "solene-loveseat",
    name: "Solène Loveseat",
    category: "sofas",
    price: 42750,
    rating: 4.6,
    reviews: 132,
    summary: "A compact curved two-seater for smaller rooms.",
    description:
      "With its gently curved back and tapered oak legs, Solène brings softness to apartments, bedrooms and reading nooks. Textured weave upholstery hides everyday wear gracefully.",
    materials: "Textured weave upholstery, pine and plywood frame, oak legs",
    dimensions: "W 152 × D 84 × H 80 cm",
    colour: "Oatmeal",
    featured: false,
    addedOn: "2026-04-20",
  },
  {
    slug: "aalto-lounge-chair",
    photo: "aalto-lounge-chair",
    name: "Aalto Lounge Chair",
    category: "chairs",
    price: 24990,
    rating: 4.7,
    reviews: 188,
    summary: "Curved oak frame with plush bouclé cushions.",
    description:
      "Steam-bent oak arms flow in one continuous line around deep bouclé cushions. Aalto is made for slow mornings and long reads, with a relaxed pitch that supports your back.",
    materials: "Solid oak frame, bouclé cushions, webbed seat support",
    dimensions: "W 74 × D 82 × H 76 cm",
    colour: "Natural oak, cream",
    badge: "Bestseller",
    featured: true,
    addedOn: "2026-03-08",
  },
  {
    slug: "kyoto-dining-chair",
    photo: "kyoto-dining-chair",
    name: "Kyoto Dining Chair",
    category: "chairs",
    price: 8490,
    rating: 4.5,
    reviews: 342,
    summary: "Slim ash chair with a hand-woven cane seat.",
    description:
      "Light enough to lift with one hand and strong enough for daily dinners. The curved backrest hugs your shoulders and the cane seat is woven by hand in small batches.",
    materials: "Solid ash wood, hand-woven natural cane",
    dimensions: "W 52 × D 50 × H 78 cm",
    colour: "Natural ash",
    featured: true,
    addedOn: "2026-01-15",
  },
  {
    slug: "nordhavn-accent-armchair",
    photo: "nordhavn-armchair",
    name: "Nordhavn Accent Armchair",
    category: "chairs",
    price: 32500,
    mrp: 36900,
    rating: 4.8,
    reviews: 77,
    summary: "Walnut frame with a tan saddle-leather sling.",
    description:
      "A mid-century silhouette in walnut and full-grain leather that deepens in colour over time. The sling seat moulds to you, becoming more comfortable with every year.",
    materials: "Solid walnut frame, full-grain saddle leather",
    dimensions: "W 70 × D 76 × H 74 cm",
    colour: "Walnut, tan",
    featured: false,
    addedOn: "2026-08-25",
  },
  {
    slug: "serene-oak-platform-bed",
    photo: "serene-platform-bed",
    name: "Serene Oak Platform Bed",
    category: "beds",
    price: 58900,
    mrp: 67500,
    rating: 4.8,
    reviews: 156,
    summary: "Queen-size solid oak bed with a slatted headboard.",
    description:
      "Serene is built from solid oak with traditional joinery and no visible hardware. The slatted headboard lets light through, and the low platform needs no box spring.",
    materials: "Solid oak, birch slats",
    dimensions: "Queen · W 162 × L 214 × H 96 cm",
    colour: "Natural oak",
    badge: "Bestseller",
    featured: true,
    addedOn: "2026-02-18",
  },
  {
    slug: "linnea-upholstered-bed",
    photo: "linnea-upholstered-bed",
    name: "Linnea Upholstered Bed",
    category: "beds",
    price: 72400,
    rating: 4.7,
    reviews: 89,
    summary: "King-size bed with a tall channel-tufted headboard.",
    description:
      "A tall, cushioned headboard makes Linnea the natural place to read and unwind. The frame is fully upholstered in a soft woven fabric, with hidden under-bed clearance for storage.",
    materials: "Woven upholstery, hardwood frame, plywood slats",
    dimensions: "King · W 196 × L 220 × H 124 cm",
    colour: "Warm sand",
    featured: true,
    addedOn: "2026-09-10",
  },
  {
    slug: "tatami-low-bed",
    photo: "tatami-low-bed",
    name: "Tatami Low Bed",
    category: "beds",
    price: 46500,
    rating: 4.6,
    reviews: 64,
    summary: "A grounded, Japanese-inspired ash platform.",
    description:
      "Tatami sits close to the floor on a wide ash platform that doubles as a ledge for books and a cup of tea. Minimal, calm and easy to assemble without tools.",
    materials: "Solid ash, plywood slats",
    dimensions: "Queen · W 190 × L 230 × H 22 cm",
    colour: "Pale ash",
    badge: "New",
    featured: false,
    addedOn: "2026-10-21",
  },
  {
    slug: "arbor-dining-table",
    photo: "arbor-dining-table",
    name: "Arbor Dining Table",
    category: "tables",
    price: 54990,
    rating: 4.9,
    reviews: 121,
    summary: "Six-seater solid oak table with rounded legs.",
    description:
      "A generous solid oak top, finished by hand with natural hard-wax oil, sits on softly rounded legs. Arbor comfortably seats six and is built to be passed down.",
    materials: "Solid oak, natural hard-wax oil finish",
    dimensions: "W 180 × D 90 × H 75 cm",
    colour: "Natural oak",
    featured: true,
    addedOn: "2026-05-05",
  },
  {
    slug: "pebble-coffee-table",
    photo: "pebble-coffee-table",
    name: "Pebble Coffee Table",
    category: "tables",
    price: 18750,
    rating: 4.6,
    reviews: 203,
    summary: "Organic travertine top on chunky oak legs.",
    description:
      "Each Pebble top is cut from honed travertine, so no two are alike. Three turned oak legs give it a playful, sculptural stance at the centre of the room.",
    materials: "Honed travertine, solid oak",
    dimensions: "W 110 × D 68 × H 36 cm",
    colour: "Travertine, oak",
    featured: true,
    addedOn: "2026-07-14",
  },
  {
    slug: "mesa-writing-desk",
    photo: "mesa-writing-desk",
    name: "Mesa Writing Desk",
    category: "tables",
    price: 27900,
    rating: 4.5,
    reviews: 98,
    summary: "A slim oak desk with two soft-close drawers.",
    description:
      "Mesa keeps your workspace light and uncluttered. Two shallow drawers hide chargers and notebooks, and slender tapered legs leave the room feeling open.",
    materials: "Oak veneer top, solid oak legs, soft-close runners",
    dimensions: "W 120 × D 58 × H 75 cm",
    colour: "Natural oak",
    featured: false,
    addedOn: "2026-03-30",
  },
  {
    slug: "atelier-3-door-wardrobe",
    photo: "atelier-wardrobe",
    name: "Atelier 3-Door Wardrobe",
    category: "wardrobes",
    price: 78500,
    mrp: 89900,
    rating: 4.7,
    reviews: 58,
    summary: "Tall oak wardrobe with hanging and shelf space.",
    description:
      "Behind three quiet doors: a full-height hanging rail, five adjustable shelves and two internal drawers. Slim vertical handles and a recessed plinth keep the front calm.",
    materials: "Oak veneer, solid oak handles, soft-close hinges",
    dimensions: "W 150 × D 60 × H 210 cm",
    colour: "Natural oak",
    featured: true,
    addedOn: "2026-06-28",
  },
  {
    slug: "fjord-sliding-wardrobe",
    photo: "fjord-sliding-wardrobe",
    name: "Fjord Sliding Wardrobe",
    category: "wardrobes",
    price: 96000,
    rating: 4.8,
    reviews: 41,
    summary: "Wide sliding wardrobe with a fluted oak panel.",
    description:
      "Smooth-gliding doors save space in narrower bedrooms. Matte panels are framed in light oak, with a fluted panel that adds texture and conceals a tall mirror section inside.",
    materials: "Matte lacquered panels, oak veneer frame, aluminium track",
    dimensions: "W 200 × D 64 × H 220 cm",
    colour: "Warm white, oak",
    badge: "New",
    featured: false,
    addedOn: "2026-11-18",
  },
  {
    slug: "ivory-cane-armoire",
    photo: "ivory-cane-armoire",
    name: "Ivory Cane Armoire",
    category: "wardrobes",
    price: 62300,
    rating: 4.6,
    reviews: 73,
    summary: "Painted armoire with hand-woven cane doors.",
    description:
      "Cane panels let your linens breathe while softening the look of a full-height cabinet. Turned legs and small brass knobs give this armoire a relaxed, collected feel.",
    materials: "Mango wood, natural cane, brass knobs",
    dimensions: "W 105 × D 52 × H 190 cm",
    colour: "Ivory",
    featured: false,
    addedOn: "2026-02-02",
  },
  {
    slug: "luna-paper-pendant-lamp",
    photo: "luna-pendant-lamp",
    name: "Luna Paper Pendant Lamp",
    category: "lighting",
    price: 6990,
    rating: 4.7,
    reviews: 265,
    summary: "A pleated washi-paper globe with a warm glow.",
    description:
      "Hand-pleated washi paper diffuses light into a soft, even glow. Luna looks sculptural above a dining table and folds flat for delivery.",
    materials: "Washi paper, steel frame, fabric cord",
    dimensions: "Ø 60 cm · cord 150 cm (adjustable)",
    colour: "Warm white",
    badge: "Bestseller",
    featured: true,
    addedOn: "2026-04-09",
  },
  {
    slug: "arc-floor-lamp",
    photo: "arc-floor-lamp",
    name: "Arc Floor Lamp",
    category: "lighting",
    price: 14500,
    rating: 4.5,
    reviews: 112,
    summary: "Brushed brass arc on a travertine base.",
    description:
      "A sweeping brass arm brings light right over your sofa or reading chair. The weighted travertine base keeps it steady, and the linen shade softens the bulb.",
    materials: "Brushed brass, travertine base, linen shade",
    dimensions: "H 195 × reach 110 cm",
    colour: "Brass, cream",
    featured: false,
    addedOn: "2026-08-03",
  },
  {
    slug: "dune-ceramic-table-lamp",
    photo: "dune-table-lamp",
    name: "Dune Ceramic Table Lamp",
    category: "lighting",
    price: 5490,
    mrp: 6490,
    rating: 4.6,
    reviews: 178,
    summary: "Hand-thrown ceramic base with a linen shade.",
    description:
      "Each Dune base is thrown by hand and finished in a matte sand glaze, so slight variations make yours one of a kind. Pairs beautifully on bedside tables and consoles.",
    materials: "Stoneware ceramic, linen shade",
    dimensions: "Ø 34 × H 52 cm",
    colour: "Sand",
    featured: false,
    addedOn: "2026-05-22",
  },
];

export const products: Product[] = seeds.map(({ photo, ...seed }, index) => ({
  ...seed,
  id: `ff-${String(index + 1).padStart(3, "0")}`,
  image: img(photo),
  hoverImage: img(`${photo}-room`),
  gallery: [img(photo), img(`${photo}-room`), img(`${photo}-detail`)],
}));
