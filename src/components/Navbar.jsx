import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Heart,
  Home as HomeIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Percent,
  ShoppingBag,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { GADGET_CATEGORIES } from '../utils/helpers';
import SearchBar from './SearchBar';

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  function linkClass({ isActive }) {
    return isActive
      ? 'rounded-full bg-amazon-orange px-3.5 py-1.5 text-xs font-bold text-[#0f1111] shadow-xs'
      : 'rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-secondary hover:text-amazon-orange';
  }

  function closeDrawer() {
    setDrawerOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-secondary-hover bg-secondary text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* Brand Logo */}
          <Link to="/" onClick={closeDrawer} className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amazon-orange font-display text-base font-extrabold text-[#0f1111] shadow-md">
              B
            </div>
            <div className="leading-none">
              <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
                BUYBAZAAR
              </span>
              <span className="mt-0.5 block text-[9px] font-bold tracking-[0.18em] text-amazon-orange uppercase">
                Gadgets Hub
              </span>
            </div>
          </Link>

          {/* Desktop Search */}
          <div className="hidden max-w-md flex-1 md:block">
            <SearchBar />
          </div>

          {/* Nav Links & Clean Pill Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <nav className="mr-1 hidden items-center gap-1 rounded-full border border-slate-700 bg-secondary-hover p-1 lg:flex">
              <NavLink to="/" className={linkClass}>Home</NavLink>
              <NavLink to="/shop" className={linkClass}>Shop</NavLink>
              <NavLink to="/orders" className={linkClass}>Orders</NavLink>
              <NavLink to="/admin" className={linkClass}>
                {isAdmin ? 'Admin Panel' : 'Admin'}
              </NavLink>
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-secondary-hover text-slate-100 hover:border-amazon-orange lg:flex"
            >
              {isDark ? <Sun className="h-4 w-4 text-amazon-orange" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-slate-700 bg-secondary-hover px-3.5 text-xs font-bold text-white hover:border-amazon-orange lg:flex"
            >
              <User className="h-3.5 w-3.5" />
              <span>{isAuthenticated ? user?.name?.split(' ')[0] : 'Login'}</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-secondary-hover text-white hover:border-amazon-orange"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-offer px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Cart"
              className="btn-primary flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold shadow-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{itemCount}</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-secondary-hover text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="border-t border-secondary-hover px-3 py-2 md:hidden">
          <SearchBar onNavigate={closeDrawer} />
        </div>

        {/* Desktop Category Strip (Amazon Navy Sub-Bar) */}
        <div className="hidden border-t border-slate-800 bg-secondary-hover lg:block">
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-2">
            <Link
              to="/shop"
              className="btn-secondary shrink-0 rounded-full px-3 py-1 text-xs font-bold"
            >
              All Gadgets
            </Link>
            {GADGET_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop?category=${cat.slug}`}
                className="shrink-0 rounded-full border border-slate-600 bg-secondary/80 px-3 py-1 text-xs font-semibold text-slate-100 transition hover:border-amazon-orange hover:text-amazon-orange"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Sheet Navigation (Clean Modern Look, No "Menu" Word) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
          <div
            onClick={closeDrawer}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            aria-hidden="true"
          />

          <div className="relative z-10 max-h-[86vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-slate-950">
            {/* Sheet Drag Handle & Header */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />

            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <Link to="/" onClick={closeDrawer} className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amazon-orange font-display text-sm font-extrabold text-[#0f1111]">
                  B
                </div>
                <span className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  BUYBAZAAR
                </span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {isDark ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-400" /> Light
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" /> Dark
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Account Tile */}
            <div className="mt-4">
              {isAuthenticated ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-100 p-3.5 dark:bg-slate-900">
                  <Link to="/profile" onClick={closeDrawer} className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      closeDrawer();
                      navigate('/');
                    }}
                    className="flex h-8 items-center gap-1 rounded-full bg-rose-100 px-3 text-xs font-bold text-rose-600 dark:bg-rose-950/60"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Exit
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={closeDrawer}
                    className="btn-primary rounded-2xl py-2.5 text-center text-xs font-bold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeDrawer}
                    className="rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-center text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* 2-Column Quick App Grid */}
            <nav className="mt-4 grid grid-cols-2 gap-2">
              <SheetTile to="/" icon={HomeIcon} label="Home" onClick={closeDrawer} />
              <SheetTile to="/shop" icon={Store} label="All Gadgets" onClick={closeDrawer} />
              <SheetTile
                to="/shop?sort=discount-desc"
                icon={Percent}
                label="Offer Zone"
                onClick={closeDrawer}
              />
              <SheetTile to="/orders" icon={Package} label="My Orders" onClick={closeDrawer} />
              <SheetTile
                to="/wishlist"
                icon={Heart}
                label={`Wishlist (${wishlistCount})`}
                onClick={closeDrawer}
              />
              <SheetTile
                to="/admin"
                icon={LayoutDashboard}
                label={isAdmin ? 'Admin Panel' : 'Admin'}
                onClick={closeDrawer}
                highlight
              />
            </nav>

            {/* Category Chips */}
            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-2.5 text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
                Browse Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {GADGET_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/shop?category=${cat.slug}`}
                    onClick={closeDrawer}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SheetTile({ to, icon: Icon, label, onClick, highlight = false }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center justify-between rounded-2xl px-3 py-3 text-xs font-bold transition ${
        highlight
          ? 'bg-amazon-orange text-[#0f1111]'
          : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-100'
      }`}
    >
      <span className="flex items-center gap-2 truncate">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
    </Link>
  );
}
