import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  CheckSquare,
  MessageSquare,
  Search,
  Plus,
  Trash2,
  Check,
  X,
  LogOut,
  Mail,
  Phone,
  User as UserIcon,
  Sparkles,
  Printer,
  Layers,
  Truck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  SlidersHorizontal,
  Kanban,
  List,
  ArrowUpRight,
  Clock,
  IndianRupee,
} from 'lucide-react';
import { adminApi, getAdminToken, setAdminToken, clearAdminToken } from './services/api';
import SalesChart from './components/SalesChart';

const PRODUCTION_STAGES = [
  { key: 'ARTWORK_REVIEW', label: 'Artwork', accent: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200', icon: Sparkles },
  { key: 'PRINTING', label: 'Printing', accent: 'bg-[#D4020B]', badge: 'bg-red-50 text-[#D4020B] border-red-200', icon: Printer },
  { key: 'CUTTING_FINISHING', label: 'Finishing', accent: 'bg-purple-600', badge: 'bg-purple-50 text-purple-700 border-purple-200', icon: Layers },
  { key: 'DISPATCHED', label: 'Dispatched', accent: 'bg-sky-600', badge: 'bg-sky-50 text-sky-700 border-sky-200', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', accent: 'bg-emerald-600', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
];

const getStageMeta = (key) =>
  PRODUCTION_STAGES.find((s) => s.key === key) || PRODUCTION_STAGES[0];

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Admin Auth State
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: 'Arsh',
    email: 'aa22mae0012@student.nitw.ac.in',
    password: '',
  });
  const [authError, setAuthError] = useState('');

  // Workspace State
  const [activeTab, setActiveTab] = useState('board'); // board | dashboard | products | quotes | team | approvals
  const [boardLayout, setBoardLayout] = useState('kanban'); // kanban | table
  const [stats, setStats] = useState({});
  const [dailySales, setDailySales] = useState([]);
  const [topSellers, setTopSellers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [editingProd, setEditingProd] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [approvals, setApprovals] = useState([]);

  // Detail Drawer State (Dashboard 14 Detail View)
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [toast, setToast] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Product Form
  const [newProd, setNewProd] = useState({
    productNumber: '',
    name: '',
    category: 'Business & Stationery',
    unitPriceRupees: '499',
    minQty: '50',
    desc: '',
    image: '',
    badge: 'New',
  });

  // Team Access Form
  const [accessForm, setAccessForm] = useState({
    name: '',
    email: '',
    role: 'team',
    designation: 'Press Operator',
    securityLevel: '1',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    adminApi
      .get('/auth/me')
      .then((res) => {
        if (res.user?.role === 'admin' || res.user?.role === 'team') {
          setUser(res.user);
        } else {
          clearAdminToken();
        }
      })
      .catch(() => clearAdminToken())
      .finally(() => setAuthLoading(false));
  }, []);

  const isAdmin = user?.role === 'admin' && (user?.securityLevel ?? 3) >= 3;
  const isStaff = user?.role === 'admin' || user?.role === 'team';

  const loadAll = async () => {
    setRefreshing(true);
    try {
      const [ov, ord, prod, qts] = await Promise.all([
        adminApi.get('/admin/overview'),
        adminApi.get('/admin/orders'),
        adminApi.get('/products'),
        adminApi.get('/admin/quotes').catch(() => ({ quotes: [] })),
      ]);
      setStats(ov.stats || {});
      setDailySales(ov.dailySales || []);
      setTopSellers(ov.topSellers || []);
      setOrders(ord.orders || []);
      setProducts(prod.products || []);
      setQuotes(qts.quotes || []);

      if (isAdmin) {
        const [us, ap] = await Promise.all([
          adminApi.get('/admin/users'),
          adminApi.get('/admin/approvals'),
        ]);
        setUsersList(us.users || []);
        setApprovals(ap.requests || []);
      }
    } catch (err) {
      notify(err.message || 'Failed to load admin data');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isStaff) loadAll();
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'login') {
        const res = await adminApi.post('/auth/login', {
          email: authForm.email,
          password: authForm.password,
        });
        if (res.user?.role !== 'admin' && res.user?.role !== 'team') {
          setAuthError('Access denied: only Admin or Team accounts can sign into this portal.');
          return;
        }
        setAdminToken(res.token);
        setUser(res.user);
        notify(`Signed in as ${res.user.name}`);
      } else {
        const res = await adminApi.post('/auth/register', {
          name: authForm.name,
          email: authForm.email,
          phone: '9179107299',
          password: authForm.password,
        });
        if (res.user?.role !== 'admin' && res.user?.role !== 'team') {
          setAuthError('Only aa22mae0012@student.nitw.ac.in or admin-approved emails have Admin access.');
          return;
        }
        setAdminToken(res.token);
        setUser(res.user);
        notify(`Signed in as ${res.user.name}`);
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleTrackerChange = async (orderId, productionStatus) => {
    try {
      const res = await adminApi.patch(`/admin/orders/${orderId}/tracker`, { productionStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.order);
      notify(res.message);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleQuoteStatusChange = async (quoteId, status) => {
    try {
      await adminApi.patch(`/admin/quotes/${quoteId}`, { status });
      setQuotes((prev) => prev.map((x) => (x._id === quoteId ? { ...x, status } : x)));
      if (selectedQuote?._id === quoteId) setSelectedQuote((prev) => ({ ...prev, status }));
      notify(`Quote marked ${status}`);
    } catch (err) {
      notify(err.message);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.post('/products', newProd);
      notify(res.message);
      setNewProd({
        productNumber: '',
        name: '',
        category: 'Business & Stationery',
        unitPriceRupees: '499',
        minQty: '50',
        desc: '',
        image: '',
        badge: 'New',
      });
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleToggleStock = async (prod) => {
    try {
      const res = await adminApi.put(`/products/${prod._id}`, {
        inStock: prod.inStock === false ? true : false,
      });
      notify(res.message || 'Stock status updated');
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleSaveEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProd?._id) return;
    try {
      const res = await adminApi.put(`/products/${editingProd._id}`, {
        name: editingProd.name,
        category: editingProd.category,
        unitPriceRupees: Number(editingProd.unitPriceRupees) || 1,
        minQty: Number(editingProd.minQty) || 1,
        desc: editingProd.desc || '',
        image: editingProd.image || '',
      });
      notify(res.message || 'Product updated');
      setEditingProd(null);
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const res = await adminApi.delete(`/products/${id}`);
      notify(res.message);
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleUpdateAccess = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.patch('/admin/users/access', {
        name: accessForm.name,
        email: accessForm.email,
        role: accessForm.role,
        designation: accessForm.designation,
        securityLevel: Number(accessForm.securityLevel),
      });
      notify(res.message);
      setAccessForm({
        name: '',
        email: '',
        role: 'team',
        designation: 'Press Operator',
        securityLevel: '1',
      });
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDecideApproval = async (id, decision) => {
    try {
      const res = await adminApi.post(`/admin/approvals/${id}/decide`, { decision });
      notify(res.message);
      await loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'ALL' || o.productionStatus === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchQ =
        !q ||
        o.orderNumber?.toLowerCase().includes(q) ||
        o.userId?.name?.toLowerCase().includes(q) ||
        o.userId?.email?.toLowerCase().includes(q) ||
        (o.items || []).some((it) => it.title?.toLowerCase().includes(q));
      return matchStatus && matchQ;
    });
  }, [orders, searchTerm, statusFilter]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0d0e11] text-white flex items-center justify-center text-xs font-bold uppercase tracking-widest">
        loading print it red service board...
      </div>
    );
  }

  // STANDALONE ADMIN LOGIN
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0d0e11] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-neutral-950 border border-white/15 rounded-[2rem] p-8 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#D4020B] flex items-center justify-center font-black text-xl">
              P
            </div>
            <div>
              <p className="text-[11px] font-black tracking-[0.2em] lowercase text-[#D4020B]">print it red</p>
              <h1 className="text-xl font-black text-white">Service &amp; Production Console</h1>
            </div>
          </div>

          <div className="flex bg-black p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg cursor-pointer ${
                authMode === 'login' ? 'bg-[#D4020B] text-white' : 'text-neutral-400'
              }`}
            >
              Staff Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg cursor-pointer ${
                authMode === 'register' ? 'bg-[#D4020B] text-white' : 'text-neutral-400'
              }`}
            >
              First-Time Setup
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-[#D4020B]/20 border border-[#D4020B] text-xs text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D4020B] shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authMode === 'register' && (
              <input
                type="text"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                placeholder="Admin Name"
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white"
              />
            )}
            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              placeholder="aa22mae0012@student.nitw.ac.in"
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white"
            />
            <input
              type="password"
              required
              minLength={6}
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              placeholder="Password (min 6 chars)"
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all cursor-pointer"
            >
              {authMode === 'login' ? 'Open Service Board' : 'Activate Admin Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const paidPct = stats.totalOrders ? Math.round((stats.paidOrders / stats.totalOrders) * 100) : 0;
  const newQuotesCount = quotes.filter((q) => (q.status || 'NEW') === 'NEW').length;

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-neutral-900 flex flex-col">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0d0e11] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-white/15 text-xs font-bold flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#D4020B] animate-pulse" />
          <span>{toast}</span>
        </div>
      )}

      {/* TOP COMMAND HEADER (Dashboard 14 Style) */}
      <header className="sticky top-0 z-30 bg-[#0d0e11] text-white border-b border-white/10 px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand + Workspace Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D4020B] flex items-center justify-center font-black text-lg shadow-lg shadow-[#D4020B]/30">
              P
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-[0.18em] lowercase text-white">print it red</span>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-neutral-300">
                  {user.designation || user.role} • L{user.securityLevel ?? 1}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">Production Service Board &amp; Operations</p>
            </div>
          </div>

          {/* Center Navigation Pills */}
          <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full">
            {[
              { id: 'board', label: 'Service Board', icon: ShoppingCart, count: orders.length },
              { id: 'dashboard', label: 'Analytics', icon: LayoutDashboard },
              { id: 'quotes', label: 'Quotes', icon: MessageSquare, count: newQuotesCount || quotes.length },
              { id: 'products', label: 'Catalog', icon: Package },
              ...(isAdmin
                ? [
                    { id: 'team', label: 'Team', icon: Users },
                    { id: 'approvals', label: 'Approvals', icon: CheckSquare, count: stats.pendingApprovals || 0 },
                  ]
                : []),
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D4020B] text-white shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                        active ? 'bg-black/30 text-white' : 'bg-white/10 text-neutral-300'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{refreshing ? 'Syncing' : 'Sync'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearAdminToken();
                setUser(null);
                notify('Logged out of Admin Portal');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-[#D4020B] text-xs font-bold text-neutral-300 hover:text-white transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* KPI STRIP */}
      <div className="bg-white border-b border-neutral-200 px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Total Revenue</p>
              <p className="text-base font-black text-black">
                ₹{((stats.totalRevenueInPaise || 0) / 100).toLocaleString('en-IN')}
              </p>
            </div>
            <IndianRupee className="w-4 h-4 text-[#D4020B]" />
          </div>
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Active Jobs</p>
              <p className="text-base font-black text-black">{orders.length}</p>
            </div>
            <Printer className="w-4 h-4 text-neutral-500" />
          </div>
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Paid Rate</p>
              <p className="text-base font-black text-emerald-700">{paidPct}%</p>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">New Quotes</p>
              <p className="text-base font-black text-[#D4020B]">{newQuotesCount}</p>
            </div>
            <MessageSquare className="w-4 h-4 text-[#D4020B]" />
          </div>
          <div className="col-span-2 sm:col-span-1 flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Delivered</p>
              <p className="text-base font-black text-black">{stats.deliveredOrders || 0}</p>
            </div>
            <Truck className="w-4 h-4 text-neutral-500" />
          </div>
        </div>
      </div>

      {/* MAIN WORKSPACE + DETAIL INSPECTOR SPLIT (Dashboard 14 Architecture) */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-6 relative">
        <div className="flex-1 min-w-0 space-y-5">
          {/* TAB 1: SERVICE BOARD (KANBAN + LIST WITH DETAIL VIEW) */}
          {activeTab === 'board' && (
            <>
              {/* Filter & View Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filter by order #, client, item..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-100 border border-transparent focus:border-[#D4020B] focus:bg-white text-xs outline-none transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setStatusFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        statusFilter === 'ALL'
                          ? 'bg-black text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      All ({orders.length})
                    </button>
                    {PRODUCTION_STAGES.map((st) => {
                      const count = orders.filter((o) => o.productionStatus === st.key).length;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setStatusFilter(st.key)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                            statusFilter === st.key
                              ? 'bg-[#D4020B] text-white'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          {st.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Kanban vs Table Switcher */}
                <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl border border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setBoardLayout('kanban')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      boardLayout === 'kanban' ? 'bg-white text-black shadow-sm' : 'text-neutral-500'
                    }`}
                  >
                    <Kanban className="w-3.5 h-3.5" /> Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardLayout('table')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      boardLayout === 'table' ? 'bg-white text-black shadow-sm' : 'text-neutral-500'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" /> Table
                  </button>
                </div>
              </div>

              {/* KANBAN SERVICE BOARD VIEW */}
              {boardLayout === 'kanban' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
                  {PRODUCTION_STAGES.filter(
                    (st) => statusFilter === 'ALL' || statusFilter === st.key
                  ).map((stage) => {
                    const StageIcon = stage.icon;
                    const columnOrders = filteredOrders.filter(
                      (o) => (o.productionStatus || 'ARTWORK_REVIEW') === stage.key
                    );
                    return (
                      <div
                        key={stage.key}
                        className="bg-neutral-100/90 rounded-2xl border border-neutral-200/90 p-3 flex flex-col gap-3 min-h-[520px]"
                      >
                        {/* Column Header */}
                        <div className="flex items-center justify-between px-1 pt-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${stage.accent}`} />
                            <StageIcon className="w-3.5 h-3.5 text-neutral-600" />
                            <h3 className="text-xs font-black uppercase tracking-wider text-neutral-800">
                              {stage.label}
                            </h3>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-[11px] font-mono font-bold text-neutral-700">
                            {columnOrders.length}
                          </span>
                        </div>

                        {/* Service Cards */}
                        <div className="space-y-2.5">
                          {columnOrders.length === 0 ? (
                            <div className="py-10 text-center rounded-xl border border-dashed border-neutral-300 text-[11px] text-neutral-400">
                              No tickets in {stage.label}
                            </div>
                          ) : (
                            columnOrders.map((order) => {
                              const isSelected = selectedOrder?._id === order._id;
                              const firstItem = order.items?.[0];
                              const extraCount = Math.max(0, (order.items?.length || 0) - 1);
                              return (
                                <div
                                  key={order._id}
                                  onClick={() => {
                                    setSelectedQuote(null);
                                    setSelectedOrder(order);
                                  }}
                                  className={`group rounded-xl p-3.5 bg-white border transition-all cursor-pointer space-y-2.5 ${
                                    isSelected
                                      ? 'border-[#D4020B] ring-2 ring-[#D4020B]/20 shadow-lg'
                                      : 'border-neutral-200 hover:border-neutral-400 shadow-sm'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-black text-[#D4020B]">
                                      #{order.orderNumber}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        order.paymentStatus === 'PAID'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-amber-50 text-amber-700'
                                      }`}
                                    >
                                      {order.paymentStatus || order.paymentMethod}
                                    </span>
                                  </div>

                                  <div>
                                    <p className="text-xs font-bold text-black truncate">
                                      {order.userId?.name || 'Walk-in / Client'}
                                    </p>
                                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                                      {firstItem
                                        ? `${firstItem.title} × ${firstItem.quantity}${
                                            extraCount > 0 ? ` +${extraCount} more` : ''
                                          }`
                                        : 'Custom Print Job'}
                                    </p>
                                  </div>

                                  <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                                    <span className="text-xs font-black text-black">
                                      ₹{((order.totalAmountInPaise || 0) / 100).toLocaleString('en-IN')}
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-neutral-400 group-hover:text-[#D4020B] transition-colors">
                                      Inspect <ChevronRight className="w-3 h-3" />
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* TABLE VIEW */
                <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">Order ID</th>
                        <th className="py-3.5 px-4">Customer</th>
                        <th className="py-3.5 px-4">Payment</th>
                        <th className="py-3.5 px-4">Production Stage</th>
                        <th className="py-3.5 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredOrders.map((o) => (
                        <tr
                          key={o._id}
                          onClick={() => {
                            setSelectedQuote(null);
                            setSelectedOrder(o);
                          }}
                          className={`cursor-pointer transition-colors ${
                            selectedOrder?._id === o._id ? 'bg-red-50/70' : 'hover:bg-neutral-50'
                          }`}
                        >
                          <td className="py-3.5 px-4 font-mono font-bold text-[#D4020B]">#{o.orderNumber}</td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-black">{o.userId?.name || 'Customer'}</p>
                            <p className="text-[10px] text-neutral-500">{o.userId?.email}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-[10px] font-bold">
                              {o.paymentMethod} • {o.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={o.productionStatus}
                              onChange={(e) => handleTrackerChange(o._id, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg bg-black text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              {PRODUCTION_STAGES.map((st) => (
                                <option key={st.key} value={st.key}>
                                  {st.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right font-black">
                            ₹{((o.totalAmountInPaise || 0) / 100).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* TAB 2: SALES & OPERATIONS ANALYTICS */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6">
                <SalesChart
                  dailySales={dailySales}
                  currentPeriodRevenueInPaise={stats.currentPeriodRevenueInPaise || 0}
                  previousPeriodRevenueInPaise={stats.previousPeriodRevenueInPaise || 0}
                  revenueDiffInPaise={stats.revenueDiffInPaise || 0}
                  revenueDeltaPercent={stats.revenueDeltaPercent || 0}
                />
              </div>
              <div className="lg:col-span-4 space-y-4">
                <div className="p-5 rounded-2xl bg-white border border-neutral-200 space-y-3 shadow-sm">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span>COLLECTION RATIO</span>
                    <span className="text-[#D4020B]">{paidPct}% Paid</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-neutral-200 overflow-hidden flex">
                    <div className="bg-emerald-600 h-full" style={{ width: `${paidPct}%` }} />
                    <div className="bg-[#D4020B] h-full" style={{ width: `${Math.max(0, 100 - paidPct)}%` }} />
                  </div>
                  <div className="space-y-1.5 text-xs pt-1">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Paid Orders</span>
                      <span className="font-bold">{stats.paidOrders || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Pending / COD</span>
                      <span className="font-bold">{stats.pendingOrders || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Active Products</span>
                      <span className="font-bold">{stats.productsCount || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-neutral-200 space-y-3 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Top Sellers</p>
                  {topSellers.length === 0 ? (
                    <p className="text-xs text-neutral-400">No sales data yet.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {topSellers.map((ts) => (
                        <div key={ts.name} className="flex justify-between items-center">
                          <span className="truncate font-semibold max-w-[200px]">{ts.name}</span>
                          <span className="px-2 py-0.5 rounded-md bg-red-50 font-black text-[#D4020B]">
                            {ts.qty} pcs
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUOTES SERVICE LIST (With Detail View) */}
          {activeTab === 'quotes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-black">Custom Print Quote Requests</h2>
                  <p className="text-xs text-neutral-500">Click any quote ticket to open full specifications in the detail drawer.</p>
                </div>
              </div>
              {quotes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center text-sm text-neutral-400">
                  No quote inquiries yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {quotes.map((q) => (
                    <div
                      key={q._id}
                      onClick={() => {
                        setSelectedOrder(null);
                        setSelectedQuote(q);
                      }}
                      className={`p-4 rounded-2xl border bg-white cursor-pointer transition-all flex items-start justify-between gap-4 ${
                        selectedQuote?._id === q._id
                          ? 'border-[#D4020B] ring-2 ring-[#D4020B]/20 shadow-md'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-black">{q.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#D4020B] text-[10px] font-bold">
                            {q.product} {q.quantity ? `• Qty ${q.quantity}` : ''}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 truncate">{q.email} • {q.phone}</p>
                        {q.message && (
                          <p className="text-xs text-neutral-700 line-clamp-2 pt-1">{q.message}</p>
                        )}
                      </div>
                      <select
                        value={q.status || 'NEW'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleQuoteStatusChange(q._id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-black text-white text-[10px] font-bold uppercase cursor-pointer shrink-0"
                      >
                        {['NEW', 'REVIEWED', 'QUOTED', 'CLOSED'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PRODUCTS CATALOG */}
          {activeTab === 'products' && (
            <div className="space-y-6 bg-white p-6 rounded-2xl border border-neutral-200">
              <div>
                <h2 className="text-xl font-black">Products Catalog</h2>
                <p className="text-xs text-neutral-500">
                  {isAdmin
                    ? 'Add products, toggle Out of Stock, or delete directly.'
                    : 'Team changes are sent to Admin for approval.'}
                </p>
              </div>

              <form onSubmit={handleCreateProduct} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Product No. (e.g. PIR-108)"
                  value={newProd.productNumber}
                  onChange={(e) => setNewProd({ ...newProd, productNumber: e.target.value.toUpperCase() })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                >
                  <option>Business &amp; Stationery</option>
                  <option>Marketing &amp; Signage</option>
                  <option>Signage &amp; Branding</option>
                  <option>Rigid &amp; Packaging</option>
                  <option>Cards &amp; Invitations</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Unit Price (₹)"
                  value={newProd.unitPriceRupees}
                  onChange={(e) => setNewProd({ ...newProd, unitPriceRupees: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Min Qty (e.g. 50)"
                  value={newProd.minQty}
                  onChange={(e) => setNewProd({ ...newProd, minQty: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={newProd.desc}
                  onChange={(e) => setNewProd({ ...newProd, desc: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <input
                  type="text"
                  placeholder="Image URL (or upload below)"
                  value={newProd.image}
                  onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <label className="px-3 py-2.5 rounded-xl bg-white border border-dashed border-neutral-300 text-neutral-600 cursor-pointer flex items-center justify-between">
                  <span className="truncate">{newProd.image ? 'Image Ready ✓' : 'Upload Product Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => setNewProd((prev) => ({ ...prev, image: reader.result }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4020B] text-white font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {isAdmin ? 'Add Product' : 'Request Approval'}
                </button>
              </form>

              <div className="space-y-2.5">
                {products.map((prod) => (
                  <div key={prod._id} className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {prod.image ? (
                          <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-xl object-cover border border-neutral-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-[10px] text-neutral-400 font-bold shrink-0">
                            NO IMG
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-[#D4020B]">{prod.productNumber}</span>
                            <span className="text-xs font-black text-black">{prod.name}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                prod.inStock === false ? 'bg-red-100 text-[#D4020B]' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {prod.inStock === false ? 'Out of Stock' : 'In Stock'}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            {prod.category} • ₹{prod.unitPriceRupees}/pc • Min {prod.minQty || 1} • {prod.desc}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProd(editingProd?._id === prod._id ? null : { ...prod })}
                          className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {editingProd?._id === prod._id ? 'Cancel' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStock(prod)}
                          className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-black hover:text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {prod.inStock === false ? 'Mark In Stock' : 'Mark Out of Stock'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="p-2 rounded-xl bg-neutral-100 hover:bg-[#D4020B] hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {editingProd?._id === prod._id && (
                      <form onSubmit={handleSaveEditProduct} className="pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <input
                          type="text"
                          required
                          value={editingProd.name}
                          onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300"
                        />
                        <select
                          value={editingProd.category}
                          onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300"
                        >
                          <option>Business &amp; Stationery</option>
                          <option>Marketing &amp; Signage</option>
                          <option>Signage &amp; Branding</option>
                          <option>Rigid &amp; Packaging</option>
                          <option>Cards &amp; Invitations</option>
                        </select>
                        <input
                          type="number"
                          required
                          value={editingProd.unitPriceRupees}
                          onChange={(e) => setEditingProd({ ...editingProd, unitPriceRupees: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300"
                        />
                        <input
                          type="number"
                          min="1"
                          required
                          value={editingProd.minQty || 1}
                          onChange={(e) => setEditingProd({ ...editingProd, minQty: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300"
                        />
                        <input
                          type="text"
                          value={editingProd.desc || ''}
                          onChange={(e) => setEditingProd({ ...editingProd, desc: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300"
                        />
                        <label className="px-3 py-2 rounded-xl bg-neutral-50 border border-dashed border-neutral-300 text-neutral-600 cursor-pointer flex items-center justify-between">
                          <span className="truncate">{editingProd.image ? 'Change Image ✓' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => setEditingProd((prev) => ({ ...prev, image: reader.result }));
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <button
                          type="submit"
                          className="sm:col-span-3 px-4 py-2 rounded-xl bg-[#D4020B] text-white font-bold uppercase tracking-wider hover:bg-black cursor-pointer"
                        >
                          {isAdmin ? 'Save Changes' : 'Submit Edit for Approval'}
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: TEAM & SECURITY */}
          {activeTab === 'team' && isAdmin && (
            <div className="space-y-6 bg-white p-6 rounded-2xl border border-neutral-200">
              <div>
                <h2 className="text-xl font-black">Users, Admins &amp; Team Security</h2>
                <p className="text-xs text-neutral-500">Manage staff roles, press designations, and clearance levels.</p>
              </div>
              <form onSubmit={handleUpdateAccess} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={accessForm.name}
                  onChange={(e) => setAccessForm({ ...accessForm, name: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={accessForm.email}
                  onChange={(e) => setAccessForm({ ...accessForm, email: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <select
                  value={accessForm.role}
                  onChange={(e) => setAccessForm({ ...accessForm, role: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                >
                  <option value="team">Team Member</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
                <input
                  type="text"
                  placeholder="Designation"
                  value={accessForm.designation}
                  onChange={(e) => setAccessForm({ ...accessForm, designation: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
                <select
                  value={accessForm.securityLevel}
                  onChange={(e) => setAccessForm({ ...accessForm, securityLevel: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-white border border-neutral-300"
                >
                  <option value="1">Level 1 (Tracker Only)</option>
                  <option value="2">Level 2 (Tracker + Orders)</option>
                  <option value="3">Level 3 (Full Admin)</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 lg:col-span-5 py-3 rounded-xl bg-[#D4020B] text-white font-bold uppercase tracking-widest hover:bg-black cursor-pointer"
                >
                  Grant / Update Role &amp; Security Level
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-neutral-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Designation</th>
                      <th className="py-3 px-4">Security</th>
                      <th className="py-3 px-4 text-right">Wallet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {usersList.map((u) => (
                      <tr key={u._id}>
                        <td className="py-3 px-4">
                          <p className="font-bold">{u.name}</p>
                          <p className="text-[10px] text-neutral-500">{u.email}</p>
                        </td>
                        <td className="py-3 px-4 uppercase font-bold text-[#D4020B]">{u.role}</td>
                        <td className="py-3 px-4">{u.designation || 'Customer'}</td>
                        <td className="py-3 px-4 font-mono">Level {u.securityLevel ?? 0}</td>
                        <td className="py-3 px-4 text-right font-bold">
                          ₹{((u.walletBalanceInPaise || 0) / 100).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: APPROVALS */}
          {activeTab === 'approvals' && isAdmin && (
            <div className="space-y-4 bg-white p-6 rounded-2xl border border-neutral-200">
              <h2 className="text-xl font-black">Team Product Change Approvals</h2>
              {approvals.length === 0 ? (
                <p className="text-sm text-neutral-400 py-8">No approval requests yet.</p>
              ) : (
                approvals.map((req) => (
                  <div key={req._id} className="p-4 rounded-2xl border border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-black">
                        [{req.action}] {req.payload?.name || req.targetProductId}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        By {req.requestedByName} ({req.designation}) • {req.requestedByEmail} • Status: {req.status}
                      </p>
                    </div>
                    {req.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleDecideApproval(req._id, 'APPROVED')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecideApproval(req._id, 'REJECTED')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D4020B] text-white text-xs font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* PERSISTENT / SLIDE-OVER DETAIL VIEW INSPECTOR (Dashboard 14 Core Feature) */}
        {(selectedOrder || selectedQuote) && (
          <aside className="fixed inset-y-0 right-0 z-40 w-full max-w-md lg:static lg:w-[400px] lg:shrink-0 bg-white border-l lg:border border-neutral-200 lg:rounded-2xl shadow-2xl lg:shadow-lg flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="bg-[#0d0e11] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#D4020B]">
                  {selectedOrder ? 'Production Ticket Detail' : 'Quote Inquiry Detail'}
                </p>
                <h3 className="text-sm font-mono font-black mt-0.5">
                  {selectedOrder ? `#${selectedOrder.orderNumber}` : selectedQuote?.product || 'Custom Quote'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                  setSelectedQuote(null);
                }}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#D4020B] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Detail Content */}
            {selectedOrder && (
              <div className="p-5 flex-1 overflow-y-auto space-y-5 text-xs">
                {/* Current Stage Pill + Total */}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-neutral-400">Current Stage</p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                        getStageMeta(selectedOrder.productionStatus).badge
                      }`}
                    >
                      {getStageMeta(selectedOrder.productionStatus).label}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase text-neutral-400">Order Total</p>
                    <p className="text-lg font-black text-black">
                      ₹{((selectedOrder.totalAmountInPaise || 0) / 100).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* 5-Stage Production Stepper */}
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Move Production Stage
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {PRODUCTION_STAGES.map((st, idx) => {
                      const Icon = st.icon;
                      const activeIdx = PRODUCTION_STAGES.findIndex(
                        (x) => x.key === selectedOrder.productionStatus
                      );
                      const done = idx <= activeIdx;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => handleTrackerChange(selectedOrder._id, st.key)}
                          className={`p-2 rounded-xl border text-center flex flex-col items-center gap-1 text-[9px] font-bold uppercase transition-all cursor-pointer ${
                            done
                              ? 'bg-[#D4020B] text-white border-[#D4020B]'
                              : 'bg-neutral-50 text-neutral-500 border-neutral-200 hover:border-black'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span className="truncate w-full">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="p-3.5 rounded-xl border border-neutral-200 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Customer Details
                  </p>
                  <p className="flex items-center gap-2 font-bold text-black">
                    <UserIcon className="w-3.5 h-3.5 text-[#D4020B]" />
                    {selectedOrder.userId?.name || 'Customer'}
                  </p>
                  <p className="flex items-center gap-2 text-neutral-600">
                    <Mail className="w-3.5 h-3.5 text-[#D4020B]" />
                    {selectedOrder.userId?.email || 'No email'}
                  </p>
                  <p className="flex items-center gap-2 text-neutral-600">
                    <Phone className="w-3.5 h-3.5 text-[#D4020B]" />
                    {selectedOrder.userId?.phone || 'No phone'}
                  </p>
                </div>

                {/* Print Line Items */}
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Job Specifications ({selectedOrder.items?.length || 0} items)
                  </p>
                  <div className="space-y-2">
                    {(selectedOrder.items || []).map((it, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center p-3 rounded-xl bg-neutral-50 border border-neutral-200"
                      >
                        <div>
                          <p className="font-bold text-black">{it.title}</p>
                          <p className="text-[10px] text-neutral-500">
                            {it.productNumber ? `#${it.productNumber} • ` : ''}Qty: {it.quantity}
                          </p>
                        </div>
                        <span className="font-black text-black">
                          ₹{((it.subtotalInPaise || 0) / 100).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quote Detail Content */}
            {selectedQuote && (
              <div className="p-5 flex-1 overflow-y-auto space-y-5 text-xs">
                <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-neutral-400">Requested Item</p>
                    <p className="text-sm font-black text-black mt-0.5">{selectedQuote.product}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase text-neutral-400">Quantity</p>
                    <p className="text-sm font-black text-[#D4020B] mt-0.5">{selectedQuote.quantity || 'Custom'}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Quote Pipeline Status</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['NEW', 'REVIEWED', 'QUOTED', 'CLOSED'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleQuoteStatusChange(selectedQuote._id, st)}
                        className={`py-2 rounded-xl border text-[10px] font-bold uppercase cursor-pointer ${
                          (selectedQuote.status || 'NEW') === st
                            ? 'bg-[#D4020B] text-white border-[#D4020B]'
                            : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-black'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-neutral-200 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Client Contact</p>
                  <p className="font-bold text-black">{selectedQuote.name}</p>
                  <p className="text-neutral-600">{selectedQuote.email}</p>
                  <p className="text-neutral-600">{selectedQuote.phone}</p>
                </div>

                {selectedQuote.message && (
                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Notes / Specs</p>
                    <p className="text-neutral-800 leading-relaxed whitespace-pre-wrap">{selectedQuote.message}</p>
                  </div>
                )}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}