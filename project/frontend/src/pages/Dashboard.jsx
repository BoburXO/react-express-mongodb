import { useState, useEffect } from 'react';
import api from '../utils/api';
import useAuthStore from '../context/authStore';

// ── Products Tab ─────────────────────────────────────────────────────────────
const ProductsTab = ({ categories }) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/products?page=${page}&limit=8`);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch {
      setError('Mahsulotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', stock: '', category: '' });
    setEditItem(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        await api.put(`/products/${editItem._id}`, form);
      } else {
        await api.post('/products', form);
      }
      resetForm();
      fetchProducts(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (p) => {
    setEditItem(p);
    setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, category: p.category?._id || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts(pagination.page);
    } catch {
      setError('O\'chirishda xatolik');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Jami <span className="font-semibold text-slate-700 dark:text-slate-200">{pagination.total}</span> ta mahsulot
        </p>
        <button
          onClick={() => { setShowForm(true); setEditItem(null); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium text-sm transition-all active:scale-95"
        >
          + Mahsulot qo'shish
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center gap-2">
          ⚠️ {error}
          <button onClick={() => setError('')} className="ml-auto">✕</button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="card p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                {editItem ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}
              </h2>
              <button onClick={resetForm} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Mahsulot nomi *" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              <textarea placeholder="Tavsif (ixtiyoriy)" value={form.description} rows={2}
                onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min="0" placeholder="Narx *" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
                <input type="number" min="0" placeholder="Ombor" value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
              </div>
              <select required value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                <option value="">Kategoriya tanlang *</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              {categories.length === 0 && (
                <p className="text-xs text-amber-500">⚠️ Avval "Kategoriyalar" tabida kategoriya qo'shing</p>
              )}
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={submitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl font-semibold text-sm">
                  {submitting ? 'Saqlanmoqda...' : editItem ? 'Saqlash' : 'Yaratish'}
                </button>
                <button type="button" onClick={resetForm}
                  className="flex-1 border border-slate-200 dark:border-slate-700 py-2.5 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-700">
                  Bekor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Yuklanmoqda...
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-3">📦</p>
            <p className="text-slate-400 font-medium">Mahsulotlar yo'q</p>
            <p className="text-slate-400 text-sm mt-1">Birinchi mahsulotni qo'shing</p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Mahsulot</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Kategoriya</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Narx</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Ombor</th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800 dark:text-white">{p.name}</p>
                      {p.description && <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[180px]">{p.description}</p>}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium">
                        {p.category?.name || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-800 dark:text-white">
                      {p.price.toLocaleString()} <span className="text-xs font-normal text-slate-400">so'm</span>
                    </td>
                    <td className="px-5 py-4 text-right hidden md:table-cell">
                      <span className={p.stock === 0 ? 'text-red-500 font-medium' : 'text-emerald-600 font-medium'}>{p.stock}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(p)} className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30">✏️</button>
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 dark:border-slate-700">
                <span className="text-xs text-slate-500">Jami {pagination.total} ta</span>
                <div className="flex gap-1">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => fetchProducts(p)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === pagination.page ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ── Categories Tab ────────────────────────────────────────────────────────────
const CategoriesTab = ({ categories, setCategories }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const resetForm = () => {
    setForm({ name: '', description: '' });
    setEditItem(null);
    setShowForm(false);
  };

  const refetch = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch {
      setError('Kategoriyalarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Kategoriya nomi majburiy');
    setSubmitting(true);
    setError('');
    try {
      if (editItem) {
        await api.put(`/categories/${editItem._id}`, form);
      } else {
        await api.post('/categories', form);
      }
      resetForm();
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (c) => {
    setEditItem(c);
    setForm({ name: c.name, description: c.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    try {
      await api.delete(`/categories/${id}`);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'O\'chirishda xatolik');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Jami <span className="font-semibold text-slate-700 dark:text-slate-200">{categories.length}</span> ta kategoriya
        </p>
        <button
          onClick={() => { setShowForm(true); setEditItem(null); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium text-sm transition-all active:scale-95"
        >
          + Kategoriya qo'shish
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center gap-2">
          ⚠️ {error}
          <button onClick={() => setError('')} className="ml-auto">✕</button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="card p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                {editItem ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}
              </h2>
              <button onClick={resetForm} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nomi *</label>
                <input
                  required
                  placeholder="Masalan: Elektronika"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Tavsif</label>
                <textarea
                  placeholder="Qisqa tavsif (ixtiyoriy)"
                  value={form.description}
                  rows={2}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={submitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl font-semibold text-sm">
                  {submitting ? 'Saqlanmoqda...' : editItem ? 'Saqlash' : 'Yaratish'}
                </button>
                <button type="button" onClick={resetForm}
                  className="flex-1 border border-slate-200 dark:border-slate-700 py-2.5 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-700">
                  Bekor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
          Yuklanmoqda...
        </div>
      ) : categories.length === 0 ? (
        <div className="card text-center py-20">
          <p className="text-4xl mb-3">🗂️</p>
          <p className="text-slate-400 font-medium">Kategoriyalar yo'q</p>
          <p className="text-slate-400 text-sm mt-1">Birinchi kategoriyani qo'shing</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c._id} className="card p-5 flex items-start justify-between gap-3 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-white">{c.name}</p>
                  {c.description && <p className="text-xs text-slate-400 mt-0.5">{c.description}</p>}
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => handleEdit(c)} className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30">✏️</button>
                <button onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('products');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const tabs = [
    { id: 'products', label: '📦 Mahsulotlar' },
    { id: 'categories', label: '🗂️ Kategoriyalar' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
          Xush kelibsiz, <span className="font-medium text-indigo-600 dark:text-indigo-400">{user?.name?.toUpperCase()}</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'products'
        ? <ProductsTab categories={categories} />
        : <CategoriesTab categories={categories} setCategories={setCategories} />
      }
    </div>
  );
};

export default Dashboard;
