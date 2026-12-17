import { GADGET_CATEGORIES, normalizeProduct } from '../utils/helpers';
import { LATEST_PRODUCTS } from '../data/latestProducts';
import { getAdminProducts } from './adminApi';

const API_URL = (import.meta.env.VITE_PRODUCT_API_URL || 'https://dummyjson.com').trim().replace(/\/+$/, '');
const DUMMY_CATEGORIES = ['smartphones', 'tablets', 'mobile-accessories'];

// Fetch sample tech products from DummyJSON (safe fallback if offline)
async function fetchDummyJsonGadgets() {
  try {
    const lists = await Promise.all(
      DUMMY_CATEGORIES.map(async (cat) => {
        const res = await fetch(`${API_URL}/products/category/${cat}?limit=50`);
        if (!res.ok) return [];
        const data = await res.json();
        return data.products || [];
      })
    );
    return lists.flat().map((item) => normalizeProduct(item, true)).filter(Boolean);
  } catch {
    return [];
  }
}

// Fetch all products (Admin MySQL Products + Latest 2026 Catalog + DummyJSON)
export async function fetchProducts() {
  const latestNormalized = LATEST_PRODUCTS.map((item) => normalizeProduct(item, false)).filter(Boolean);

  const [dummy, admin] = await Promise.all([
    fetchDummyJsonGadgets(),
    getAdminProducts().catch(() => []),
  ]);

  const taggedAdmin = admin.map((item) => ({
    ...item,
    id: `adm-${item.id}`,
  }));

  return [...taggedAdmin, ...latestNormalized, ...dummy];
}

// Fetch single product details by ID
export async function fetchProductById(id) {
  const strId = String(id);

  if (strId.startsWith('latest-')) {
    const found = LATEST_PRODUCTS.find((item) => item.id === strId);
    if (!found) throw new Error('Product not found.');
    return normalizeProduct(found, false);
  }

  if (strId.startsWith('adm-')) {
    const cleanId = strId.replace('adm-', '');
    const adminList = await getAdminProducts();
    const found = adminList.find((item) => String(item.id) === cleanId);
    if (!found) throw new Error('Product not found.');
    return { ...found, id: strId };
  }

  const res = await fetch(`${API_URL}/products/${strId}`);
  if (!res.ok) {
    throw new Error('Could not load product details.');
  }
  const data = await res.json();
  return normalizeProduct(data);
}

// Search products by name, brand, or category
export async function searchProductsApi(query) {
  const text = (query || '').trim().toLowerCase();
  if (!text) return [];

  const all = await fetchProducts();
  return all.filter(
    (item) =>
      item.title.toLowerCase().includes(text) ||
      item.brand.toLowerCase().includes(text) ||
      item.category.toLowerCase().includes(text)
  );
}

export async function fetchCategories() {
  return GADGET_CATEGORIES;
}

export async function fetchProductsByCategory(categorySlug) {
  const all = await fetchProducts();
  if (!categorySlug || categorySlug === 'all') return all;
  return all.filter((item) => item.category === categorySlug.toLowerCase());
}
