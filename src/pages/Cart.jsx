import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';
import { formatPrice } from '../utils/helpers';

export default function Cart() {
  const {
    items,
    itemCount,
    subtotal,
    shippingCost,
    total,
    remainingForFreeShipping,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-soft text-primary">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Your Shopping Cart is Empty
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Looks like you haven&apos;t added anything yet. Explore our live catalog to discover trending gadgets, fashion, and home essentials.
        </p>
        <Link
          to="/shop"
          className="btn-primary mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Order Summary
            </h2>

            {remainingForFreeShipping > 0 ? (
              <div className="mt-4 rounded-xl bg-primary-soft p-3 text-xs font-medium text-primary">
                Add <strong>{formatPrice(remainingForFreeShipping)}</strong> more to unlock{' '}
                <strong>FREE shipping</strong>!
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                You unlocked complimentary express shipping!
              </div>
            )}

            <dl className="mt-6 space-y-3 border-b border-slate-100 pb-5 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Subtotal ({itemCount} items)</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Estimated Shipping</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">FREE</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between">
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                Total
              </span>
              <span className="font-display text-2xl font-extrabold text-primary">
                {formatPrice(total)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-lg"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/shop"
              className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-primary dark:text-slate-400"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
