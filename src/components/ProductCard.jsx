import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatCategoryLabel, formatPrice, getDiscountedPrice } from '../utils/helpers';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const saved = isInWishlist(product.id);
  const hasDiscount = product.discountPercentage >= 1;
  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;

  function handleAddToCart(e) {
    e.preventDefault();
    if (outOfStock) return;
    addToCart(product, 1);
    showToast(`${product.title} added to cart`, 'success');
  }

  function handleWishlist(e) {
    e.preventDefault();
    const added = toggleWishlist(product);
    showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
  }

  return (
    <article className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface transition hover:border-primary hover:shadow-lg dark:border-slate-800">
      {/* Fixed-height image box so every card aligns identically */}
      <Link
        to={`/product/${product.id}`}
        className="relative flex h-36 w-full shrink-0 items-center justify-center bg-slate-50 p-3 sm:h-48 sm:p-4 dark:bg-slate-800/60"
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />

        {hasDiscount && (
          <span className="absolute top-2 left-2 rounded-full bg-offer px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border bg-white/95 shadow-xs transition dark:bg-slate-900 ${
            saved
              ? 'border-rose-200 text-rose-600'
              : 'border-slate-200 text-slate-400 hover:text-rose-600 dark:border-slate-700'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
        </button>
      </Link>

      {/* Fixed-structure content area */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {/* Row 1: Category & Rating */}
        <div className="flex h-4 items-center justify-between gap-1 text-[10px] sm:text-xs">
          <span className="truncate font-semibold text-primary">
            {formatCategoryLabel(product.category)}
          </span>
          {product.rating > 0 && (
            <span className="flex shrink-0 items-center gap-0.5 font-semibold text-slate-700 dark:text-slate-300">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
          )}
        </div>

        {/* Row 2: Fixed 2-line title container */}
        <Link to={`/product/${product.id}`} className="mt-1.5 block h-9 sm:h-10">
          <h3 className="line-clamp-2 font-display text-xs font-bold leading-snug text-slate-900 group-hover:text-primary sm:text-sm dark:text-white">
            {product.title}
          </h3>
        </Link>

        {/* Row 3: Brand */}
        <p className="mt-1 h-4 truncate text-[11px] text-slate-400">{product.brand}</p>

        {/* Row 4: Price + Button pinned to bottom */}
        <div className="mt-auto border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <div className="mb-2.5 flex h-6 items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
            <span className="font-display text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
              {formatPrice(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="truncate text-[10px] text-slate-400 line-through sm:text-xs">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className="btn-secondary flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-[11px] font-semibold disabled:opacity-50 sm:text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
