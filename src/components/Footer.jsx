import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Subscribed to BuyBazaar deals!', 'success');
    setEmail('');
  }

  return (
    <footer className="mt-12 border-t border-slate-200 bg-surface dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Top Brand + Compact Newsletter Bento Card */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-secondary p-5 text-white sm:flex-row sm:items-center sm:rounded-3xl sm:p-8">
          <div className="max-w-md space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amazon-orange font-display text-sm font-extrabold text-[#0f1111]">
                B
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight">BUYBAZAAR</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              Mobiles, TWS earbuds, tablets, wired headphones, power banks, braided cables &amp; fast adapters.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-sm items-center gap-2 rounded-2xl bg-white/10 p-1.5 ring-1 ring-white/20"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for gadget offers..."
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="btn-primary inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold"
            >
              Join <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Clean 2-Column Mobile / 3-Column Desktop Links */}
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
          <div>
            <h4 className="text-[11px] font-extrabold tracking-wider text-slate-900 uppercase dark:text-white">
              Devices
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              <li><Link to="/shop?category=mobiles" className="hover:text-primary">Mobiles</Link></li>
              <li><Link to="/shop?category=tablets" className="hover:text-primary">Tablets</Link></li>
              <li><Link to="/shop?category=tws" className="hover:text-primary">TWS Earbuds</Link></li>
              <li><Link to="/shop?category=wired-headphones" className="hover:text-primary">Wired Headphones</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold tracking-wider text-slate-900 uppercase dark:text-white">
              Power &amp; Deals
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              <li><Link to="/shop?category=powerbanks" className="hover:text-primary">Power Banks</Link></li>
              <li><Link to="/shop?category=power-cables" className="hover:text-primary">Power Cables</Link></li>
              <li><Link to="/shop?category=adapters" className="hover:text-primary">Adapters</Link></li>
              <li><Link to="/shop?sort=discount-desc" className="hover:text-offer">Offer Zone</Link></li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-[11px] font-extrabold tracking-wider text-slate-900 uppercase dark:text-white">
              Account &amp; Orders
            </h4>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 sm:grid-cols-1 sm:text-sm dark:text-slate-400">
              <li><Link to="/orders" className="hover:text-primary">Order History</Link></li>
              <li><Link to="/wishlist" className="hover:text-primary">Wishlist</Link></li>
              <li><Link to="/login" className="hover:text-primary">Login / Register</Link></li>
              <li><Link to="/admin" className="hover:text-primary">Admin Panel</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-5 text-center text-[11px] text-slate-500 sm:flex-row sm:text-xs dark:border-slate-800">
          <span>© {new Date().getFullYear()} BuyBazaar Electronics.</span>
          <span>
            Developed and maintained by{' '}
            <a
              href="https://dineshkumarfswd.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Dinesh Kumar
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
