import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import ProductGrid from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Loader';
import {
  GADGET_CATEGORIES,
  formatCategoryLabel,
  formatPrice,
  getDiscountedPrice,
} from '../utils/helpers';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, error, retry } = useProducts();

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [maxPrice, setMaxPrice] = useState(200000);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  // Filter products simply
  const filtered = products.filter((item) => {
    const finalPrice = getDiscountedPrice(item.price, item.discountPercentage);
    if (category !== 'all' && item.category !== category) return false;
    if (finalPrice > maxPrice) return false;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const match =
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Sort filtered products
  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort(
      (a, b) =>
        getDiscountedPrice(a.price, a.discountPercentage) -
        getDiscountedPrice(b.price, b.discountPercentage)
    );
  } else if (sortBy === 'price-desc') {
    sorted.sort(
      (a, b) =>
        getDiscountedPrice(b.price, b.discountPercentage) -
        getDiscountedPrice(a.price, a.discountPercentage)
    );
  } else if (sortBy === 'rating-desc') {
    sorted.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'discount-desc') {
    sorted.sort((a, b) => b.discountPercentage - a.discountPercentage);
  }

  const displayed = sorted.slice(0, visibleCount);

  function selectCategory(slug) {
    setCategory(slug);
    setVisibleCount(12);
    const nextParams = new URLSearchParams(searchParams);
    if (slug === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', slug);
    }
    setSearchParams(nextParams);
  }

  function resetFilters() {
    setCategory('all');
    setSearch('');
    setSortBy('featured');
    setMaxPrice(200000);
    setVisibleCount(12);
    setSearchParams({});
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center dark:border-neutral-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            {category === 'all' ? 'All Gadgets' : formatCategoryLabel(category)}
          </h1>
          <p className="text-sm text-neutral-500">
            Showing {displayed.length} of {sorted.length} products
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Top Rated</option>
          <option value="discount-desc">Biggest Offers (% Off)</option>
        </select>
      </div>

      {/* Category Filter Pills (Swipeable on Mobile) */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => selectCategory('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              category === 'all'
                ? 'bg-primary text-white'
                : 'border border-slate-200 bg-surface text-slate-700 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            All
          </button>
          {GADGET_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => selectCategory(cat.slug)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                category === cat.slug
                  ? 'bg-primary text-white'
                  : 'border border-slate-200 bg-surface text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Price Bar */}
      <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or brand..."
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pr-3 pl-9 text-sm focus:border-blue-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800"
          />
        </div>

        <div className="flex items-center gap-4">
          <span className="shrink-0 text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            Max Price: {formatPrice(maxPrice)}
          </span>
          <input
            type="range"
            min={500}
            max={200000}
            step={1000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[var(--color-primary)]"
          />
          <button
            type="button"
            onClick={resetFilters}
            className="shrink-0 text-xs font-semibold text-primary hover:underline"
          >
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <>
            <ProductGrid
              products={displayed}
              emptyTitle="No products found in this category"
              emptyDescription="Reset filters or add products to this category from the Admin CRUD page."
              actionSlot={
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Show All Gadgets
                  </button>
                  <Link
                    to="/admin"
                    className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 dark:border-neutral-700 dark:text-neutral-200"
                  >
                    Add via Admin CRUD
                  </Link>
                </div>
              }
            />

            {visibleCount < sorted.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="rounded-lg border border-neutral-300 bg-white px-6 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
