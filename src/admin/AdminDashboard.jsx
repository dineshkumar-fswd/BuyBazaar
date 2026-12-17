import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdminProducts } from '../services/adminApi';
import { getOrders } from '../services/orderApi';
import ProductManagement from './ProductManagement';
import OrderManagement from './OrderManagement';
import { formatPrice } from '../utils/helpers';

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [tab, setTab] = useState('orders');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [productsError, setProductsError] = useState('');

  async function loadProducts() {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const list = await getAdminProducts();
      setProducts(list);
    } catch (err) {
      setProductsError(err.message);
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadOrders() {
    setLoadingOrders(true);
    setOrdersError('');
    try {
      const list = await getOrders();
      setOrders(list);
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadOrders();
      loadProducts();
    }
  }, [isAdmin]);

  // Require Admin login to access Admin Orders & CRUD
  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Admin Login Required
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Sign in with an admin account (<code>admin@buybazaar.com</code> / <code>Admin123!</code>) to manage customer orders and products.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 dark:bg-blue-600"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  const error = ordersError || productsError;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-sm text-neutral-500">
            Manage Customer Orders &amp; Product Catalog (MySQL)
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadOrders();
            loadProducts();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error} — Make sure the backend server (`server/`) and MySQL are running.
        </div>
      )}

      {/* KPI Summary */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <p className="text-xs font-semibold text-neutral-500">Total Orders</p>
          <p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
            {orders.length}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <p className="text-xs font-semibold text-neutral-500">Order Revenue</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <p className="text-xs font-semibold text-neutral-500">MySQL Admin Products</p>
          <p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
            {products.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-6 border-b border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`border-b-2 pb-3 text-sm font-semibold ${
            tab === 'orders'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Customer Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`border-b-2 pb-3 text-sm font-semibold ${
            tab === 'products'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Products CRUD ({products.length})
        </button>
      </div>

      <div className="mt-6">
        {tab === 'orders' ? (
          <OrderManagement orders={orders} setOrders={setOrders} loading={loadingOrders} />
        ) : (
          <ProductManagement
            products={products}
            setProducts={setProducts}
            loading={loadingProducts}
            error={productsError}
            apiConfigured={true}
            onRetry={loadProducts}
          />
        )}
      </div>
    </div>
  );
}
