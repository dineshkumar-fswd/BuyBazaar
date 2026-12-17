import { PackageOpen } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductGrid({
  products,
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your filters or search keywords.',
  actionSlot = null,
}) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <PackageOpen className="h-6 w-6" />
        </div>
        <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          {emptyDescription}
        </p>
        {actionSlot && <div className="mt-4">{actionSlot}</div>}
      </div>
    );
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
