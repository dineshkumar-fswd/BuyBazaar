import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOrders } from '../services/orderApi';
import Loader from '../components/Loader';
import { formatDate, formatPrice } from '../utils/helpers';

const STATUS_STYLE = {
  Processing: 'bg-amber-100 text-amber-800',
  Packed: 'bg-sky-100 text-sky-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800',
};

export default function MyOrders() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadMyOrders() {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getOrders(user.role === 'admin' ? null : user.id);
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Could not load order history.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyOrders();
  }, [user?.id]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Sign In to View Your Orders</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Your order history and live status updates (Processing, Packed, Shipped, Delivered) are saved to your account.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            My Order History
          </h1>
          <p className="text-sm text-neutral-500">Track status updates from the admin team</p>
        </div>
        <button
          type="button"
          onClick={loadMyOrders}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold dark:border-neutral-700 dark:bg-neutral-900"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <Loader label="Loading your orders..." />
      ) : error ? (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center dark:border-neutral-700 dark:bg-neutral-900">
          <p className="font-semibold">No orders placed yet.</p>
          <Link to="/shop" className="mt-3 inline-block text-sm font-semibold text-blue-600 underline">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-800">
                <div className="flex gap-6 text-sm">
                  <div>
                    <span className="block text-xs text-neutral-400">Order ID</span>
                    <span className="font-bold">{order.id}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-neutral-400">Date</span>
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-neutral-400">Total</span>
                    <span className="font-bold text-blue-600">{formatPrice(order.total)}</span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    STATUS_STYLE[order.status] || STATUS_STYLE.Processing
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-neutral-700 dark:text-neutral-300">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
