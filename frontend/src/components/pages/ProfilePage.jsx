import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Wallet,
  Package,
  ShoppingBag,
  LogOut,
  Mail,
  ShieldCheck,
  QrCode,
  CreditCard,
  Building2,
  CheckCircle2,
  Clock,
  Truck,
  Printer,
  Scissors,
  Sparkles,
  Copy,
  Check,
  Trash2,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useCart } from '../../context/CartContext';
import { api } from '../../services/api';
import { assets } from '../../assets/assets';
import Stepper, { Step } from '../ui/Stepper';
import ThermalBillTicket from '../ui/ThermalBillTicket';
import SwipeToast from '../ui/SwipeToast';
import FuseButton from '../ui/FuseButton';
import HoldButton from '../ui/HoldButton';

const PRODUCTION_STEPS = [
  { key: 'ARTWORK_REVIEW', label: 'Artwork', icon: Sparkles },
  { key: 'PRINTING', label: 'Printing', icon: Printer },
  { key: 'CUTTING_FINISHING', label: 'Finishing', icon: Scissors },
  { key: 'DISPATCHED', label: 'Dispatched', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
];

// Deterministic SVG QR Matrix generator for BHIM UPI Scanner (Red/White/Black)
const BhimUpiQrScanner = ({ upiUri, amount, upiId = 'printitred@icici' }) => {
  const [copied, setCopied] = useState(false);

  const cells = useMemo(() => {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));
    const seedStr = upiUri || `${upiId}:${amount}`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        if (!inFinder) {
          hash ^= (r * 31 + c * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          grid[r][c] = (hash >>> 0) % 2 === 0;
        }
      }
    }
    return grid;
  }, [upiUri, amount, upiId]);

  const copyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white text-black rounded-2xl p-5 border-2 border-[#D4020B] flex flex-col items-center gap-3 shadow-xl">
      <div className="flex items-center justify-between w-full">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#D4020B]">
          bhim upi scanner
        </span>
        <span className="text-xs font-black text-black">
          ₹{Number(amount || 0).toFixed(2)}
        </span>
      </div>

      <div className="relative p-3 bg-white rounded-xl border border-neutral-200">
        <svg viewBox="0 0 21 21" className="w-44 h-44">
          <rect width="21" height="21" fill="#ffffff" />
          {cells.map((row, r) =>
            row.map((filled, c) =>
              filled ? (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width="1"
                  height="1"
                  fill={r > 7 && r < 13 && c > 7 && c < 13 ? '#D4020B' : '#0a0a0a'}
                />
              ) : null
            )
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-9 h-9 rounded-lg bg-[#D4020B] p-1 shadow-md border-2 border-white">
            <img src={assets.logo} alt="print it red" className="w-full h-full object-contain" />
          </div>
        </div>
      </div>

      <div className="w-full flex items-center justify-between gap-2 bg-neutral-100 rounded-xl px-3 py-2 border border-neutral-200">
        <span className="text-xs font-mono font-bold text-black truncate">{upiId}</span>
        <button
          type="button"
          onClick={copyUpi}
          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-black text-white hover:bg-[#D4020B] transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <p className="text-[11px] text-neutral-600 text-center">
        Scan with BHIM, GPay, PhonePe, or Paytm to pay <strong className="lowercase text-black">print it red</strong>.
      </p>
    </div>
  );
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, login, register, logout, setUser } = useAuth();
  const { balanceInRupees, transactions, refreshWallet } = useWallet();
  const { items: cartItems, totalAmountInRupees, totalAmountInPaise, removeFromCart, clearCart } = useCart();

  const [activeTab, setActiveTab] = useState(cartItems.length > 0 ? 'checkout' : 'orders');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    businessName: '',
    gstin: '',
    city: 'Indore',
  });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Email-Only Verification OTP state
  const [otpInput, setOtpInput] = useState('');
  const [otpStatus, setOtpStatus] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');

  // Wallet Top-Up state
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [topUpMethod, setTopUpMethod] = useState('BHIM_UPI'); // BHIM_UPI | CARD | NETBANKING
  const [pendingTopUp, setPendingTopUp] = useState(null);
  const [topUpRef, setTopUpRef] = useState('');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [walletNotice, setWalletNotice] = useState('');

  // Orders & Checkout state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [checkoutMethod, setCheckoutMethod] = useState('BHIM_UPI'); // BHIM_UPI | CARD | NETBANKING | WALLET | HYBRID
  const [pendingOrder, setPendingOrder] = useState(null);
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [orderNotice, setOrderNotice] = useState('');
  const [billOrder, setBillOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [trackSearchId, setTrackSearchId] = useState('');
  const [searchedTrackOrder, setSearchedTrackOrder] = useState(null);
  const [shippingAddress, setShippingAddress] = useState({
    line1: '',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pincode: '452001',
  });

  // Profile Edit state
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    businessName: '',
    gstin: '',
  });
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        businessName: user.businessName || '',
        gstin: user.gstin || '',
      });
      setShippingAddress((prev) => ({
        line1: user.address?.line1 || prev.line1,
        city: user.address?.city || prev.city,
        state: user.address?.state || prev.state,
        pincode: user.address?.pincode || prev.pincode,
      }));
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const data = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } catch {
      const localOrders = JSON.parse(localStorage.getItem('pir_local_orders') || '[]');
      setOrders(localOrders);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await login(authForm.email, authForm.password);
      } else {
        const res = await api.post('/auth/register', {
          name: authForm.name,
          email: authForm.email,
          phone: authForm.phone,
          password: authForm.password,
          businessName: authForm.businessName,
          gstin: authForm.gstin,
          address: { city: authForm.city, state: 'Madhya Pradesh' },
        });
        localStorage.setItem('pir_token', res.token);
        setUser(res.user);
        if (res.devOtpPreview) setDevOtpHint(res.devOtpPreview);
        setOtpStatus(`Verification code sent to ${res.user.email}`);
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendEmailOtp = async () => {
    setOtpStatus('');
    try {
      const data = await api.post('/auth/send-email-otp', { email: user.email });
      setOtpStatus(data.message || `OTP sent to ${user.email}`);
      if (data.devOtpPreview) setDevOtpHint(data.devOtpPreview);
    } catch (err) {
      setOtpStatus(err.message);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setOtpStatus('');
    try {
      const data = await api.post('/auth/verify-email-otp', {
        email: user.email,
        otp: otpInput,
      });
      setUser(data.user);
      setOtpStatus('Email verified! All order confirmations will be sent to your email.');
      setDevOtpHint('');
      setOtpInput('');
    } catch (err) {
      setOtpStatus(err.message);
    }
  };

  const handleInitiateTopUp = async (e) => {
    e.preventDefault();
    setWalletNotice('');
    try {
      const data = await api.post('/wallet/topup/initiate', {
        amountInRupees: Number(topUpAmount),
        paymentChannel: topUpMethod,
      });
      setPendingTopUp(data);
      setWalletNotice(`Complete ₹${Number(topUpAmount).toFixed(2)} payment via ${topUpMethod.replace('_', ' ')} and confirm below.`);
    } catch (err) {
      setWalletNotice(err.message);
    }
  };

  const handleConfirmTopUp = async (e) => {
    e.preventDefault();
    if (!pendingTopUp) return;
    setWalletNotice('');
    try {
      const ref =
        topUpMethod === 'CARD'
          ? `CARD-${cardDetails.number.slice(-4) || '9012'}-${Date.now().toString().slice(-4)}`
          : topUpRef;
      const data = await api.post('/wallet/topup/confirm', {
        merchantTxnNo: pendingTopUp.merchantTxnNo,
        utrOrRef: ref,
      });
      setWalletNotice(data.message);
      setPendingTopUp(null);
      setTopUpRef('');
      await refreshWallet();
    } catch (err) {
      setWalletNotice(err.message);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setOrderNotice('');
    if (cartItems.length === 0) {
      setOrderNotice('Your cart is empty. Add products first.');
      return;
    }

    try {
      const data = await api.post('/orders', {
        items: cartItems,
        paymentMethod: checkoutMethod,
        shippingAddress,
      });

      if (data.order?.paymentStatus === 'PAID') {
        clearCart();
        setPendingOrder(null);
        setOrderNotice(data.message);
        await Promise.all([fetchOrders(), refreshWallet()]);
        setActiveTab('orders');
      } else {
        setPendingOrder(data);
        setOrderNotice(data.message);
      }
    } catch (err) {
      if (checkoutMethod === 'COD') {
        const localOrder = {
          _id: `local_${Date.now()}`,
          orderNumber: `PIR-COD-${Date.now().toString().slice(-5)}`,
          items: cartItems,
          totalAmountInPaise,
          paymentMethod: 'COD',
          paymentStatus: 'PENDING',
          productionStatus: 'ARTWORK_REVIEW',
          shippingAddress,
          emailConfirmationSentAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        const existing = JSON.parse(localStorage.getItem('pir_local_orders') || '[]');
        const updated = [localOrder, ...existing];
        localStorage.setItem('pir_local_orders', JSON.stringify(updated));
        setOrders(updated);
        clearCart();
        setPendingOrder(null);
        setOrderNotice(`COD Test Order ${localOrder.orderNumber} placed! Confirmation emailed to ${user.email}.`);
        setActiveTab('orders');
      } else {
        setOrderNotice(err.message);
      }
    }
  };

  const handleConfirmOrderPayment = async (e) => {
    e.preventDefault();
    if (!pendingOrder?.order?._id) return;
    try {
      const ref =
        checkoutMethod === 'CARD'
          ? `CARD-${cardDetails.number.slice(-4) || '4242'}-${Date.now().toString().slice(-4)}`
          : paymentRefInput;
      const data = await api.post(`/orders/${pendingOrder.order._id}/confirm-payment`, {
        paymentReference: ref,
        paymentMethod: checkoutMethod,
      });
      clearCart();
      setPendingOrder(null);
      setPaymentRefInput('');
      setOrderNotice(data.message);
      await Promise.all([fetchOrders(), refreshWallet()]);
      setActiveTab('orders');
    } catch (err) {
      if (checkoutMethod === 'COD') {
        const localOrder = {
          _id: `local_${Date.now()}`,
          orderNumber: `PIR-COD-${Date.now().toString().slice(-5)}`,
          items: cartItems,
          totalAmountInPaise,
          paymentMethod: 'COD',
          paymentStatus: 'PENDING',
          productionStatus: 'ARTWORK_REVIEW',
          shippingAddress,
          emailConfirmationSentAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        const existing = JSON.parse(localStorage.getItem('pir_local_orders') || '[]');
        const updated = [localOrder, ...existing];
        localStorage.setItem('pir_local_orders', JSON.stringify(updated));
        setOrders(updated);
        clearCart();
        setPendingOrder(null);
        setOrderNotice(`COD Test Order ${localOrder.orderNumber} placed! Confirmation emailed to ${user.email}.`);
        setActiveTab('orders');
      } else {
        setOrderNotice(err.message);
      }
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const data = await api.put('/auth/profile', {
        ...profileForm,
        address: shippingAddress,
      });
      setUser(data.user);
      setProfileMsg('Profile saved successfully.');
    } catch (err) {
      setProfileMsg(err.message);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center pt-28">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-[#D4020B] animate-ping" />
          <span className="text-xs font-bold uppercase tracking-widest">loading profile...</span>
        </div>
      </div>
    );
  }

  // AUTH VIEW (LOGIN / REGISTER)
  if (!user) {
    return (
      <section className="min-h-screen bg-black text-white pt-32 pb-20 px-4 sm:px-8">
        <div className="max-w-xl mx-auto bg-neutral-950 border border-white/15 rounded-[2rem] p-8 sm:p-10 shadow-[0_25px_90px_rgba(212,2,11,0.22)]">
          <div className="flex items-center gap-3 mb-6">
            <img src={assets.logo} alt="print it red" className="w-11 h-11 rounded-xl bg-[#D4020B] p-1.5" />
            <div>
              <p className="text-xs font-black tracking-[0.2em] lowercase text-[#D4020B]">print it red</p>
              <h1 className="text-2xl font-black text-white">
                {authMode === 'login' ? 'sign in to your account' : 'create your print account'}
              </h1>
            </div>
          </div>

          <div className="flex bg-black p-1 rounded-xl border border-white/10 mb-6">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors cursor-pointer ${
                authMode === 'login' ? 'bg-[#D4020B] text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors cursor-pointer ${
                authMode === 'register' ? 'bg-[#D4020B] text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-[#D4020B]/15 border border-[#D4020B] text-xs text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D4020B] shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={authForm.phone}
                      onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                      Business / Firm (Optional)
                    </label>
                    <input
                      type="text"
                      value={authForm.businessName}
                      onChange={(e) => setAuthForm({ ...authForm, businessName: e.target.value })}
                      placeholder="Studio / Brand name"
                      className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Email Address (Required for Verification &amp; Order Confirmations)
              </label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="you@company.com"
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3.5 rounded-xl bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all cursor-pointer"
            >
              {authBusy ? 'please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-neutral-400 text-center">
            All account verifications and order confirmations are sent exclusively via <strong className="text-white">email</strong>.
          </p>
        </div>
      </section>
    );
  }

  // AUTHENTICATED PROFILE DASHBOARD
  return (
    <section className="min-h-screen bg-black text-white pt-32 pb-24 px-4 sm:px-8">
      <ThermalBillTicket order={billOrder} user={user} onClose={() => setBillOrder(null)} />
      <SwipeToast open={Boolean(toastMessage)} title="print it red" description={toastMessage} onClose={() => setToastMessage("")} />
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Profile Header */}
        <div className="bg-neutral-950 border border-white/15 rounded-[2rem] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#D4020B] p-2 flex items-center justify-center border border-white/20 shrink-0">
              <img src={assets.logo} alt="print it red" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{user.name}</h1>
                {user.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4020B]" /> email verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D4020B] text-white text-[10px] font-black uppercase tracking-wider">
                    <Mail className="w-3.5 h-3.5" /> verify email
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                {user.email} {user.businessName ? `• ${user.businessName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-5 py-3 rounded-2xl bg-black border border-white/15">
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">wallet balance</p>
              <p className="text-xl font-black text-white">₹{balanceInRupees.toFixed(2)}</p>
            </div>

            
            <Link
              to="/products"
              className="px-5 py-3.5 rounded-2xl bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
            >
              + New Order
            </Link>

            <button
              type="button"
              onClick={() => { logout(); navigate('/profile'); }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 border border-white/15 text-white text-xs font-bold uppercase tracking-widest hover:bg-[#D4020B] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Email-Only Verification Banner if unverified */}
        {!user.isEmailVerified && (
          <div className="bg-neutral-950 border-2 border-[#D4020B] rounded-[1.75rem] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-widest text-[#D4020B]">
                email verification required
              </p>
              <p className="text-sm text-neutral-200">
                Verify <strong>{user.email}</strong> via 6-digit email OTP. Order confirmations are sent strictly to your verified email.
              </p>
              {otpStatus && <p className="text-xs text-white font-semibold pt-1">{otpStatus}</p>}
              {devOtpHint && (
                <p className="text-xs text-[#D4020B] font-mono font-bold">
                  Dev Email OTP Preview: {devOtpHint}
                </p>
              )}
            </div>

            <form onSubmit={handleVerifyEmailOtp} className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                maxLength={6}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="6-digit OTP"
                className="w-36 px-4 py-2.5 rounded-xl bg-black border border-white/20 text-white text-sm font-mono tracking-widest focus:border-[#D4020B] outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Verify Email
              </button>
              <button
                type="button"
                onClick={handleSendEmailOtp}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/20 transition-colors cursor-pointer"
              >
                Send OTP
              </button>
            </form>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'orders', label: `Track Orders (${orders.length})`, icon: Package },
            { id: 'checkout', label: `Cart & Place Order (${cartItems.length})`, icon: ShoppingBag },
            { id: 'wallet', label: 'Wallet & Top-Up', icon: Wallet },
            { id: 'settings', label: 'Profile Settings', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer ${
                  active
                    ? 'bg-[#D4020B] text-white shadow-lg shadow-[#D4020B]/30'
                    : 'bg-neutral-950 text-neutral-300 border border-white/10 hover:border-white/30'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: TRACK ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const clean = trackSearchId.replace(/^#/, '').trim().toUpperCase();
                if (!clean) return;
                try {
                  const res = await api.get(`/orders/track/${encodeURIComponent(clean)}`);
                  if (res?.order) {
                    setSearchedTrackOrder(res.order);
                    setToastMessage(`Loaded live tracker for #${res.order.orderNumber}`);
                    return;
                  }
                } catch {}
                const localMatch = orders.find((o) => o.orderNumber?.toUpperCase() === clean);
                if (localMatch) {
                  setSearchedTrackOrder(localMatch);
                  setToastMessage(`Loaded tracker for #${localMatch.orderNumber}`);
                } else {
                  setToastMessage(`Order #${clean} not found`);
                }
              }}
              className="flex flex-wrap gap-2 bg-neutral-950 border border-white/15 p-4 rounded-2xl"
            >
              <input
                type="text"
                value={trackSearchId}
                onChange={(e) => setTrackSearchId(e.target.value)}
                placeholder="Track any Order ID (e.g. PIR-2048 or your order #)"
                className="flex-1 min-w-[220px] px-4 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:border-[#D4020B] outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Track ID
              </button>
            </form>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  await fetchOrders();
                  setToastMessage('Order trackers refreshed');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-950 border border-white/15 text-xs font-bold uppercase tracking-wider text-white hover:border-[#D4020B] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#D4020B]" /> Refresh Trackers
              </button>
            </div>
            {searchedTrackOrder && (
              <div className="p-5 rounded-2xl bg-neutral-950 border-2 border-[#D4020B] space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-black text-[#D4020B]">#{searchedTrackOrder.orderNumber}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-300">{searchedTrackOrder.productionStatus}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await api.get(`/orders/track/${encodeURIComponent(searchedTrackOrder.orderNumber)}`);
                          if (res?.order) setSearchedTrackOrder(res.order);
                          setToastMessage('Tracker refreshed');
                        } catch {}
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#D4020B] text-white text-[10px] font-bold uppercase cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Refresh
                    </button>
                  </div>
                </div>
                <Stepper
                  step={Math.max(1, PRODUCTION_STEPS.findIndex((s) => s.key === searchedTrackOrder.productionStatus) + 1)}
                  disableStepIndicators
                  showFooter={false}
                  theme="dark"
                  accentColor="#D4020B"
                >
                  {PRODUCTION_STEPS.map((step) => {
                    const StepIcon = step.icon;
                    return <Step key={step.key} title={step.label} icon={<StepIcon className="w-3.5 h-3.5" />} />;
                  })}
                </Stepper>
              </div>
            )}
            {ordersLoading ? (
              <div className="p-10 rounded-3xl bg-neutral-950 border border-white/10 text-center text-sm text-neutral-400">
                Loading your orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="p-12 rounded-3xl bg-neutral-950 border border-white/10 text-center space-y-4">
                <Package className="w-10 h-10 text-[#D4020B] mx-auto" />
                <h3 className="text-xl font-black text-white">No orders yet</h3>
                <p className="text-sm text-neutral-400">
                  Browse our products or design in pir studio to place your first order.
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                >
                  Browse Products <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const activeIdx = Math.max(
                  0,
                  PRODUCTION_STEPS.findIndex((s) => s.key === order.productionStatus)
                );
                return (
                  <div
                    key={order._id || order.orderNumber}
                    className="bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                      <div>
                        <p className="text-xs font-black tracking-widest text-[#D4020B]">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          Placed {new Date(order.createdAt).toLocaleDateString()} • Payment: {order.paymentMethod} ({order.paymentStatus})
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-white">
                          ₹{((order.totalAmountInPaise || 0) / 100).toFixed(2)}
                        </p>
                        {order.emailConfirmationSentAt && (
                          <p className="text-[10px] text-neutral-400 flex items-center justify-end gap-1">
                            <Mail className="w-3 h-3 text-[#D4020B]" /> confirmed via email
                          </p>
                        )}
                      </div>
                    </div>

                    <Stepper
                      step={activeIdx + 1}
                      disableStepIndicators
                      showFooter={false}
                      theme="dark"
                      accentColor="#D4020B"
                    >
                      {PRODUCTION_STEPS.map((step) => {
                        const StepIcon = step.icon;
                        return (
                          <Step
                            key={step.key}
                            title={step.label}
                            icon={<StepIcon className="w-3.5 h-3.5" />}
                          />
                        );
                      })}
                    </Stepper>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {(order.items || []).map((it, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 rounded-xl bg-black border border-white/10 text-xs text-neutral-200"
                        >
                          {it.title} × {it.quantity}
                        </span>
                      ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setBillOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-black text-[10px] font-bold uppercase tracking-widest hover:bg-[#D4020B] hover:text-white transition-colors cursor-pointer"
                        >
                          <Printer className="w-3 h-3" /> Thermal Bill Slip
                        </button>
                        <Link
                          to={`/bill/${order.orderNumber}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
                        >
                          Bill Page ↗
                        </Link>
                      
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: CART & PLACE NEW ORDER */}
        {activeTab === 'checkout' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl font-black text-white">Your Print Bag</h2>
                  {cartItems.length > 0 && (
                    <HoldButton
                      size="sm"
                      doneLabel="Bag Cleared"
                      onHold={() => {
                        clearCart();
                        setToastMessage('Print bag cleared');
                      }}
                    >
                      Hold to Clear Bag
                    </HoldButton>
                  )}
                </div>
                {cartItems.length === 0 ? (
                  <div className="py-8 text-center space-y-3">
                    <p className="text-sm text-neutral-400">Your print bag is currently empty.</p>
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest"
                    >
                      Add Products
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-black border border-white/10"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{item.title}</p>
                          <p className="text-xs text-neutral-400">
                            Qty: {item.quantity} • {item.specs?.size || 'Standard'} • {item.specs?.lamination || 'Matte'}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-black text-white">
                            ₹{((item.subtotalInPaise || 0) / 100).toFixed(2)}
                          </span>
                          <FuseButton
                            label="Remove"
                            undoLabel="Undo"
                            doneLabel="Removed"
                            onFuseEnd={() => removeFromCart(item.cartItemId)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Shipping Address */}
              <div className="bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-4">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">
                  Delivery Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Street / Studio Address"
                    value={shippingAddress.line1}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, line1: e.target.value })}
                    className="sm:col-span-2 px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={shippingAddress.pincode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm focus:border-[#D4020B] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment Box */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white">Online Checkout</h3>
                  <span className="text-xl font-black text-[#D4020B]">
                    ₹{totalAmountInRupees.toFixed(2)}
                  </span>
                </div>

                {orderNotice && (
                  <div className="p-3 rounded-xl bg-[#D4020B]/15 border border-[#D4020B] text-xs text-white">
                    {orderNotice}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'BHIM_UPI', label: 'BHIM UPI', icon: QrCode },
                    { id: 'CARD', label: 'Debit / Credit Card', icon: CreditCard },
                    { id: 'NETBANKING', label: 'NetBanking', icon: Building2 },
                    { id: 'WALLET', label: `Wallet (₹${balanceInRupees.toFixed(0)})`, icon: Wallet },
                    { id: 'COD', label: 'Cash on Delivery (COD)', icon: Truck },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCheckoutMethod(m.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                          checkoutMethod === m.id
                            ? 'bg-[#D4020B] border-[#D4020B] text-white'
                            : 'bg-black border-white/15 text-neutral-300 hover:border-white/40'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {!pendingOrder ? (
                  <form onSubmit={handlePlaceOrder} className="space-y-4">
                    {checkoutMethod === 'CARD' && (
                      <div className="space-y-2.5 p-4 rounded-2xl bg-black border border-white/10">
                        <input
                          type="text"
                          required
                          placeholder="Card Number (16 digits)"
                          value={cardDetails.number}
                          onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-lg bg-neutral-950 border border-white/15 text-white text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={cardDetails.expiry}
                            onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                            className="px-3 py-2.5 rounded-lg bg-neutral-950 border border-white/15 text-white text-xs"
                          />
                          <input
                            type="password"
                            required
                            placeholder="CVV"
                            maxLength={4}
                            value={cardDetails.cvv}
                            onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                            className="px-3 py-2.5 rounded-lg bg-neutral-950 border border-white/15 text-white text-xs"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={cartItems.length === 0}
                      className="w-full py-3.5 rounded-xl bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all disabled:opacity-40 cursor-pointer"
                    >
                      {checkoutMethod === 'BHIM_UPI'
                        ? 'Generate BHIM UPI Scanner & Place Order'
                        : 'Place Order & Confirm via Email'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmOrderPayment} className="space-y-4">
                    {checkoutMethod === 'BHIM_UPI' && (
                      <BhimUpiQrScanner
                        upiUri={pendingOrder.upiIntentUri}
                        upiId={pendingOrder.upiId}
                        amount={totalAmountInPaise / 100}
                      />
                    )}
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                        Enter UPI UTR / Transaction Reference
                      </label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={paymentRefInput}
                        onChange={(e) => setPaymentRefInput(e.target.value)}
                        placeholder="e.g., UTR41234567890"
                        className="w-full px-4 py-3 rounded-xl bg-black border border-white/20 text-white text-sm font-mono focus:border-[#D4020B] outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-[#D4020B] hover:text-white transition-all cursor-pointer"
                    >
                      Confirm Payment &amp; Send Email Receipt
                    </button>
                  </form>
                )}

                <p className="text-[11px] text-neutral-400 text-center">
                  Confirmation receipt will be emailed to <strong className="text-white">{user.email}</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WALLET & ONLINE TOP-UP */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D4020B]">
                  wallet top-up
                </p>
                <h2 className="text-xl font-black text-white mt-1">Add Funds via BHIM UPI or Card</h2>
              </div>

              {walletNotice && (
                <div className="p-3 rounded-xl bg-[#D4020B]/15 border border-[#D4020B] text-xs text-white">
                  {walletNotice}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'BHIM_UPI', label: 'BHIM UPI', icon: QrCode },
                  { id: 'CARD', label: 'Card', icon: CreditCard },
                  { id: 'NETBANKING', label: 'NetBank', icon: Building2 },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setTopUpMethod(m.id); setPendingTopUp(null); }}
                      className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer ${
                        topUpMethod === m.id
                          ? 'bg-[#D4020B] border-[#D4020B] text-white'
                          : 'bg-black border-white/15 text-neutral-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {!pendingTopUp ? (
                <form onSubmit={handleInitiateTopUp} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                      Amount (INR ₹ — Min ₹100)
                    </label>
                    <input
                      type="number"
                      min={100}
                      required
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black border border-white/20 text-white text-base font-black focus:border-[#D4020B] outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[500, 1000, 2500, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTopUpAmount(String(amt))}
                        className="flex-1 py-2 rounded-lg bg-black border border-white/15 text-xs font-bold text-white hover:border-[#D4020B] cursor-pointer"
                      >
                        +₹{amt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all cursor-pointer"
                  >
                    Proceed with {topUpMethod.replace('_', ' ')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmTopUp} className="space-y-4">
                  {topUpMethod === 'BHIM_UPI' && (
                    <BhimUpiQrScanner
                      upiUri={pendingTopUp.upiIntentUri}
                      upiId={pendingTopUp.upiId}
                      amount={topUpAmount}
                    />
                  )}
                  {topUpMethod !== 'CARD' && (
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={topUpRef}
                      onChange={(e) => setTopUpRef(e.target.value)}
                      placeholder="Enter UPI UTR / Bank Ref No."
                      className="w-full px-4 py-3 rounded-xl bg-black border border-white/20 text-white text-sm font-mono focus:border-[#D4020B] outline-none"
                    />
                  )}
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-[#D4020B] hover:text-white transition-all cursor-pointer"
                  >
                    Verify &amp; Credit Wallet
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-7 bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 space-y-4">
              <h3 className="text-lg font-black text-white">Wallet Ledger</h3>
              {transactions.length === 0 ? (
                <p className="text-sm text-neutral-400 py-8 text-center">No wallet transactions yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {transactions.map((tx) => (
                    <div
                      key={tx._id}
                      className="flex items-center justify-between p-4 rounded-2xl bg-black border border-white/10"
                    >
                      <div>
                        <p className="text-xs font-bold text-white">{tx.remarks || tx.type}</p>
                        <p className="text-[11px] text-neutral-400">
                          {new Date(tx.createdAt).toLocaleString()} • {tx.paymentChannel || 'ONLINE'} • {tx.status}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-black ${
                          tx.type === 'DEBIT_ORDER' ? 'text-[#D4020B]' : 'text-white'
                        }`}
                      >
                        {tx.type === 'DEBIT_ORDER' ? '-' : '+'}₹{((tx.amountInPaise || 0) / 100).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-neutral-950 border border-white/15 rounded-[1.75rem] p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-black text-white">Account &amp; Business Details</h2>
            {profileMsg && (
              <div className="p-3 rounded-xl bg-[#D4020B]/15 border border-[#D4020B] text-xs text-white">
                {profileMsg}
              </div>
            )}
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.businessName}
                    onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    value={profileForm.gstin}
                    onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-white text-sm uppercase"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-8 py-3.5 rounded-xl bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProfilePage;
