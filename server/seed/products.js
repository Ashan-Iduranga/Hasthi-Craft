// Seed data for Hasthi Crafts (an invented shop). 24 products, 4 per category.
// Prices are whole Sri Lankan rupees (LKR). Images are placeholder paths:
// add the real photos to client/public/images/products/ (see README).

const img = (slug) => `/images/products/${slug}.jpg`;

const raw = [
  // ---------- Masks ----------
  {
    name: 'Raksha Wooden Mask',
    slug: 'raksha-wooden-mask',
    category: 'masks',
    price: 12500,
    description:
      'Hand-carved kaduru wood Raksha (demon) mask with cobra crown, painted in natural reds and yellows. About 30 cm tall.',
    origin: 'Ambalangoda',
    stock: 8,
    rating: 4.8,
    numReviews: 36,
    featured: true,
  },
  {
    name: 'Kolam Dancer Mask',
    slug: 'kolam-dancer-mask',
    category: 'masks',
    price: 8900,
    description:
      'Traditional Kolam folk-drama character mask, carved and hand-painted by a family workshop. Ready to hang.',
    origin: 'Ambalangoda',
    stock: 12,
    rating: 4.6,
    numReviews: 21,
  },
  {
    name: 'Mini Wall Mask Set (3)',
    slug: 'mini-wall-mask-set',
    category: 'masks',
    price: 3200,
    description:
      'Three small 10 cm masks (Naga, Gurulu and Maru Raksha) on a jute cord. A colourful gift for small walls.',
    origin: 'Ambalangoda',
    stock: 30,
    rating: 4.5,
    numReviews: 48,
  },
  {
    name: 'Raksha Mask Keychain',
    slug: 'raksha-mask-keychain',
    category: 'masks',
    price: 650,
    description:
      'Tiny hand-painted wooden Raksha mask on a metal key ring. Light, cheerful and easy to post.',
    origin: 'Ambalangoda',
    stock: 120,
    rating: 4.3,
    numReviews: 92,
  },

  // ---------- Batik & Handloom ----------
  {
    name: 'Batik Cotton Sarong',
    slug: 'batik-cotton-sarong',
    category: 'batik-handloom',
    price: 4500,
    description:
      'Soft cotton sarong with a hand-drawn wax-resist leaf pattern in indigo and ochre. Free size, 2 m length.',
    origin: 'Kandy',
    stock: 25,
    rating: 4.6,
    numReviews: 40,
    featured: true,
  },
  {
    name: 'Peacock Batik Wall Hanging',
    slug: 'peacock-batik-wall-hanging',
    category: 'batik-handloom',
    price: 7800,
    description:
      'Large batik panel of a dancing peacock, hand-dyed in layered colours on cotton. 90 × 60 cm, hemmed with a hanging sleeve.',
    origin: 'Matale',
    stock: 10,
    rating: 4.7,
    numReviews: 18,
  },
  {
    name: 'Handloom Cushion Covers (Pair)',
    slug: 'handloom-cushion-covers',
    category: 'batik-handloom',
    price: 3600,
    description:
      'Two 45 cm cushion covers woven on wooden handlooms in striped earth tones, with hidden zips.',
    origin: 'Kurunegala',
    stock: 22,
    rating: 4.4,
    numReviews: 27,
  },
  {
    name: 'Handloom Table Runner',
    slug: 'handloom-table-runner',
    category: 'batik-handloom',
    price: 2900,
    description:
      'Cotton handloom table runner with a checked weave and knotted fringe. 180 × 35 cm, machine washable.',
    origin: 'Kurunegala',
    stock: 18,
    rating: 4.5,
    numReviews: 15,
  },

  // ---------- Brassware ----------
  {
    name: 'Five-Wick Pahana Oil Lamp',
    slug: 'five-wick-pahana-oil-lamp',
    category: 'brassware',
    price: 8900,
    description:
      'Polished solid-brass pahana with five wick spouts, the classic lamp lit for Avurudu and special occasions. 40 cm tall.',
    origin: 'Pilimatalawa',
    stock: 9,
    rating: 4.9,
    numReviews: 33,
    featured: true,
  },
  {
    name: 'Brass Elephant Figurine',
    slug: 'brass-elephant-figurine',
    category: 'brassware',
    price: 6200,
    description:
      'Cast-brass tusker with a decorated perahera cloth, finished by hand. 15 cm, a heavy and lasting keepsake.',
    origin: 'Pilimatalawa',
    stock: 14,
    rating: 4.7,
    numReviews: 24,
  },
  {
    name: 'Engraved Brass Tray',
    slug: 'engraved-brass-tray',
    category: 'brassware',
    price: 5400,
    description:
      'Round brass serving tray hand-engraved with a lotus and liya-wela vine border. 30 cm diameter.',
    origin: 'Pilimatalawa',
    stock: 11,
    rating: 4.5,
    numReviews: 12,
  },
  {
    name: 'Brass Temple Bell',
    slug: 'brass-temple-bell',
    category: 'brassware',
    price: 3800,
    description:
      'Small hand bell with a clear, long ring and a lion-head handle. 12 cm, solid brass.',
    origin: 'Pilimatalawa',
    stock: 20,
    rating: 4.4,
    numReviews: 19,
  },

  // ---------- Wood & Lacquer ----------
  {
    name: 'Kandyan Lacquerware Box',
    slug: 'kandyan-lacquerware-box',
    category: 'wood-lacquer',
    price: 4800,
    description:
      'Lidded trinket box turned on a lathe and decorated with hand-applied lac in red, yellow and black bands.',
    origin: 'Hapuwalana',
    stock: 16,
    rating: 4.6,
    numReviews: 22,
    featured: true,
  },
  {
    name: 'Carved Wooden Elephant',
    slug: 'carved-wooden-elephant',
    category: 'wood-lacquer',
    price: 5900,
    description:
      'Elephant carved from a single block of mahogany and oiled to a warm sheen. 20 cm long.',
    origin: 'Moratuwa',
    stock: 13,
    rating: 4.8,
    numReviews: 29,
  },
  {
    name: 'Jak Wood Serving Bowl',
    slug: 'jak-wood-serving-bowl',
    category: 'wood-lacquer',
    price: 3500,
    description:
      'Hand-turned jak (jackfruit) wood bowl with natural golden grain, sealed with food-safe oil. 22 cm.',
    origin: 'Moratuwa',
    stock: 15,
    rating: 4.5,
    numReviews: 17,
  },
  {
    name: 'Dumbara Woven Mat',
    slug: 'dumbara-woven-mat',
    category: 'wood-lacquer',
    price: 6800,
    description:
      'Hana (sisal) fibre mat woven with traditional Dumbara motifs in natural dyes. Use as a wall piece or table mat. 90 × 45 cm.',
    origin: 'Kalasirigama, Dumbara',
    stock: 7,
    rating: 4.7,
    numReviews: 11,
  },

  // ---------- Pottery & Clay ----------
  {
    name: 'Clay Curry Pot (Chatty)',
    slug: 'clay-curry-pot',
    category: 'pottery-clay',
    price: 1800,
    description:
      'Unglazed clay cooking pot for fish and dhal curries. Season before first use. 1.5 litre, with lid.',
    origin: 'Molagoda',
    stock: 40,
    rating: 4.6,
    numReviews: 55,
    featured: true,
  },
  {
    name: 'Hand-Painted Clay Vase',
    slug: 'hand-painted-clay-vase',
    category: 'pottery-clay',
    price: 4200,
    description:
      'Wheel-thrown terracotta vase painted with a white liya-pata floral band. 28 cm tall.',
    origin: 'Molagoda',
    stock: 12,
    rating: 4.4,
    numReviews: 14,
  },
  {
    name: 'Terracotta Oil Lamp Set (4)',
    slug: 'terracotta-oil-lamp-set',
    category: 'pottery-clay',
    price: 950,
    description:
      'Four small clay pahan for Vesak and festival evenings. Fill with coconut oil and a cotton wick.',
    origin: 'Molagoda',
    stock: 80,
    rating: 4.5,
    numReviews: 63,
  },
  {
    name: 'Clay Water Jug (Kalaya)',
    slug: 'clay-water-jug-kalaya',
    category: 'pottery-clay',
    price: 2600,
    description:
      'Traditional round-bellied kalaya that keeps drinking water naturally cool. 2 litre.',
    origin: 'Molagoda',
    stock: 20,
    rating: 4.6,
    numReviews: 26,
  },

  // ---------- Gifts & Spices ----------
  {
    name: 'Ceylon Tea Gift Pack',
    slug: 'ceylon-tea-gift-pack',
    category: 'gifts-spices',
    price: 2400,
    description:
      'Four 50 g packs of single-region Ceylon black tea (Nuwara Eliya, Uva, Dimbula and Ruhuna) in a printed gift box.',
    origin: 'Central Highlands',
    stock: 50,
    rating: 4.8,
    numReviews: 74,
    featured: true,
  },
  {
    name: 'Wooden Spice Box',
    slug: 'wooden-spice-box',
    category: 'gifts-spices',
    price: 3900,
    description:
      'Hinged wooden box with six compartments of whole spices: cinnamon, cloves, cardamom, pepper, nutmeg and mace.',
    origin: 'Matale',
    stock: 24,
    rating: 4.7,
    numReviews: 38,
  },
  {
    name: 'Coconut Shell Bowl Set (2)',
    slug: 'coconut-shell-bowl-set',
    category: 'gifts-spices',
    price: 1600,
    description:
      'Two polished coconut-shell bowls finished with food-safe coconut oil. Great for salads or smoothie bowls.',
    origin: 'Galle',
    stock: 35,
    rating: 4.3,
    numReviews: 31,
  },
  {
    name: 'Palm Leaf Storage Basket',
    slug: 'palm-leaf-storage-basket',
    category: 'gifts-spices',
    price: 2200,
    description:
      'Lidded basket woven from dyed palmyra leaves in a red and natural pattern. 25 cm diameter.',
    origin: 'Jaffna',
    stock: 18,
    rating: 4.5,
    numReviews: 20,
  },
];

module.exports = raw.map((product) => ({
  featured: false,
  ...product,
  image: img(product.slug),
}));
