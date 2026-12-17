import { useState } from 'react';
import { ORDER_STATUSES, updateOrderStatus } from '../services/orderApi';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import { formatDate, formatPrice } from '../utils/helpers';

export default function OrderManagement({ orders, setOrders, loading }) {
  const { showToast } = useToast();
  const [updatingId, setUpdatingId] = useState(null);

  async function handleStatusChange(orderId, nextStatus) {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
      showToast(`Order ${orderId} updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update order status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <Loader label="Loading orders..." />;

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
        No customer orders saved in MySQL yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-500 uppercase dark:border-neutral-800 dark:bg-neutral-800/50">
          <tr>
            <th className="px-4 py-3">Order ID</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Items</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Update Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-3.5 font-bold text-neutral-900 dark:text-white">
                {order.id}
              </td>
              <td className="px-4 py-3.5">
                <p className="font-medium text-neutral-900 dark:text-white">
                  {order.customer?.fullName || 'Guest'}
                </p>
                <p className="text-xs text-neutral-500">{order.customer?.email}</p>
              </td>
              <td className="px-4 py-3.5 text-neutral-600 dark:text-neutral-300">
                {formatDate(order.createdAt)}
              </td>
              <td className="px-4 py-3.5 text-xs text-neutral-600 dark:text-neutral-300">
                {order.items?.map((i) => `${i.quantity}× ${i.title}`).join(', ')}
              </td>
              <td className="px-4 py-3.5 font-bold text-blue-600">
                {formatPrice(order.total)}
              </td>
              <td className="px-4 py-3.5">
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-800 focus:border-blue-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
