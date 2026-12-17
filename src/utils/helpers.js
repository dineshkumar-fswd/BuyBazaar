// 7 core gadget categories for BuyBazaar
export const GADGET_CATEGORIES = [
  { slug: 'mobiles', name: 'Mobiles' },
  { slug: 'tws', name: 'TWS Earbuds' },
  { slug: 'tablets', name: 'Tablets' },
  { slug: 'wired-headphones', name: 'Wired Headphones' },
  { slug: 'powerbanks', name: 'Power Banks' },
  { slug: 'power-cables', name: 'Power Cables' },
  { slug: 'adapters', name: 'Adapters' },
];

// Format number as Indian Rupees (e.g. ₹1,34,900)
export function formatPrice(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(num));
}

// Calculate price after discount in Rupees
export function getDiscountedPrice(price, discountPercent = 0) {
  const base = Number(price) || 0;
  const discount = Number(discountPercent) || 0;
  if (discount <= 0 || discount >= 100) return Math.round(base);
  return Math.round(base * (1 - discount / 100));
}

// Convert category slug ("power-cables") into readable label ("Power Cables")
export function formatCategoryLabel(slug) {
  if (!slug) return 'Gadgets';
  const found = GADGET_CATEGORIES.find((cat) => cat.slug === slug.toLowerCase());
  if (found) return found.name;

  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Map DummyJSON category names into our 7 gadget categories
export function mapGadgetCategory(rawCategory = '', rawTitle = '') {
  const cat = rawCategory.toLowerCase();
  const title = rawTitle.toLowerCase();

  if (GADGET_CATEGORIES.some((c) => c.slug === cat)) {
    return cat;
  }

  if (cat === 'smartphones') return 'mobiles';
  if (cat === 'tablets') return 'tablets';

  if (cat === 'mobile-accessories') {
    if (title.includes('airpods') && !title.includes('max')) return 'tws';
    if (
      title.includes('headphone') ||
      title.includes('earphone') ||
      title.includes('beats') ||
      title.includes('airpods max')
    ) {
      return 'wired-headphones';
    }
    if (title.includes('battery')) return 'powerbanks';
    if (title.includes('cable')) return 'power-cables';
    if (title.includes('charger') || title.includes('adapter')) return 'adapters';
    return 'mobiles';
  }

  return null;
}

// Normalize API product response into consistent gadget shape with INR pricing
export function normalizeProduct(raw, onlyGadgets = false) {
  if (!raw) return null;

  const category = mapGadgetCategory(raw.category, raw.title);
  if (onlyGadgets && !category) {
    return null;
  }

  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images
      : raw.thumbnail
        ? [raw.thumbnail]
        : [];

  // Convert USD DummyJSON prices to INR (~85x) while keeping INR items untouched
  const rawPrice = Number(raw.price) || 0;
  const priceInInr = raw.isInr ? Math.round(rawPrice) : Math.round(rawPrice * 85);

  return {
    id: String(raw.id),
    title: raw.title || 'Untitled Product',
    description: raw.description || 'No description available.',
    price: priceInInr,
    discountPercentage: Number(raw.discountPercentage) || 0,
    rating: Number(raw.rating) || 4.4,
    stock: raw.stock !== undefined ? Number(raw.stock) : 20,
    brand: raw.brand || 'BuyBazaar',
    category: category || raw.category || 'adapters',
    thumbnail: raw.thumbnail || images[0] || '',
    images,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    sku: raw.sku || `BBZ-${raw.id}`,
    isFlagship: Boolean(raw.isFlagship),
    isOffer: Boolean(raw.isOffer || (Number(raw.discountPercentage) || 0) >= 10),
  };
}

// Parse JSON API response or trigger local fallback when backend/proxy is unavailable
export async function parseApiJson(res) {
  const contentType = res.headers.get('content-type') || '';
  if (res.status >= 500 || !contentType.includes('application/json')) {
    throw new TypeError('Backend offline');
  }
  return res.json();
}

// Format ISO date string (e.g. "Dec 17, 2026")
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
