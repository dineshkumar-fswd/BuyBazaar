import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchProductsApi } from '../services/productApi';
import { formatPrice, getDiscountedPrice } from '../utils/helpers';

export default function SearchBar({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleOutsideClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const matches = await searchProductsApi(query);
        if (!cancelled) {
          setResults(matches.slice(0, 5));
          setOpen(true);
        }
      } catch {
        if (!cancelled) setResults([]);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function handleSearch(e) {
    e.preventDefault();
    setOpen(false);
    navigate(query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : '/shop');
    onNavigate?.();
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={handleSearch} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search phones, earbuds, tablets, chargers..."
          className="w-full rounded-lg border border-transparent bg-white py-2 pr-8 pl-9 text-sm text-neutral-900 focus:border-amazon-orange focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setOpen(false);
            }}
            className="absolute right-2.5 text-neutral-400 hover:text-neutral-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {open && results.length > 0 && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1.5 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white shadow-lg dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setOpen(false);
                setQuery('');
                navigate(`/product/${item.id}`);
                onNavigate?.();
              }}
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <img
                src={item.thumbnail}
                alt={item.title}
                className="h-10 w-10 rounded object-contain"
              />
              <span className="flex-1 truncate text-sm font-medium text-neutral-800 dark:text-neutral-200">
                {item.title}
              </span>
              <span className="text-xs font-bold text-blue-600">
                {formatPrice(getDiscountedPrice(item.price, item.discountPercentage))}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
