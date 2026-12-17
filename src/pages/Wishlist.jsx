import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCategoryLabel, formatPrice, getDiscountedPrice } from '../utils/helpers';

export default function Wishlist() {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    removeFromWishlist(product.id);
    showToast(`Moved "${product.title}" to cart`, 'success');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 text-rose-500 dark:bg-rose-950/60 dark:text-rose-400">
          <Heart className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Your Wishlist is Empty
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Save items you love by tapping the heart icon on any product card. They stay saved right here across sessions.
        </p>
        <Link
          to="/shop"
          className="btn-primary mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
        >
          Discover Products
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
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {items.length} saved {items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <button
          type="button"
          onClick={clearWishlist}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Wishlist
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((product) => {
          const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
          return (
            <div
              key={product.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <Link
                  to={`/product/${product.id}`}
                  className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-4 dark:bg-slate-800"
                >
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </Link>
                <span className="mt-3 block text-[11px] font-semibold tracking-wider text-primary uppercase">
                  {formatCategoryLabel(product.category)}
                </span>
                <Link
                  to={`/product/${product.id}`}
                  className="mt-1 block font-display text-base font-bold text-slate-900 hover:text-primary dark:text-white"
                >
                  {product.title}
                </Link>
                <p className="mt-1 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {formatPrice(finalPrice)}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleMoveToCart(product)}
                  className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Move to Cart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeFromWishlist(product.id);
                    showToast(`Removed "${product.title}" from wishlist`, 'info');
                  }}
                  aria-label="Remove from wishlist"
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
