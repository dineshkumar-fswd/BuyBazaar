import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, Star, Zap } from 'lucide-react';
import { fetchProductById, fetchProductsByCategory } from '../services/productApi';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import ProductGrid from '../components/ProductGrid';
import { formatCategoryLabel, formatPrice, getDiscountedPrice } from '../utils/helpers';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProductById(id);
        if (cancelled) return;
        setProduct(data);
        setActiveImage(data.images?.[0] || data.thumbnail);
        setQty(1);

        const sameCategory = await fetchProductsByCategory(data.category);
        if (!cancelled) {
          setRelated(sameCategory.filter((item) => item.id !== data.id).slice(0, 4));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load product.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    window.scrollTo(0, 0);
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <Loader label="Loading product..." fullScreen />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-rose-600">{error || 'Product not found'}</p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-semibold text-blue-600 underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const wishlisted = isInWishlist(product.id);
  const images = product.images?.length > 0 ? product.images : [product.thumbnail];

  function handleAddToCart() {
    addToCart(product, qty);
    showToast(`Added ${qty} × ${product.title} to cart`, 'success');
  }

  function handleBuyNow() {
    addToCart(product, qty);
    navigate('/checkout');
  }

  function handleToggleWishlist() {
    const added = toggleWishlist(product);
    showToast(added ? 'Added to wishlist' : 'Removed from wishlist', 'info');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-blue-600">
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
            <img
              src={activeImage || product.thumbnail}
              alt={product.title}
              className="h-full w-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`h-16 w-16 shrink-0 rounded-lg border bg-white p-1.5 dark:bg-neutral-900 ${
                    activeImage === img ? 'border-blue-600' : 'border-neutral-200 dark:border-neutral-800'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5 lg:col-span-6">
          <div className="flex items-center gap-3 text-xs font-semibold text-neutral-500">
            <span className="rounded bg-neutral-100 px-2.5 py-1 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
              {formatCategoryLabel(product.category)}
            </span>
            <span>Brand: {product.brand}</span>
            <span className="flex items-center gap-1 text-neutral-700 dark:text-neutral-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {product.rating}
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white">
            {product.title}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-neutral-900 dark:text-white">
              {formatPrice(finalPrice)}
            </span>
            {product.discountPercentage >= 1 && (
              <span className="text-base text-neutral-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {product.description}
          </p>

          <p className="text-sm font-semibold text-primary">
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </p>

          {/* Quantity Row */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-300">
              Quantity
            </span>
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-slate-900 dark:text-white">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                disabled={product.stock <= 0 || qty >= product.stock}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Equal-Size Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="btn-secondary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold disabled:opacity-50 sm:text-sm"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold disabled:opacity-50 sm:text-sm"
            >
              <Zap className="h-4 w-4 shrink-0" />
              <span>Buy Now</span>
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`col-span-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold transition sm:col-span-1 sm:text-sm ${
                wishlisted
                  ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-rose-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Heart className={`h-4 w-4 shrink-0 ${wishlisted ? 'fill-current' : ''}`} />
              <span>{wishlisted ? 'Saved in Wishlist' : 'Wishlist'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-neutral-200 pt-10 dark:border-neutral-800">
          <h2 className="mb-6 font-display text-xl font-bold text-neutral-900 dark:text-white">
            Related Products
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
