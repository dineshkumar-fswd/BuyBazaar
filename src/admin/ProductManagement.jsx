import { useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
} from '../services/adminApi';
import { useToast } from '../context/ToastContext';
import ProductForm from './ProductForm';
import Loader from '../components/Loader';
import { GADGET_CATEGORIES, formatCategoryLabel, formatPrice } from '../utils/helpers';

export default function ProductManagement({
  products,
  setProducts,
  loading,
  error,
  apiConfigured,
  onRetry,
}) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = products.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (search.trim() && !item.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  async function handleSave(formData) {
    setSaving(true);
    try {
      if (editingItem) {
        const updated = await updateAdminProduct(editingItem.id, formData);
        setProducts((prev) =>
          prev.map((p) => (p.id === editingItem.id ? updated : p))
        );
        showToast('Product updated (PUT)', 'success');
      } else {
        const created = await createAdminProduct(formData);
        setProducts((prev) => [created, ...prev]);
        showToast('Product added (POST)', 'success');
      }
      setShowForm(false);
      setEditingItem(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteAdminProduct(item.id);
      setProducts((prev) => prev.filter((p) => p.id !== item.id));
      showToast('Product deleted (DELETE)', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="rounded-lg border border-neutral-200 bg-white py-2 pr-3 pl-9 text-sm focus:border-blue-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="all">All Categories</option>
            {GADGET_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={!apiConfigured}
          onClick={() => {
            setEditingItem(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:bg-neutral-300 dark:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {loading ? (
        <Loader label="Loading products..." />
      ) : error && apiConfigured ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}{' '}
          <button type="button" onClick={onRetry} className="ml-2 font-semibold underline">
            Retry
          </button>
        </div>
      ) : !apiConfigured ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
          Configure <code>VITE_ADMIN_API_URL</code> in <code>.env</code> to create, edit, and delete products.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
          No products found. Click &ldquo;Add Product&rdquo; to create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-500 uppercase dark:border-neutral-800 dark:bg-neutral-800/50">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-neutral-900 dark:text-white">
                    {item.title}
                  </td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                    {formatCategoryLabel(item.category)}
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(item.price)}</td>
                  <td className="px-4 py-3">{item.stock}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        setShowForm(true);
                      }}
                      className="mr-2 inline-flex items-center gap-1 rounded border border-neutral-200 px-2.5 py-1 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <ProductForm
          initialProduct={editingItem}
          saving={saving}
          onSubmit={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
