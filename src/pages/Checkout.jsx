import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../services/orderApi';
import { formatPrice } from '../utils/helpers';

export default function Checkout() {
  const { items, itemCount, subtotal, shippingCost, total, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address || '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Add items to your cart before proceeding to demonstration checkout.
        </p>
        <Link
          to="/shop"
          className="btn-primary mt-6 inline-block rounded-full px-6 py-3 text-sm font-bold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'A valid email address is required.';
    }
    if (!formData.phone.trim() || !/^[0-9+\-()\s]{7,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Valid contact phone number is required (min 7 digits).';
    }
    if (!formData.street.trim()) nextErrors.street = 'Street address is required.';
    if (!formData.city.trim()) nextErrors.city = 'City is required.';
    if (!formData.state.trim()) nextErrors.state = 'State / Region is required.';
    if (!formData.postalCode.trim() || formData.postalCode.trim().length < 4) {
      nextErrors.postalCode = 'Valid postal code is required.';
    }
    if (!formData.country.trim()) nextErrors.country = 'Country is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted checkout fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        userId: user?.id || null,
        customer: {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        },
        address: {
          street: formData.street.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          postalCode: formData.postalCode.trim(),
          country: formData.country.trim(),
        },
        notes: formData.notes.trim(),
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          thumbnail: item.thumbnail,
        })),
        subtotal,
        shippingCost,
        total,
      };

      const createdOrder = await createOrder(orderPayload);
      clearCart();
      showToast(`Order ${createdOrder.id} placed successfully!`, 'success');
      navigate('/order-success', { state: { order: createdOrder } });
    } catch (err) {
      showToast(err.message || 'Could not place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Cart
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        Checkout
      </h1>

      {/* Demonstration Checkout Banner */}
      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary-soft p-4 text-sm text-slate-800 dark:text-slate-100">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="font-bold">Demonstration Checkout Mode</p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            This checkout simulates an order workflow for demonstration purposes. Do not enter sensitive real payment credentials — no payment card details are collected or processed.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Customer Contact Info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              1. Customer &amp; Contact Information
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
                placeholder="Jane Doe"
              />
              <Field
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="jane@example.com"
              />
              <div className="sm:col-span-2">
                <Field
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              2. Delivery Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  label="Street Address"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  error={errors.street}
                  placeholder="742 Evergreen Terrace, Apt 4B"
                />
              </div>
              <Field
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                error={errors.city}
                placeholder="San Francisco"
              />
              <Field
                label="State / Province"
                name="state"
                value={formData.state}
                onChange={handleChange}
                error={errors.state}
                placeholder="CA"
              />
              <Field
                label="Postal Code"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                error={errors.postalCode}
                placeholder="94107"
              />
              <Field
                label="Country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                error={errors.country}
                placeholder="United States"
              />
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Gate code, drop-off preference, etc."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Order Summary ({itemCount})
            </h2>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 object-contain p-1 dark:bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Subtotal</dt>
                <dd className="font-semibold">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <dt>Shipping</dt>
                <dd className="font-semibold">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">FREE</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 font-display text-lg font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
                <dt>Total</dt>
                <dd className="text-primary">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-lg disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing Demo Order...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Place Demo Order
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" />
              Simulated order creation · No real payment charged
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, name, type = 'text', value, onChange, error, placeholder }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-white ${
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-slate-200 focus:border-primary dark:border-slate-700'
        }`}
      />
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
