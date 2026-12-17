import { normalizeProduct, parseApiJson } from '../utils/helpers';

const CUSTOM_ADMIN_URL = (import.meta.env.VITE_ADMIN_API_URL || '').trim().replace(/\/+$/, '');
const LOCAL_API_URL = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const ADMIN_API_URL = CUSTOM_ADMIN_URL || `${LOCAL_API_URL}/products`;
const LOCAL_ADMIN_PRODUCTS_KEY = 'buybazaar_admin_products_db';

function readLocalProducts() {
  try {
    const saved = localStorage.getItem(LOCAL_ADMIN_PRODUCTS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isAdminApiConfigured() {
  return Boolean(ADMIN_API_URL);
}

export function getAdminApiConfigError() {
  return 'Could not reach backend API.';
}

// 1. READ (GET)
export async function getAdminProducts() {
  try {
    const res = await fetch(ADMIN_API_URL);
    const data = await parseApiJson(res);
    if (!res.ok) throw new Error(data.message || `GET products failed (${res.status})`);
    return Array.isArray(data) ? data.map((item) => normalizeProduct({ ...item, isInr: true })) : [];
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
    return readLocalProducts().map((item) => normalizeProduct({ ...item, isInr: true }));
  }
}

// 2. CREATE (POST)
export async function createAdminProduct(product) {
  const payload = {
    title: product.title.trim(),
    description: product.description.trim(),
    price: Number(product.price),
    discountPercentage: Number(product.discountPercentage) || 0,
    category: product.category,
    brand: product.brand || 'Generic',
    stock: Number(product.stock) || 0,
    rating: Number(product.rating) || 4.5,
    thumbnail: product.thumbnail.trim(),
  };

  try {
    const res = await fetch(ADMIN_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const created = await parseApiJson(res);
    if (!res.ok) throw new Error(created.message || `POST product failed (${res.status})`);
    return normalizeProduct({ ...created, isInr: true });
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
    const created = { id: String(Date.now()), ...payload };
    const next = [created, ...readLocalProducts()];
    localStorage.setItem(LOCAL_ADMIN_PRODUCTS_KEY, JSON.stringify(next));
    return normalizeProduct({ ...created, isInr: true });
  }
}

// 3. UPDATE (PUT)
export async function updateAdminProduct(id, product) {
  const payload = {
    title: product.title.trim(),
    description: product.description.trim(),
    price: Number(product.price),
    discountPercentage: Number(product.discountPercentage) || 0,
    category: product.category,
    brand: product.brand || 'Generic',
    stock: Number(product.stock) || 0,
    rating: Number(product.rating) || 4.5,
    thumbnail: product.thumbnail.trim(),
  };

  try {
    const res = await fetch(`${ADMIN_API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const updated = await parseApiJson(res);
    if (!res.ok) throw new Error(updated.message || `PUT product failed (${res.status})`);
    return normalizeProduct({ ...updated, isInr: true });
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
    const next = readLocalProducts().map((item) =>
      String(item.id) === String(id) ? { ...item, ...payload } : item
    );
    localStorage.setItem(LOCAL_ADMIN_PRODUCTS_KEY, JSON.stringify(next));
    return normalizeProduct({ id, ...payload, isInr: true });
  }
}

// 4. DELETE (DELETE)
export async function deleteAdminProduct(id) {
  try {
    const res = await fetch(`${ADMIN_API_URL}/${id}`, { method: 'DELETE' });
    const data = await parseApiJson(res);
    if (!res.ok) throw new Error(data.message || `DELETE product failed (${res.status})`);
    return data;
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
    const next = readLocalProducts().filter((item) => String(item.id) !== String(id));
    localStorage.setItem(LOCAL_ADMIN_PRODUCTS_KEY, JSON.stringify(next));
    return { deleted: true };
  }
}
