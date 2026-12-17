import { parseApiJson } from '../utils/helpers';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const LOCAL_ORDERS_KEY = 'buybazaar_orders_db';

export const ORDER_STATUSES = [
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const SAMPLE_ORDERS = [
  {
    id: 'ORD-48210',
    userId: 2,
    customer: { fullName: 'Aarav Mehta', email: 'demo@buybazaar.com', phone: '9876543210' },
    address: {
      street: '742 Evergreen Terrace',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
    },
    items: [
      {
        id: 'latest-1',
        title: 'Apple iPhone 17 Pro (256GB)',
        price: 126806,
        quantity: 1,
        thumbnail: '/images/iphone-17-pro.png',
      },
    ],
    subtotal: 126806,
    shippingCost: 0,
    total: 126806,
    status: 'Packed',
    createdAt: '2026-12-14T10:30:00.000Z',
  },
];

function readLocalOrders() {
  try {
    const saved = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!saved) {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(SAMPLE_ORDERS));
      return SAMPLE_ORDERS;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : SAMPLE_ORDERS;
  } catch {
    return SAMPLE_ORDERS;
  }
}

// Fetch all orders (or filter by userId)
export async function getOrders(userId = null) {
  try {
    const url = userId ? `${API_URL}/orders?userId=${userId}` : `${API_URL}/orders`;
    const res = await fetch(url);
    const data = await parseApiJson(res);
    if (!res.ok) throw new Error(data.message || 'Could not load orders.');
    return data;
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
    const all = readLocalOrders();
    return userId ? all.filter((o) => String(o.userId) === String(userId)) : all;
  }
}

// Save a new order from Checkout
export async function createOrder(orderPayload) {
  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    const data = await parseApiJson(res);
    if (!res.ok) throw new Error(data.message || 'Failed to place order.');
    return data;
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;

    const newOrder = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      ...orderPayload,
      status: 'Processing',
      createdAt: new Date().toISOString(),
    };
    const all = readLocalOrders();
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([newOrder, ...all]));
    return newOrder;
  }
}

// Update order status (Processing, Packed, Shipped, Delivered, Cancelled)
export async function updateOrderStatus(orderId, status) {
  try {
    const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await parseApiJson(res);
    if (!res.ok) throw new Error(data.message || 'Failed to update status.');
    return data;
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;

    const all = readLocalOrders().map((o) =>
      String(o.id) === String(orderId) ? { ...o, status } : o
    );
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(all));
    return { id: orderId, status };
  }
}
