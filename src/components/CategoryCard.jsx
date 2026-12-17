import { Link } from 'react-router-dom';
import {
  BatteryCharging,
  Cable,
  Headphones,
  PlugZap,
  Smartphone,
  Speaker,
  Tablet,
} from 'lucide-react';
import { formatCategoryLabel } from '../utils/helpers';

const ICONS = {
  mobiles: Smartphone,
  tws: Speaker,
  tablets: Tablet,
  'wired-headphones': Headphones,
  powerbanks: BatteryCharging,
  'power-cables': Cable,
  adapters: PlugZap,
};

export default function CategoryCard({ category, image, itemCount }) {
  const slug = category.slug || category;
  const label = formatCategoryLabel(category.name || slug);
  const Icon = ICONS[slug] || Smartphone;

  return (
    <Link
      to={`/shop?category=${slug}`}
      className="group flex h-full w-full min-w-0 flex-col items-center justify-between rounded-2xl border border-slate-200 bg-surface p-3 text-center transition hover:border-primary hover:shadow-md dark:border-slate-800"
    >
      <div className="flex h-16 w-full shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2 sm:h-20 dark:bg-slate-800">
        {image ? (
          <img
            src={image}
            alt={label}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Icon className="h-7 w-7 text-slate-400" />
        )}
      </div>

      <div className="mt-2.5 w-full">
        <h3 className="truncate font-display text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
          {label}
        </h3>
        {typeof itemCount === 'number' && (
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </p>
        )}
      </div>
    </Link>
  );
}
