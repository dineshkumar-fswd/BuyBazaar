import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, PackageCheck } from 'lucide-react';
import { formatDate, formatPrice } from '../utils/helpers';

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-11 w-11" />
        </div>

        <p className="mt-5 text-xs font-bold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
          Demo Order Confirmed
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Thank You for Shopping with BuyBazaar!
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Your demonstration order has been recorded. You can track its fulfillment status anytime from your Orders page or the Admin Console.
        </p>

        {order && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-left dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-700">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Order Reference</p>
                <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {order.id}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Placed On</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {formatDate(order.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Order Total</p>
                <p className="font-display text-lg font-extrabold text-primary">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            {order.address && (
              <div className="mt-4 text-xs text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-800 dark:text-white">Shipping To:</p>
                <p className="mt-0.5">
                  {order.customer?.fullName} · {order.address.street}, {order.address.city},{' '}
                  {order.address.state} {order.address.postalCode}, {order.address.country}
                </p>
              </div>
            )}

            {Array.isArray(order.items) && order.items.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-200">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/orders"
            className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold shadow-lg"
          >
            <PackageCheck className="h-4 w-4" />
            View My Orders
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
