import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, isAuthenticated, isAdmin, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setAddress(user?.address || '');
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Please Sign In</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Login or register to manage your profile and view your orders.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/login" className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white">
            Login
          </Link>
          <Link to="/register" className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-semibold">
            Register
          </Link>
        </div>
      </div>
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    if (!name.trim() || name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ name, phone, address });
      showToast('Profile saved to MySQL!', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {(user.role || 'customer').toUpperCase()}
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            {user.name}
          </h1>
          <p className="text-sm text-neutral-500">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-neutral-700"
        >
          Logout
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6 md:col-span-7 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <h2 className="font-display text-lg font-bold">Edit Profile</h2>
          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Delivery Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 dark:bg-blue-600"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <div className="space-y-3 md:col-span-5">
          <Link
            to="/orders"
            className="block rounded-xl border border-neutral-200 bg-white p-4 hover:border-blue-500 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <p className="font-semibold">My Order History</p>
            <p className="text-xs text-neutral-500">Check live order status updates</p>
          </Link>

          <Link
            to="/wishlist"
            className="block rounded-xl border border-neutral-200 bg-white p-4 hover:border-blue-500 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <p className="font-semibold">Saved Wishlist</p>
            <p className="text-xs text-neutral-500">View your saved gadgets</p>
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="block rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
            >
              <p className="font-semibold">Open Admin Panel</p>
              <p className="text-xs opacity-80">Manage customer orders &amp; products</p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
