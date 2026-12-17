import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCategoryLabel, formatPrice } from '../utils/helpers';

export default function CartItem({ item }) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
      <Link
        to={`/product/${item.id}`}
        className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2 dark:bg-slate-800"
      >
        <img
          src={item.thumbnail}
          alt={item.title}
          className="h-full w-full object-contain"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">
          {formatCategoryLabel(item.category)}
        </span>
        <Link
          to={`/product/${item.id}`}
          className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-primary dark:text-white"
        >
          {item.title}
        </Link>
        <div className="mt-1 flex items-center gap-2 text-sm">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {formatPrice(item.price)}
          </span>
          {item.discountPercentage >= 1 && (
            <span className="text-xs text-slate-400 line-through">
              {formatPrice(item.originalPrice)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => decreaseQuantity(item.id)}
            aria-label="Decrease quantity"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-9 text-center text-sm font-bold text-slate-900 dark:text-white">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => increaseQuantity(item.id)}
            disabled={item.quantity >= (item.stock ?? 99)}
            aria-label="Increase quantity"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-sm disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-w-[84px] text-right">
          <p className="font-display text-base font-extrabold text-slate-900 dark:text-white">
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => removeFromCart(item.id)}
          aria-label={`Remove ${item.title}`}
          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
