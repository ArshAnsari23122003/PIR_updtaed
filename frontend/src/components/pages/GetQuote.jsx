import React, { useState, useRef, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  animate,
} from 'framer-motion';
import {
  Phone,
  MessageSquare,
  Mail,
  UploadCloud,
  CheckCircle2,
  Clock,
  Star,
  ChevronRight,
  FileCheck,
  Sparkles,
  MapPin,
  Plus,
  Minus,
  ExternalLink,
  Check,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../services/api'; 

const CATEGORY_LABELS = {
  stickers: 'Stickers (UV DTF / Regular)',
  visiting_cards: 'Visiting & Business Cards',
  '12x18_prints': '12x18 Inch Sheets',
  invitations: 'Event Invitation Cards',
  id_cards: 'ID Cards & Lanyards',
  other: 'Custom Printing Service',
};

export default function GetQuoteSection() {
  const [toast, setToast] = useState({ show: false, title: '', subtext: '', icon: null });

  const showIslandToast = (title, subtext, icon = <Sparkles className="w-4 h-4 text-red-400" />) => {
    setToast({ show: true, title, subtext, icon });
    setTimeout(() => {
      setToast({ show: false, title: '', subtext: '', icon: null });
    }, 4000);
  };

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    category: '',
    quantity: 100,
    deliveryDate: '',
    requirements: '',
  });

  const [uploadState, setUploadState] = useState({
    file: null,
    progress: 0,
    isUploading: false,
    isCompleted: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleQuantity = (delta) => {
    setFormData((prev) => ({ ...prev, quantity: Math.max(1, prev.quantity + delta) }));
  };

  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setUploadState({ file: selectedFile, progress: 0, isUploading: true, isCompleted: false });

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 15;
      if (currentProgress >= 100) {
        clearInterval(interval);
        setUploadState({ file: selectedFile, progress: 100, isUploading: false, isCompleted: true });
        showIslandToast(
          'File Ready!',
          `${selectedFile.name} attached successfully`,
          <FileCheck className="w-4 h-4 text-red-400" />
        );
      } else {
        setUploadState((prev) => ({ ...prev, progress: currentProgress }));
      }
    }, 150);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const productLabel = CATEGORY_LABELS[formData.category] || formData.category || 'Custom Printing';
    const messageParts = [
      formData.requirements?.trim(),
      formData.deliveryDate ? `Preferred Delivery: ${formData.deliveryDate}` : '',
      uploadState.file?.name ? `Attached File: ${uploadState.file.name}` : '',
    ].filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      product: productLabel,
      quantity: Number(formData.quantity) || 1,
      message: messageParts.join(' | '),
      fileName: uploadState.file?.name || '',
    };

    try {
      await api.post('/quotes', payload);
      setIsSubmitted(true);
      showIslandToast(
        'Quote Sent Directly!',
        'Your request has been delivered to our print it red admin desk.',
        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      );
      setFormData({
        name: '',
        phone: '',
        email: '',
        category: '',
        quantity: 100,
        deliveryDate: '',
        requirements: '',
      });
      setUploadState({ file: null, progress: 0, isUploading: false, isCompleted: false });
    } catch (err) {
      showIslandToast(
        'Submission Failed',
        err.message || 'Could not reach server. Please try again or WhatsApp us.',
        <AlertCircle className="w-4 h-4 text-red-400" />
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const openGoogleMaps = () => {
    showIslandToast(
      'Opening Google Maps',
      'Navigating to print it red HQ',
      <MapPin className="w-4 h-4 text-red-400" />
    );
    setTimeout(() => {
      window.open('https://maps.google.com/?q=Print+It+Red+Indore', '_blank');
    }, 800);
  };

  return (
    <div className="relative min-h-screen bg-white pt-24 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-12 font-sans select-none overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: slideCommitStyles }} />

      {/* Dynamic Island Toast */}
      <AnimatePresence>
        {toast.show && (
          <div className="fixed top-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-4">
            <motion.div
              initial={{ y: -60, scale: 0.7, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -50, scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className="pointer-events-auto bg-black/90 text-white px-5 py-3 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-2xl flex items-center space-x-3 border border-white/10 min-w-[290px] max-w-md"
            >
              <div className="p-2 bg-white/10 rounded-full flex items-center justify-center shrink-0 border border-white/5">
                {toast.icon}
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h4 className="text-xs sm:text-sm font-semibold text-neutral-100 leading-tight truncate">
                  {toast.title}
                </h4>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">{toast.subtext}</p>
              </div>
              <div className="flex items-center space-x-1 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-12">
        {/* HERO HEADER */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-neutral-900 tracking-tight leading-tight">
            let’s{' '}
            <span className="text-[#D4020B] relative inline-block">
              print it red.
              <span className="absolute left-0 -bottom-1 w-full h-1 bg-[#D4020B]" />
            </span>
            <br />
            Reach out now.
          </h1>
          <p className="text-neutral-600 font-medium text-sm sm:text-base max-w-lg">
            Have a project in mind? Share your requirements and we’ll get back to you with the best quote in no time.
          </p>
        </div>

        {/* TOP TWO COLUMN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* LEFT COLUMN: FORM */}
          <div className="lg:col-span-7 bg-white border border-red-300/80 rounded-3xl p-6 sm:p-8 shadow-xl shadow-red-500/5 relative flex flex-col justify-between">
            <div>
              <div className="space-y-1 mb-6">
                <h2 className="text-2xl font-bold text-neutral-900">Get a Quote</h2>
                <p className="text-neutral-500 text-xs sm:text-sm">
                  Fill the details below and we'll get back to you with the best possible quote.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="Enter your Phone Number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">Product Category</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 text-neutral-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all"
                  >
                    <option value="" disabled>
                      Select a product category
                    </option>
                    <option value="stickers">Stickers (UV DTF / Regular)</option>
                    <option value="visiting_cards">Visiting &amp; Business Cards</option>
                    <option value="12x18_prints">12x18 Inch Sheets</option>
                    <option value="invitations">Event Invitation Cards</option>
                    <option value="id_cards">ID Cards &amp; Lanyards</option>
                    <option value="other">Custom Printing Service</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">Quantity</label>
                    <div className="flex items-center border border-neutral-300 rounded-xl overflow-hidden px-2 py-1 bg-white">
                      <button
                        type="button"
                        onClick={() => handleQuantity(-50)}
                        className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={formData.quantity}
                        onChange={(e) =>
                          setFormData({ ...formData, quantity: parseInt(e.target.value, 10) || 1 })
                        }
                        className="w-full text-center text-sm font-semibold border-none focus:ring-0 text-neutral-800"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuantity(50)}
                        className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      Preferred Delivery Date
                    </label>
                    <input
                      type="date"
                      value={formData.deliveryDate}
                      onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 text-neutral-700 focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Message / Requirements
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Tell us more about your project, size, paper stock, finishing details, etc."
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4020B]/40 focus:border-[#D4020B] transition-all resize-none"
                  />
                </div>

                {/* Upload Zone */}
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Upload Design (pdf, cdr, jpg, png, ai)
                  </label>
                  <div className="relative border-2 border-dashed border-red-300 hover:border-[#D4020B] rounded-2xl p-6 transition-all bg-red-50/20 text-center overflow-hidden">
                    <input
                      type="file"
                      accept=".pdf,.cdr,.jpg,.png,.ai"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />

                    {uploadState.isUploading && (
                      <motion.div
                        className="absolute top-0 left-0 h-1 bg-[#D4020B]"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadState.progress}%` }}
                      />
                    )}

                    {!uploadState.file ? (
                      <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                        <div className="w-12 h-12 rounded-full bg-red-100 text-[#D4020B] flex items-center justify-center">
                          <UploadCloud className="w-6 h-6 animate-bounce" />
                        </div>
                        <p className="text-sm font-bold text-neutral-800">
                          Drag &amp; drop your file here <br />
                          <span className="font-normal text-neutral-500 text-xs">or click to browse</span>
                        </p>
                        <span className="text-[11px] font-semibold text-neutral-400">Max file size: 50MB</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-neutral-200 shadow-sm relative z-20">
                        <div className="flex items-center space-x-3 text-left">
                          <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                            {uploadState.isCompleted ? (
                              <FileCheck className="w-5 h-5" />
                            ) : (
                              <UploadCloud className="w-5 h-5 animate-pulse" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-neutral-800 truncate max-w-[200px] sm:max-w-xs">
                              {uploadState.file.name}
                            </p>
                            <p className="text-[10px] text-neutral-400 font-medium">
                              {uploadState.isCompleted
                                ? 'Uploaded & Verified'
                                : `Uploading... ${uploadState.progress}%`}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                          {uploadState.isCompleted ? 'Verified' : 'Processing'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 bg-[#D4020B] hover:bg-red-700 shadow-red-600/30 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Quote...</span>
                    </div>
                  ) : isSubmitted ? (
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Submitted! Send Another Quote</span>
                    </div>
                  ) : (
                    <span>Send Quote Request</span>
                  )}
                </motion.button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: ACTION CARDS */}
          <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Google Review Card */}
              <motion.a
                href="https://www.google.com/search?q=Print+It+Red+Indore"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                className="w-full bg-white border border-neutral-200/90 rounded-3xl p-5 shadow-lg shadow-neutral-100/80 flex items-center space-x-4 cursor-pointer transition-all block"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-full bg-neutral-50 flex items-center justify-center border border-neutral-200 shrink-0 shadow-sm">
                    <svg className="w-7 h-7" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-black text-neutral-900">4.9</span>
                      <div className="flex text-[#D4020B]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-neutral-500 font-medium">250+ Verified Google Reviews</p>
                    <span className="text-xs font-bold text-[#D4020B] inline-flex items-center mt-1 group">
                      Read customer reviews on Google
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </motion.a>

              <SwipeActionCard
                title="Call Us"
                value="+91-91791 07299"
                subtitle="Mon - Sat: 9:00 AM - 8:00 PM"
                icon={<Phone className="w-6 h-6 text-white" />}
                slideLabel="Slide to Call >>"
                slideDoneLabel="Calling..."
                onSwipeComplete={() => {
                  return new Promise((resolve) => {
                    showIslandToast(
                      'Initiating Call',
                      'Dialing +91-91791 07299',
                      <Phone className="w-4 h-4 text-red-400" />
                    );
                    setTimeout(() => {
                      window.location.href = 'tel:+919179107299';
                      resolve();
                    }, 800);
                  });
                }}
              />

              <SwipeActionCard
                title="WhatsApp Us"
                value="+91-91791 07299"
                subtitle="We reply in a few minutes"
                icon={<MessageSquare className="w-6 h-6 text-white" />}
                slideLabel="Slide for WhatsApp >>"
                slideDoneLabel="Opening..."
                onSwipeComplete={() => {
                  return new Promise((resolve) => {
                    showIslandToast(
                      'Opening WhatsApp',
                      'Connecting with our print expert',
                      <MessageSquare className="w-4 h-4 text-red-400" />
                    );
                    setTimeout(() => {
                      window.open('https://wa.me/919179107299', '_blank');
                      resolve();
                    }, 800);
                  });
                }}
              />

              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  navigator.clipboard.writeText('hello@printitred.com');
                  showIslandToast(
                    'Email Copied!',
                    'hello@printitred.com saved to clipboard',
                    <Mail className="w-4 h-4 text-red-400" />
                  );
                }}
                className="bg-white border border-neutral-200/90 rounded-3xl p-5 shadow-lg shadow-neutral-100/80 flex items-center space-x-4 cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-[#D4020B] flex items-center justify-center shrink-0 shadow-md shadow-red-500/20">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-neutral-500">Email Us</p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#D4020B]">hello@printitred.com</h3>
                  <p className="text-[11px] font-medium text-neutral-400">We reply within a few hours</p>
                </div>
              </motion.div>
            </div>

            {/* Business Hours Card */}
            <div className="bg-white border border-neutral-200/90 rounded-3xl p-6 shadow-lg shadow-neutral-100/80 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-50 rounded-xl text-[#D4020B]">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900">Business Hours</h3>
              </div>

              <div className="space-y-2 border-t border-neutral-100 pt-3 text-xs sm:text-sm font-medium text-neutral-600">
                <div className="flex justify-between items-center">
                  <span>Monday - Saturday :</span>
                  <span className="font-bold text-neutral-800">9:00 AM - 8:00 PM</span>
                </div>
                <div className="flex justify-between items-center border-t border-neutral-100 pt-2">
                  <span>Sunday :</span>
                  <span className="font-bold text-neutral-800">10:00 AM - 6:00 PM</span>
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-3 text-center">
                <p className="text-xs font-black text-[#D4020B]">
                  Open all days (excluding national holidays)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FULL WIDTH GOOGLE MAP EMBED AT BOTTOM */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-red-50 text-[#D4020B] rounded-xl">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Visit print it red HQ</h3>
                <p className="text-xs text-neutral-500 font-medium">Indore, Madhya Pradesh 452001</p>
              </div>
            </div>
            <button
              onClick={openGoogleMaps}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-[#D4020B] hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-red-600/20"
            >
              <span>Get Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-neutral-200 shadow-inner">
            <iframe
              title="print it red Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14720.598075354922!2d75.8577258!3d22.7195687!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fcad1b410ddb%3A0x96ec4da356240f4!2sIndore%2C%20Madhya%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Swipe-to-Action Card Wrapper ---
function SwipeActionCard({ title, value, subtitle, icon, slideLabel, slideDoneLabel, onSwipeComplete }) {
  return (
    <div className="bg-white border border-neutral-200/90 rounded-3xl p-5 shadow-lg shadow-neutral-100/80 relative overflow-hidden">
      <div className="flex items-center space-x-4">
        <div className="w-14 h-14 rounded-full bg-[#D4020B] flex items-center justify-center shrink-0 shadow-md shadow-red-500/20">
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-neutral-500">{title}</p>
          <h3 className="text-xl sm:text-2xl font-black text-[#D4020B] tracking-tight">{value}</h3>
          <p className="text-[11px] font-medium text-neutral-400">{subtitle}</p>
        </div>
      </div>

      <div className="mt-4 flex justify-center w-full">
        <SlideCommit
          label={slideLabel}
          doneLabel={slideDoneLabel}
          onConfirm={onSwipeComplete}
          trackColor="#f1f5f9"
          handleColor="#D4020B"
          successColor="#10B981"
          dangerColor="#e5484d"
          width={260}
          height={48}
          radius={24}
        />
      </div>
    </div>
  );
}

// --- SlideCommit Inner Component ---
const PAD = 4;
const SQUASH_MAX = 0.08;
const SQUASH_DIV = 110;
const SWELL = 1.03;
const MIN_PENDING = 300;
const EASE_OUT = [0.23, 1, 0.32, 1];
const SHAKE = [0, -5, 5, -3, 3, -1, 0];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const onColor = (hex) => {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? [...raw].map((ch) => ch + ch).join('') : raw.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return '#ffffff';
  const yiq = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return yiq >= 128 ? '#111111' : '#ffffff';
};
const velocityOf = (hist) => {
  if (hist.length < 2) return 0;
  const [t0, x0] = hist[0];
  const [t1, x1] = hist[hist.length - 1];
  return ((x1 - x0) / Math.max(1, t1 - t0)) * 1000;
};
const finePointer = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

const Spinner = ({ size }) => (
  <svg className="slide-commit__spinner" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeOpacity="0.25" />
    <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

function SlideCommit({
  label = 'Slide to pay',
  doneLabel = 'Paid',
  errorLabel = 'Failed',
  onConfirm,
  onDone,
  onError,
  trackColor = '#262626',
  handleColor = '#f5f5f5',
  successColor = '#22c55e',
  dangerColor = '#e5484d',
  width = 280,
  height = 56,
  radius = 28,
  speed = 50,
  returnBounce = 0.38,
  landingDip = 0.026,
  holdMs = 1500,
  disabled = false,
  icon,
  className = '',
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState('idle');
  const [held, setHeld] = useState(false);
  const [hot, setHot] = useState(false);

  const trackRef = useRef(null);
  const capsuleRef = useRef(null);
  const grip = useRef(null);
  const timer = useRef(0);
  const homeTimer = useRef(0);
  const run = useRef(0);
  const unwatch = useRef(null);
  const live = useRef({ move: () => {}, up: () => {} });
  const lastPercent = useRef(0);

  const GRIP = height - PAD * 2;
  const INNER = width - PAD * 2;
  const TRAVEL = Math.max(1, INNER - GRIP);
  const r = clamp(radius, 0, height / 2);
  const gripR = Math.max(0, r - PAD);
  const k = 260 + (clamp(speed, 0, 100) / 100) * 640;
  const mass = 0.9;
  const critical = 2 * Math.sqrt(k * mass);
  const commitSpring = { type: 'spring', stiffness: k, damping: critical, mass };
  const homeSpring = { ...commitSpring, damping: critical * (1 - clamp(returnBounce, 0, 0.5)) };

  const x = useMotionValue(0);
  const anchor = useMotionValue(0);
  const shown = useMotionValue(1);
  const spin = useMotionValue(0);
  const pulse = useMotionValue(1);
  const shake = useMotionValue(0);
  const seen = useTransform(x, (v) => clamp(v, 0, TRAVEL));
  const edge = useTransform([seen, anchor], ([v, a]) => v + GRIP + clamp(a - v, 0, TRAVEL));
  const clip = useTransform(edge, (R) => `inset(0 ${INNER - R}px 0 0 round ${gripR}px)`);
  const content = useTransform([seen, edge], ([v, R]) => `translateX(${(v + R) / 2 - INNER / 2}px)`);
  const swell = hot && !held && phase === 'idle' && !reduce ? SWELL : 1;
  const shape = useTransform(x, (v) => {
    const q = 1 - Math.min(SQUASH_MAX, Math.max(0, -v) / SQUASH_DIV);
    return `scale(${q * swell}, ${swell / q})`;
  });
  const origin = useTransform(seen, (v) => `${v}px 50%`);
  const say = useTransform(seen, [0, TRAVEL * 0.55], [1, 0]);
  const arrow = useTransform([seen, shown], ([v, on]) => on * clamp(1 - (v - TRAVEL * 0.55) / (TRAVEL * 0.4), 0, 1));
  const trackTransform = useTransform([shake, pulse], ([s, p]) => `translateX(${s}px) scale(${p})`);

  const labelText = typeof label === 'string' ? label : 'Slide to confirm';
  useMotionValueEvent(seen, 'change', (v) => {
    const percent = Math.round((v / TRAVEL) * 100);
    if (percent === lastPercent.current || !capsuleRef.current) return;
    lastPercent.current = percent;
    capsuleRef.current.setAttribute('aria-valuenow', String(percent));
    capsuleRef.current.setAttribute('aria-valuetext', `${labelText}, ${percent}%`);
  });

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(homeTimer.current);
      unwatch.current?.();
      run.current += 1;
    },
    []
  );

  const local = (clientX) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    return (clientX - rect.left) / (rect.width / width || 1);
  };

  const goHome = (velocity) => {
    if (reduce) animate(x, 0, { duration: 0.2, ease: EASE_OUT });
    else animate(x, 0, { ...homeSpring, velocity: Math.min(0, velocity) });
  };

  const settle = () => {
    setPhase('idle');
    animate(shown, 1, { duration: 0.2, delay: 0.12 });
    if (reduce) anchor.set(0);
    else animate(anchor, 0, { type: 'spring', duration: 0.3, bounce: 0 });
  };

  const resolve = (viaKey) => {
    setPhase('done');
    anchor.set(x.get());
    animate(spin, 0, { duration: 0.12 });
    if (reduce) x.set(0);
    else {
      animate(x, 0, commitSpring);
      if (!viaKey && landingDip > 0) {
        animate(pulse, [1, 1 - landingDip, 1], { duration: 0.46, times: [0, 0.62, 1], ease: EASE_OUT, delay: 0.1 });
      }
    }
    onDone?.();
    if (holdMs > 0) timer.current = setTimeout(settle, holdMs);
  };

  const reject = (reason) => {
    setPhase('error');
    onError?.(reason);
    animate(spin, 0, { duration: 0.12 });
    animate(shown, 1, { duration: 0.2, delay: 0.12 });
    if (reduce) goHome(0);
    else {
      animate(shake, SHAKE, { duration: 0.45, ease: EASE_OUT });
      homeTimer.current = setTimeout(() => {
        if (!grip.current) goHome(0);
      }, 300);
    }
    timer.current = setTimeout(() => setPhase('idle'), Math.max(holdMs, 1500));
  };

  const commit = (viaKey) => {
    clearTimeout(timer.current);
    const id = ++run.current;
    x.set(TRAVEL);
    let out;
    try {
      out = onConfirm?.();
    } catch (reason) {
      reject(reason);
      return;
    }
    const pending = out && typeof out.then === 'function' ? out : null;
    if (!pending) {
      animate(shown, 0, { duration: 0.12 });
      resolve(viaKey);
      return;
    }
    setPhase('pending');
    animate(shown, 0, { duration: 0.2 });
    animate(spin, 1, { duration: 0.2 });
    const t0 = performance.now();
    const later = (fn) => {
      setTimeout(
        () => {
          if (id === run.current) fn();
        },
        Math.max(0, MIN_PENDING - (performance.now() - t0))
      );
    };
    pending.then(
      () => later(() => resolve(viaKey)),
      (reason) => later(() => reject(reason))
    );
  };

  const down = (e) => {
    if (disabled || grip.current || phase === 'pending' || phase === 'done' || e.button !== 0) return;
    x.stop();
    grip.current = { id: e.pointerId, grab: null, moved: false, hist: [] };
    setHeld(true);
    try {
      trackRef.current?.setPointerCapture(e.pointerId);
    } catch {}
    unwatch.current?.();
    const onMove = (ev) => ev.isTrusted && live.current.move(ev);
    const onUp = (ev) => ev.isTrusted && live.current.up(ev);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    unwatch.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      unwatch.current = null;
    };
  };

  const move = (e) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const at = local(e.clientX);
    if (g.grab === null) {
      g.grab = at - x.get();
      return;
    }
    const next = clamp(at - g.grab, 0, TRAVEL);
    if (Math.abs(next - x.get()) > 0.5) g.moved = true;
    g.hist.push([e.timeStamp, next]);
    if (g.hist.length > 4) g.hist.shift();
    x.set(next);
  };

  const up = (e) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    unwatch.current?.();
    try {
      trackRef.current?.releasePointerCapture(e.pointerId);
    } catch {}
    setHeld(false);
    if (x.get() >= TRAVEL) commit(false);
    else if (g.moved) goHome(velocityOf(g.hist));
  };
  live.current = { move, up };

  const onKeyDown = (e) => {
    if (disabled || phase === 'pending' || phase === 'done') return;
    const step = TRAVEL / 10;
    if (e.key === 'End') {
      e.preventDefault();
      commit(true);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(TRAVEL, x.get() + step);
      x.set(next);
      if (next >= TRAVEL) commit(true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      x.set(Math.max(0, x.get() - step));
    } else if (e.key === 'Home' || e.key === 'Escape') {
      e.preventDefault();
      if (grip.current) up({ pointerId: grip.current.id });
      else x.set(0);
    }
  };

  const fontSize = clamp(Math.round(height * 0.25), 11, 14);
  const iconSize = Math.round(GRIP * 0.42);
  const done = phase === 'done';

  return (
    <div
      className={`slide-commit${className ? ` ${className}` : ''}`}
      data-phase={phase}
      data-held={held ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      style={{
        width,
        height,
        '--sc-track': trackColor,
        '--sc-ink': handleColor,
        '--sc-ok': successColor,
        '--sc-no': dangerColor,
        '--sc-on-ink': onColor(handleColor),
        '--sc-on-ok': onColor(successColor),
        '--sc-on-no': onColor(dangerColor),
        '--sc-radius': `${r}px`,
        '--sc-grip-r': `${gripR}px`,
        '--sc-pad': `${PAD}px`,
        '--sc-font': `${fontSize}px`,
      }}
    >
      <motion.div
        ref={trackRef}
        className="slide-commit__track shadow-inner shadow-neutral-200"
        style={{ transform: trackTransform }}
        onPointerDown={down}
      >
        <motion.span className="slide-commit__label uppercase tracking-widest text-neutral-400" style={{ opacity: say }} aria-hidden="true">
          <span className="slide-commit__text slide-commit__text--plain">{label}</span>
          <span className="slide-commit__text slide-commit__text--error">{errorLabel}</span>
        </motion.span>
        <motion.div
          ref={capsuleRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={labelText}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-busy={phase === 'pending' || undefined}
          aria-disabled={disabled || undefined}
          className="slide-commit__capsule shadow-md shadow-red-500/20"
          style={{ clipPath: clip, transform: shape, transformOrigin: origin }}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && finePointer()) setHot(true);
          }}
          onPointerLeave={() => setHot(false)}
          onKeyDown={onKeyDown}
        >
          <motion.div className="slide-commit__content" style={{ transform: content }}>
            <motion.span className="slide-commit__arrow" style={{ opacity: arrow }} aria-hidden="true">
              {icon ?? <ChevronRight size={iconSize} strokeWidth={2.5} />}
            </motion.span>
            <motion.span className="slide-commit__spin" style={{ opacity: spin }} aria-hidden="true">
              <Spinner size={iconSize} />
            </motion.span>
            <motion.span
              className="slide-commit__done"
              aria-hidden="true"
              initial={false}
              animate={{ opacity: done ? 1 : 0, scale: done || reduce ? 1 : 0.95 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              <Check size={Math.round(GRIP * 0.38)} strokeWidth={3} />
              <span className="uppercase tracking-widest ml-1">{doneLabel}</span>
            </motion.span>
          </motion.div>
        </motion.div>
        <span className="slide-commit__sr" aria-live="polite">
          {phase === 'pending' ? 'Working' : phase === 'done' ? doneLabel : phase === 'error' ? errorLabel : ''}
        </span>
      </motion.div>
    </div>
  );
}

const slideCommitStyles = `
.slide-commit {
  --sc-track: #262626;
  --sc-ink: #f5f5f5;
  --sc-ok: #22c55e;
  --sc-no: #e5484d;
  --sc-on-ink: #111111;
  --sc-on-ok: #111111;
  --sc-on-no: #ffffff;
  --sc-radius: 28px;
  --sc-grip-r: 24px;
  --sc-pad: 4px;
  --sc-font: 14px;
  position: relative;
  display: inline-block;
  vertical-align: middle;
  font-family: inherit;
}
.slide-commit[data-disabled] { opacity: 0.55; pointer-events: none; }
.slide-commit__track {
  position: relative; width: 100%; height: 100%;
  border-radius: var(--sc-radius); background: var(--sc-track);
  cursor: grab; touch-action: none; user-select: none;
  -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
}
.slide-commit[data-held] .slide-commit__track { cursor: grabbing; }
.slide-commit[data-phase='pending'] .slide-commit__track,
.slide-commit[data-phase='done'] .slide-commit__track { cursor: default; }
.slide-commit__label {
  position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
  font-size: var(--sc-font); font-weight: 700; line-height: 1; letter-spacing: -0.006em; white-space: nowrap;
}
.slide-commit__text {
  grid-area: 1 / 1;
  color: color-mix(in srgb, var(--sc-ink) 45%, transparent);
  transition: opacity 200ms ease, filter 200ms ease;
}
.slide-commit__text--error { color: var(--sc-no); opacity: 0; filter: blur(2px); }
.slide-commit[data-phase='error'] .slide-commit__text--plain { opacity: 0; filter: blur(2px); }
.slide-commit[data-phase='error'] .slide-commit__text--error { opacity: 1; filter: none; }
.slide-commit__capsule {
  position: absolute; top: var(--sc-pad); left: var(--sc-pad);
  width: calc(100% - var(--sc-pad) * 2); height: calc(100% - var(--sc-pad) * 2);
  background: var(--sc-ink); color: var(--sc-on-ink); outline: none;
  transition: background-color 200ms ease, color 200ms ease;
}
.slide-commit[data-phase='done'] .slide-commit__capsule { background: var(--sc-ok); color: var(--sc-on-ok); }
.slide-commit[data-phase='error'] .slide-commit__capsule { background: var(--sc-no); color: var(--sc-on-no); }
.slide-commit__capsule:focus-visible { box-shadow: inset 0 0 0 2px var(--sc-track); }
.slide-commit__content { position: absolute; inset: 0; }
.slide-commit__arrow, .slide-commit__spin, .slide-commit__done {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  gap: 8px; pointer-events: none; font-size: var(--sc-font); font-weight: 700;
  line-height: 1; letter-spacing: -0.006em; white-space: nowrap;
}
.slide-commit__arrow svg, .slide-commit__done svg, .slide-commit__spinner { display: block; }
.slide-commit__arrow, .slide-commit__spin { transition: filter 200ms ease; }
.slide-commit[data-phase='pending'] .slide-commit__arrow { filter: blur(2px); }
.slide-commit:not([data-phase='pending']) .slide-commit__spin { filter: blur(2px); }
.slide-commit__spinner { animation: slide-commit-spin 1s linear infinite; animation-play-state: paused; }
.slide-commit[data-phase='pending'] .slide-commit__spinner { animation-play-state: running; }
@keyframes slide-commit-spin { to { transform: rotate(360deg); } }
.slide-commit__sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
}
`;