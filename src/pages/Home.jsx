import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Percent,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import CategoryCard from '../components/CategoryCard';
import ProductGrid from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Loader';
import { GADGET_CATEGORIES, formatPrice, getDiscountedPrice } from '../utils/helpers';

const HERO_SLIDES = [
  {
    id: 'slide-iphone',
    badge: '2026 Apple Flagship',
    title: 'Apple iPhone 17 Pro',
    subtitle: 'A19 Pro chip, 120Hz ProMotion OLED & 48MP triple camera system.',
    priceText: 'From ₹1,26,806',
    ctaLabel: 'Shop iPhones',
    ctaLink: '/shop?search=Apple',
    secondaryLink: '/product/latest-1',
    image: '/images/iphone-17-pro.png',
    cardBg: 'from-white via-amber-50/75 to-orange-100/55',
    haloBg: 'from-amber-300/60 to-orange-200/60',
    badgeColor: 'bg-primary text-white',
  },
  {
    id: 'slide-samsung',
    badge: 'Samsung Flagships',
    title: 'Galaxy S25 Ultra & Z Fold',
    subtitle: '200MP ProVisual camera, built-in S Pen & Dynamic AMOLED 2X.',
    priceText: 'Up to 14% Off',
    ctaLabel: 'Shop Samsung',
    ctaLink: '/shop?search=Samsung',
    secondaryLink: '/product/latest-3',
    image: '/images/galaxy-s25-ultra.png',
    cardBg: 'from-white via-slate-50 to-teal-100/55',
    haloBg: 'from-teal-300/50 to-amber-200/50',
    badgeColor: 'bg-secondary text-white',
  },
  {
    id: 'slide-audio-power',
    badge: 'Limited Time Offer',
    title: 'AirPods Pro, Headphones & Chargers',
    subtitle: 'Studio wired headphones, 20,000mAh power banks & 100W braided cables.',
    priceText: 'Starting ₹1,000',
    ctaLabel: 'Explore Offer Zone',
    ctaLink: '/shop?sort=discount-desc',
    secondaryLink: '/shop?category=tws',
    image: '/images/airpods-pro.jpg',
    cardBg: 'from-white via-rose-50/70 to-amber-50/70',
    haloBg: 'from-red-200/70 to-amber-200/60',
    badgeColor: 'bg-red-600 text-white',
  },
];

const TOP_BRANDS = [
  { name: 'All Flagships', query: 'all', tag: 'Top Picks' },
  { name: 'Apple', query: 'Apple', tag: 'iPhone & iPad' },
  { name: 'Samsung', query: 'Samsung', tag: 'Galaxy Flagships' },
  { name: 'Google', query: 'Google', tag: 'Pixel Pro' },
  { name: 'OnePlus', query: 'OnePlus', tag: 'Fast 5G' },
  { name: 'Sony', query: 'Sony', tag: 'Studio Audio' },
  { name: 'Anker', query: 'Anker', tag: 'Power & Cables' },
];

export default function Home() {
  const { products, loading } = useProducts();
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeBrand, setActiveBrand] = useState('all');
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  function nextSlide() {
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  function prevSlide() {
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  }

  function handleTouchMove(e) {
    touchEndX.current = e.touches[0].clientX;
  }

  function handleTouchEnd() {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) < 40) return;
    if (diff > 0) nextSlide();
    else prevSlide();
  }

  const offerProducts = [...products]
    .filter((p) => p.discountPercentage >= 10)
    .sort((a, b) => b.discountPercentage - a.discountPercentage)
    .slice(0, 4);

  const flagshipProducts = products.filter((p) => {
    if (activeBrand === 'all') {
      return (
        p.brand === 'Apple' ||
        p.brand === 'Samsung' ||
        p.brand === 'Google' ||
        p.brand === 'OnePlus'
      );
    }
    return p.brand.toLowerCase() === activeBrand.toLowerCase();
  });

  const tabletsList = products.filter((p) => p.category === 'tablets').slice(0, 4);
  const audioAndPower = products
    .filter((p) =>
      ['tws', 'wired-headphones', 'powerbanks', 'power-cables', 'adapters'].includes(p.category)
    )
    .slice(0, 8);

  return (
    <div className="w-full min-w-0 space-y-8 pb-12 sm:space-y-12">
      {/* 1. NEW LIGHT EDITORIAL PEDESTAL CAROUSEL */}
      <section className="w-full border-b border-slate-200/80 bg-white py-4 sm:py-6 dark:border-slate-800 dark:bg-[#090D11]">
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-6">
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-surface shadow-lg dark:border-slate-800"
          >
            {/* Top Animated Slide Indicator Line */}
            <div className="grid grid-cols-3 bg-slate-100 dark:bg-slate-800">
              {HERO_SLIDES.map((s, idx) => (
                <div
                  key={s.id}
                  className={`h-1 transition-all duration-300 ${
                    idx === slideIndex ? 'bg-primary' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>

            {/* Sliding Track */}
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {HERO_SLIDES.map((slide) => (
                <div
                  key={slide.id}
                  className={`w-full shrink-0 bg-gradient-to-br ${slide.cardBg} px-5 py-6 sm:px-12 sm:py-11 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900`}
                >
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    {/* Left Copy */}
                    <div className="space-y-3 text-center lg:col-span-7 lg:text-left">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wider uppercase ${slide.badgeColor}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {slide.badge}
                      </span>

                      <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                        {slide.title}
                      </h1>

                      <p className="mx-auto max-w-lg text-xs leading-relaxed text-slate-600 sm:text-base lg:mx-0 dark:text-slate-300">
                        {slide.subtitle}
                      </p>

                      <p className="font-display text-lg font-extrabold text-primary sm:text-xl">
                        {slide.priceText}
                      </p>

                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 lg:justify-start">
                        <Link
                          to={slide.ctaLink}
                          className="btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold shadow-md sm:px-6 sm:py-3 sm:text-sm"
                        >
                          {slide.ctaLabel}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          to={slide.secondaryLink}
                          className="rounded-full border border-slate-300 bg-surface px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:border-primary hover:text-primary sm:py-3 sm:text-sm dark:border-slate-700 dark:text-white"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>

                    {/* Right Circular Pedestal Stage */}
                    <div className="relative flex justify-center lg:col-span-5">
                      <Link
                        to={slide.secondaryLink}
                        className="relative flex h-44 w-44 items-center justify-center rounded-full p-5 transition duration-300 hover:scale-105 sm:h-64 sm:w-64"
                      >
                        <span
                          className={`absolute inset-0 rounded-full bg-gradient-to-tr ${slide.haloBg} blur-md`}
                        />
                        <img
                          src={slide.image}
                          alt={slide.title}
                          className="relative z-10 max-h-full max-w-full rounded-2xl object-contain drop-shadow-xl"
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Footer Control Row */}
            <div className="flex items-center justify-between border-t border-slate-200/80 bg-white/90 px-4 py-2.5 sm:px-8 dark:border-slate-800 dark:bg-slate-950/90">
              <span className="font-display text-xs font-bold text-slate-500 dark:text-slate-400">
                0{slideIndex + 1} / 0{HERO_SLIDES.length}
              </span>

              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === slideIndex
                        ? 'w-7 bg-primary'
                        : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY ZONE (Crisp White Rounded Container) */}
      <section className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-surface p-3.5 shadow-xs sm:rounded-3xl sm:p-6 dark:border-slate-800">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="border-l-4 border-primary pl-3">
              <p className="text-[11px] font-bold tracking-wider text-primary uppercase">
                Category Zone
              </p>
              <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                Shop by Device
              </h2>
            </div>
            <Link
              to="/shop"
              className="shrink-0 text-xs font-bold text-primary hover:underline sm:text-sm"
            >
              All Categories →
            </Link>
          </div>

          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0">
            {GADGET_CATEGORIES.map((cat) => {
              const matching = products.filter((p) => p.category === cat.slug);
              return (
                <div key={cat.slug} className="w-32 shrink-0 snap-start lg:w-auto">
                  <CategoryCard
                    category={cat}
                    image={matching[0]?.thumbnail}
                    itemCount={matching.length}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OFFER ZONE (Limited Time Deals - RED ACCENT) */}
      <section className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 via-rose-50/75 to-orange-50/60 p-3.5 sm:rounded-3xl sm:p-6 dark:border-red-900/40 dark:from-red-950/30 dark:via-slate-900 dark:to-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-offer text-white sm:h-10 sm:w-10">
                <Percent className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold tracking-wider text-offer uppercase sm:text-[11px]">
                  Limited Time Deals
                </span>
                <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                  Offer Zone
                </h2>
              </div>
            </div>

            <Link
              to="/shop?sort=discount-desc"
              className="btn-offer inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold sm:px-4 sm:py-2"
            >
              All Deals →
            </Link>
          </div>

          {loading ? <ProductGridSkeleton count={4} /> : <ProductGrid products={offerProducts} />}

          {!loading && offerProducts.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/85 px-3.5 py-2.5 text-xs text-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Zap className="h-4 w-4 shrink-0 text-offer" />
                Save up to{' '}
                {formatPrice(
                  Math.max(
                    ...offerProducts.map(
                      (p) => p.price - getDiscountedPrice(p.price, p.discountPercentage)
                    )
                  )
                )}
              </span>
              <span className="font-semibold text-primary">Free delivery above ₹999</span>
            </div>
          )}
        </div>
      </section>

      {/* 4. TOP BRANDS ZONE (Full-Width Soft Mint-Slate Band) */}
      <section className="w-full min-w-0 border-y border-slate-200/80 bg-primary-soft py-7 sm:py-10 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-5">
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-primary uppercase">
                <Flame className="h-3.5 w-3.5" />
                Top Brands Zone
              </p>
              <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                Samsung, iPhone &amp; Flagships
              </h2>
            </div>

            <Link
              to={activeBrand === 'all' ? '/shop?category=mobiles' : `/shop?search=${activeBrand}`}
              className="text-xs font-bold text-primary hover:underline sm:text-sm"
            >
              View All →
            </Link>
          </div>

          <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
            {TOP_BRANDS.map((brand) => {
              const active = activeBrand === brand.query;
              return (
                <button
                  key={brand.query}
                  type="button"
                  onClick={() => setActiveBrand(brand.query)}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? 'border-primary bg-primary text-white shadow-sm'
                      : 'border-slate-200 bg-surface text-slate-800 hover:border-primary dark:border-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className="block text-xs font-bold">{brand.name}</span>
                  <span className={`block text-[10px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    {brand.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <ProductGrid products={flagshipProducts.slice(0, 8)} />
          )}
        </div>
      </section>

      {/* 5. TABLETS (Fresh Sky-Slate Rounded Container) */}
      <section className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
        <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-slate-50 p-3.5 shadow-xs sm:rounded-3xl sm:p-6 dark:border-sky-900/40 dark:from-slate-900 dark:to-slate-900">
          <SectionHeader title="Latest Tablets" to="/shop?category=tablets" />
          {loading ? <ProductGridSkeleton count={4} /> : <ProductGrid products={tabletsList} />}
        </div>
      </section>

      {/* 6. TWS, HEADPHONES & CHARGING (Deep Charcoal Showcase) */}
      <section className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
        <div className="rounded-2xl bg-secondary p-3.5 shadow-xl sm:rounded-3xl sm:p-6">
          <SectionHeader
            title="TWS, Headphones & Power Gear"
            to="/shop?category=tws"
            darkContainer
          />
          {loading ? <ProductGridSkeleton count={4} /> : <ProductGrid products={audioAndPower} />}
        </div>
      </section>

      {/* 7. ANIMATED SERVICE FEATURE CARDS */}
      <section className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Card 1: Running Delivery Van with Spinning Wheels */}
          <div className="flex items-center gap-4 rounded-2xl border border-sky-200/70 bg-gradient-to-br from-sky-50 via-white to-blue-50/70 p-4 shadow-xs sm:p-5 dark:border-sky-900/40 dark:from-slate-900 dark:to-slate-900">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-600/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <svg viewBox="0 0 64 48" className="h-10 w-12 overflow-visible" fill="none">
                <line
                  x1="2"
                  y1="16"
                  x2="11"
                  y2="16"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="animate-speed-line"
                />
                <line
                  x1="4"
                  y1="24"
                  x2="13"
                  y2="24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="animate-speed-line"
                  style={{ animationDelay: '0.35s' }}
                />

                <g className="animate-van">
                  <path
                    d="M14 11h24a3 3 0 0 1 3 3v18H14a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2Z"
                    fill="currentColor"
                    fillOpacity="0.16"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M41 18h10.5a3 3 0 0 1 2.4 1.2l4.1 5.5a3 3 0 0 1 .6 1.8V32H41V18Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path d="M44 21h6l3 4h-9v-4Z" fill="white" fillOpacity="0.8" />
                </g>

                <g className="animate-wheel">
                  <circle cx="22" cy="35" r="5.5" fill="#0F172A" stroke="currentColor" strokeWidth="2.2" />
                  <line x1="22" y1="30.5" x2="22" y2="39.5" stroke="white" strokeWidth="1.4" />
                  <line x1="17.5" y1="35" x2="26.5" y2="35" stroke="white" strokeWidth="1.4" />
                </g>

                <g className="animate-wheel">
                  <circle cx="49" cy="35" r="5.5" fill="#0F172A" stroke="currentColor" strokeWidth="2.2" />
                  <line x1="49" y1="30.5" x2="49" y2="39.5" stroke="white" strokeWidth="1.4" />
                  <line x1="44.5" y1="35" x2="53.5" y2="35" stroke="white" strokeWidth="1.4" />
                </g>
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                Free Express Shipping
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                On orders above ₹999
              </p>
            </div>
          </div>

          {/* Card 2: 100% Original Devices */}
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 p-4 shadow-xs sm:p-5 dark:border-emerald-900/40 dark:from-slate-900 dark:to-slate-900">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <span className="absolute h-10 w-10 animate-pulse rounded-full bg-emerald-400/25" />
              <ShieldCheck className="relative h-7 w-7" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                100% Original Devices
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Apple, Samsung, Pixel, Sony &amp; Anker
              </p>
            </div>
          </div>

          {/* Card 3: Live Order Tracking */}
          <Link
            to="/orders"
            className="flex items-center gap-4 rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-4 shadow-xs transition hover:shadow-md sm:p-5 dark:border-amber-900/40 dark:from-slate-900 dark:to-slate-900"
          >
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <span className="absolute h-8 w-8 animate-ping rounded-full bg-amber-500/35" />
              <span className="relative h-3.5 w-3.5 rounded-full bg-amber-500 ring-4 ring-amber-500/25" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                Live Order Tracking
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                Processing, Packed, Shipped &amp; Delivered
              </p>
              <div className="mt-2 flex items-center gap-1">
                <span className="h-1.5 flex-1 rounded-full bg-emerald-500" />
                <span className="h-1.5 flex-1 rounded-full bg-emerald-500" />
                <span className="h-1.5 flex-1 animate-pulse rounded-full bg-amber-500" />
                <span className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ title, to, darkContainer = false }) {
  const titleColor = darkContainer ? 'text-white' : 'text-slate-900 dark:text-white';
  const linkColor = darkContainer
    ? 'text-amazon-orange hover:underline'
    : 'text-primary hover:underline';

  return (
    <div className="mb-4 flex items-center justify-between gap-2 sm:mb-5">
      <h2 className={`font-display text-lg font-extrabold sm:text-2xl ${titleColor}`}>
        {title}
      </h2>
      <Link to={to} className={`shrink-0 text-xs font-bold sm:text-sm ${linkColor}`}>
        See all →
      </Link>
    </div>
  );
}
