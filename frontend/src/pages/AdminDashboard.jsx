import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Box,
  IndianRupee,
  LayoutDashboard,
  Layers,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  Edit3,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  fetchCategories,
  fetchKits,
  fetchProducts,
  getDemoOrders,
  saveDemoOrders,
  saveDemoProducts,
} from '../services/catalogService';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'equipment',
  sport: 'Cricket',
  gender: 'unisex',
  brand: '',
  price: '',
  originalPrice: '',
  stock: 20,
  sizes: '',
  colors: '',
  image: '/images/cricket-bat.jpg',
};

const AdminDashboard = () => {
  const { backendStatus } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [kits, setKits] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  // Add/Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  // New Category Form
  const [newCat, setNewCat] = useState({
    name: '',
    type: 'sport',
    description: '',
    image: '/images/cricket-bat.jpg',
  });

  const isLiveDb = backendStatus.online && backendStatus.dbConnected;

  const loadAllAdminData = async () => {
    const [prodRes, catRes, kitRes] = await Promise.all([
      fetchProducts(),
      fetchCategories(),
      fetchKits(),
    ]);
    const prodList = prodRes.data || [];
    setProducts(prodList);
    setCategories(catRes.data || []);
    setKits(kitRes.data || []);

    if (isLiveDb) {
      try {
        const [statRes, ordRes, usrRes] = await Promise.all([
          api.get('/orders/stats/dashboard'),
          api.get('/orders'),
          api.get('/auth/users'),
        ]);
        setStats(statRes.data);
        setOrders(ordRes.data || []);
        setUsers(usrRes.data || []);
        return;
      } catch {
        // Fallback below
      }
    }

    const demoOrds = getDemoOrders();
    setOrders(demoOrds);
    const revenue = demoOrds
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    setStats({
      totalProducts: prodList.length,
      totalCustomers: 2,
      totalOrders: demoOrds.length,
      totalRevenue: revenue,
    });
    setUsers([
      {
        _id: 'demo-customer-1',
        name: 'Rahul Sharma',
        email: 'rahul@sportivo.in',
        phone: '9876501234',
        role: 'customer',
        orderCount: demoOrds.length,
        totalSpent: revenue,
      },
      {
        _id: 'demo-admin-1',
        name: 'Sportivo Admin',
        email: 'admin@sportivo.in',
        phone: '9876543210',
        role: 'admin',
        orderCount: 0,
        totalSpent: 0,
      },
    ]);
  };

  useEffect(() => {
    loadAllAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLiveDb]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      description: prod.description,
      category: prod.category,
      sport: prod.sport,
      gender: prod.gender || 'unisex',
      brand: prod.brand,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.price,
      stock: prod.stock,
      sizes: (prod.sizes || []).join(', '),
      colors: (prod.colors || []).join(', '),
      image: prod.images?.[0] || '/images/cricket-bat.jpg',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isLiveDb) {
      // Preview locally in Demo Mode via DataURL
      const reader = new FileReader();
      reader.onload = () => setForm((f) => ({ ...f, image: reader.result }));
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/products/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, image: data.imageUrl }));
    } catch {
      setFeedback('Image upload failed. You can also paste an image path/URL.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      sport: form.sport,
      gender: form.gender,
      brand: form.brand,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock),
      sizes: form.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: form.colors
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      images: [form.image || '/images/sports-shoes.jpg'],
    };
    const orig = payload.originalPrice;
    payload.discount = orig > payload.price ? Math.round(((orig - payload.price) / orig) * 100) : 0;

    if (isLiveDb) {
      try {
        if (editingId) {
          await api.put(`/products/${editingId}`, payload);
          setFeedback('Product updated in MongoDB.');
        } else {
          await api.post('/products', payload);
          setFeedback('New product added to MongoDB.');
        }
        setModalOpen(false);
        loadAllAdminData();
        return;
      } catch (err) {
        setFeedback(err.response?.data?.message || 'Error saving product.');
        return;
      }
    }

    // Demo Mode persistence
    let updated;
    if (editingId) {
      updated = products.map((p) => (p._id === editingId ? { ...p, ...payload } : p));
      setFeedback('Product updated (Demo Mode).');
    } else {
      updated = [{ _id: `prod-${Date.now()}`, rating: 4.5, numReviews: 0, ...payload }, ...products];
      setFeedback('Product created (Demo Mode).');
    }
    setProducts(updated);
    saveDemoProducts(updated);
    setModalOpen(false);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    if (isLiveDb) {
      await api.delete(`/products/${id}`);
      loadAllAdminData();
      setFeedback('Product deleted from MongoDB.');
      return;
    }
    const updated = products.filter((p) => p._id !== id);
    setProducts(updated);
    saveDemoProducts(updated);
    setFeedback('Product deleted (Demo Mode).');
  };

  const handleOrderStatusChange = async (orderId, orderStatus) => {
    if (isLiveDb) {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      loadAllAdminData();
      return;
    }
    const updated = orders.map((o) => (o._id === orderId ? { ...o, orderStatus } : o));
    setOrders(updated);
    saveDemoOrders(updated);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    if (isLiveDb) {
      await api.post('/categories', newCat);
      setNewCat({ name: '', type: 'sport', description: '', image: '/images/cricket-bat.jpg' });
      loadAllAdminData();
      return;
    }
    setCategories((prev) => [...prev, { _id: `cat-${Date.now()}`, ...newCat }]);
    setNewCat({ name: '', type: 'sport', description: '', image: '/images/cricket-bat.jpg' });
  };

  const lowStock = products.filter((p) => p.stock <= 10);

  return (
    <div className="min-h-screen bg-[#101010] flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-[#141414] border-b lg:border-b-0 lg:border-r border-white/10 p-5 shrink-0">
        <div className="mb-6">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C6F432]">
            SPORTIVO CONTROL
          </span>
          <h1 className="font-heading text-2xl font-extrabold uppercase text-white">
            ADMIN DASHBOARD
          </h1>
        </div>

        <nav className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Box },
            { id: 'orders', label: 'Orders', icon: ShoppingCart },
            { id: 'categories', label: 'Categories & Kits', icon: Layers },
            { id: 'users', label: 'Customers', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#C6F432] text-[#101010]'
                    : 'text-neutral-300 hover:bg-[#242424] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
        {feedback && (
          <div className="mb-6 bg-[#C6F432]/15 border border-[#C6F432]/50 text-[#C6F432] px-4 py-3 text-xs font-semibold flex justify-between items-center">
            <span>{feedback}</span>
            <button onClick={() => setFeedback('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {[
                { label: 'Total Products', val: stats.totalProducts || products.length, icon: Package },
                { label: 'Total Customers', val: stats.totalCustomers, icon: Users },
                { label: 'Total Orders', val: stats.totalOrders || orders.length, icon: ShoppingCart },
                {
                  label: 'Total Revenue',
                  val: `₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
                  icon: IndianRupee,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className="bg-[#181818] border border-white/10 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs uppercase font-bold tracking-wider text-[#888888]">
                        {card.label}
                      </span>
                      <Icon className="w-5 h-5 text-[#C6F432]" />
                    </div>
                    <p className="font-heading text-3xl font-extrabold text-white">{card.val}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <div className="bg-[#181818] border border-white/10 p-5">
                <h2 className="font-heading text-xl font-bold uppercase text-white mb-4">
                  Recent Orders
                </h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#888888]">No orders placed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((o) => (
                      <div
                        key={o._id}
                        className="flex items-center justify-between bg-[#101010] p-3 border border-white/10 text-xs"
                      >
                        <div>
                          <p className="font-bold text-white">{o.orderNumber || o._id}</p>
                          <p className="text-[#888888]">
                            {o.shippingAddress?.fullName || o.user?.name || 'Customer'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#C6F432]">
                            ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                          </p>
                          <p className="text-neutral-300">{o.orderStatus}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Low Stock Products */}
              <div className="bg-[#181818] border border-white/10 p-5">
                <h2 className="font-heading text-xl font-bold uppercase text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" /> Low-Stock Products (≤ 10)
                </h2>
                <div className="space-y-2.5">
                  {lowStock.slice(0, 6).map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between bg-[#101010] p-3 border border-white/10 text-xs"
                    >
                      <span className="text-white font-medium truncate pr-4">{p.name}</span>
                      <span className="shrink-0 font-bold text-amber-400">{p.stock} left</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="font-heading text-3xl font-extrabold uppercase text-white">
                Product Inventory ({products.length})
              </h2>
              <button
                onClick={openAddModal}
                className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-5 py-3 inline-flex items-center gap-2 hover:bg-white transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="overflow-x-auto bg-[#181818] border border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#121212] text-xs uppercase text-[#888888] border-b border-white/10">
                  <tr>
                    <th className="p-3.5">Product</th>
                    <th className="p-3.5">Category / Sport</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-white/5">
                      <td className="p-3.5 flex items-center gap-3">
                        <img
                          src={prod.images?.[0] || '/images/fallback-sport.svg'}
                          alt={prod.name}
                          className="w-10 h-10 object-cover bg-[#242424] shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-white line-clamp-1">{prod.name}</p>
                          <p className="text-xs text-[#888888]">{prod.brand}</p>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-neutral-300 capitalize">
                        {prod.category} • {prod.sport}
                      </td>
                      <td className="p-3.5 font-bold text-white">
                        ₹{Number(prod.price).toLocaleString('en-IN')}
                        {prod.discount > 0 && (
                          <span className="ml-1.5 text-[11px] text-[#C6F432]">
                            (-{prod.discount}%)
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-xs font-bold ${
                            prod.stock <= 10 ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {prod.stock}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-1.5 text-neutral-300 hover:text-[#C6F432]"
                          aria-label="Edit product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="p-1.5 text-neutral-400 hover:text-red-400"
                          aria-label="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-6">
              Order Management ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <div className="bg-[#181818] border border-white/10 p-10 text-center text-sm text-[#888888]">
                No orders yet. Place a test order in Checkout to manage it here.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord._id}
                    className="bg-[#181818] border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-heading text-xl font-bold text-white">
                        {ord.orderNumber} — ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-[#888888] mt-1">
                        Customer: <strong className="text-neutral-200">{ord.shippingAddress?.fullName || ord.user?.name}</strong> •{' '}
                        {ord.shippingAddress?.city}, {ord.shippingAddress?.state} ({ord.shippingAddress?.phone})
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">
                        Items: {(ord.products || []).map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                        className="bg-[#101010] border border-white/20 px-3 py-2 text-xs font-bold uppercase text-white focus:border-[#C6F432]"
                      >
                        {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CATEGORIES & KITS */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#181818] border border-white/10 p-6 h-fit">
              <h3 className="font-heading text-2xl font-bold uppercase text-white mb-4">
                Add Sport / Category
              </h3>
              <form onSubmit={handleAddCategory} className="space-y-3 text-sm">
                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Table Tennis)"
                  value={newCat.name}
                  onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2.5 text-white"
                />
                <select
                  value={newCat.type}
                  onChange={(e) => setNewCat((c) => ({ ...c, type: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2.5 text-white"
                >
                  <option value="sport">Sport Equipment Category</option>
                  <option value="sportswear">Sportswear Category</option>
                  <option value="main">Main Category</option>
                </select>
                <textarea
                  rows={2}
                  required
                  placeholder="Short description..."
                  value={newCat.description}
                  onChange={(e) => setNewCat((c) => ({ ...c, description: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 p-3 text-white"
                />
                <button
                  type="submit"
                  className="w-full bg-[#C6F432] text-[#101010] font-bold uppercase text-xs py-3"
                >
                  Add Category
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="font-heading text-2xl font-bold uppercase text-white mb-3">
                  Active Categories ({categories.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categories.map((cat) => (
                    <div key={cat._id} className="bg-[#181818] border border-white/10 p-3.5">
                      <span className="text-[10px] font-bold uppercase text-[#C6F432]">
                        {cat.type}
                      </span>
                      <p className="font-bold text-white">{cat.name}</p>
                      <p className="text-xs text-[#888888] line-clamp-1">{cat.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-heading text-2xl font-bold uppercase text-white mb-3">
                  Complete Sports Kits ({kits.length})
                </h3>
                <div className="space-y-2">
                  {kits.map((k) => (
                    <div
                      key={k._id}
                      className="bg-[#181818] border border-white/10 p-3 flex justify-between text-xs"
                    >
                      <span className="text-white font-semibold">
                        {k.name} ({k.sport} • {k.level})
                      </span>
                      <span className="text-[#C6F432] font-bold">
                        ₹{Number(k.kitPrice).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: USERS */}
        {activeTab === 'users' && (
          <div>
            <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-6">
              Registered Customers ({users.length})
            </h2>
            <div className="overflow-x-auto bg-[#181818] border border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#121212] text-xs uppercase text-[#888888] border-b border-white/10">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email &amp; Phone</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Orders</th>
                    <th className="p-3.5">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="p-3.5 font-semibold text-white">{u.name}</td>
                      <td className="p-3.5 text-xs text-neutral-300">
                        {u.email}
                        <span className="block text-[#888888]">{u.phone}</span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[11px] font-bold uppercase px-2 py-0.5 ${
                            u.role === 'admin'
                              ? 'bg-[#C6F432] text-[#101010]'
                              : 'bg-white/10 text-white'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5 text-white">{u.orderCount || 0}</td>
                      <td className="p-3.5 font-bold text-[#C6F432]">
                        ₹{Number(u.totalSpent || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-5">
              <h3 className="font-heading text-2xl font-extrabold uppercase text-white">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-[#888888] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase text-[#888888] mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                >
                  <option value="equipment">Sports Equipment</option>
                  <option value="sportswear">Sportswear</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Sport *</label>
                <select
                  value={form.sport}
                  onChange={(e) => setForm((f) => ({ ...f, sport: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                >
                  {['Cricket', 'Badminton', 'Basketball', 'Volleyball', 'Football', 'Tennis', 'Fitness'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Brand *</label>
                <input
                  type="text"
                  required
                  value={form.brand}
                  onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                >
                  <option value="unisex">Unisex</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Original MRP (₹)</label>
                <input
                  type="number"
                  value={form.originalPrice}
                  onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Stock *</label>
                <input
                  type="number"
                  required
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-[#888888] mb-1">Sizes (comma separated)</label>
                <input
                  type="text"
                  placeholder="S, M, L, XL"
                  value={form.sizes}
                  onChange={(e) => setForm((f) => ({ ...f, sizes: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase text-[#888888] mb-1">Product Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    className="flex-1 bg-[#101010] border border-white/15 px-3 py-2 text-white"
                  />
                  <label className="cursor-pointer bg-[#242424] hover:bg-[#303030] border border-white/15 px-4 py-2 text-xs font-bold uppercase text-white inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-[#C6F432]" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase text-[#888888] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full bg-[#101010] border border-white/15 p-3 text-white"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-white/20 text-xs font-bold uppercase text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#C6F432] text-[#101010] text-xs font-bold uppercase"
                >
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
