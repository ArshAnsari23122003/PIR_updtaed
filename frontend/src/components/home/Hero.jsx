import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
  MessageCircle,
  Clock,
  ShieldCheck,
  Search,
  CheckCircle2,
  Truck,
  Printer,
  X,
  RefreshCw,
  Play,
  Pause,
  ArrowUpRight,
  Film,
} from 'lucide-react'
import Stepper, { Step } from '../ui/Stepper'
import { api } from '../../services/api'
import { assets } from '../../assets/assets'

const WHATSAPP_NUMBER = '919179107299'

const HERO_PRODUCTS = [
  {
    id: 1,
    key: 'rigid-box',
    title: 'Luxury Rigid Boxes',
    shortName: 'Rigid Box',
    category: 'Rigid & Packaging',
    tagline: 'Magnetic closure & bespoke velvet inserts crafted for premium brands.',
    specs: '1200–1500 GSM Greyboard • Matte Lamination • Foil Stamping',
    highlights: ['Magnetic Snap Lid', 'Custom EVA / Velvet Foam', 'Gold & Crimson Foil'],
    cta: 'Explore Rigid Boxes',
    ctaTo: '/products?category=' + encodeURIComponent('Rigid & Packaging'),
    videoSrc: assets.heroVideos.rigidBoxes,
    poster: assets.rigidBoxImg || assets.showcase01,
    whatsappText:
      'Hi print it red! I was watching the Luxury Rigid Box showcase on your website and would like a quote for custom rigid packaging.',
  },
  {
    id: 2,
    key: 'visiting-card',
    title: '350 GSM Signature Cards',
    shortName: 'Visiting Cards',
    category: 'Business & Stationery',
    tagline: 'Velvet touch, raised Spot-UV & metallic foil edges that command attention.',
    specs: '350–400 GSM Art Board • Velvet Lamination • Raised Spot UV',
    highlights: ['Soft-Touch Velvet', 'Raised 3D Spot-UV', 'Same-Day Express Print'],
    cta: 'Order Visiting Cards',
    ctaTo: '/products?category=' + encodeURIComponent('Business & Stationery'),
    videoSrc: assets.heroVideos.visitingCards,
    poster: assets.portfolio01 || assets.showcase02,
    whatsappText:
      'Hi print it red! I loved the 350 GSM Spot-UV Visiting Cards showcase on your homepage. Please share pricing & finish options.',
  },
  {
    id: 3,
    key: 'brochure',
    title: 'Tri-Fold Brand Brochures',
    shortName: 'Brochures',
    category: 'Marketing & Signage',
    tagline: 'Precision creasing, rich offset inks & tactile corporate collateral.',
    specs: '170–300 GSM Imported Paper • Precision Crease • Bulk Offset',
    highlights: ['Crisp Scoring & Fold', 'Silk Matte / Gloss', 'Pan-India Dispatch'],
    cta: 'Order Brochures',
    ctaTo: '/products?category=' + encodeURIComponent('Marketing & Signage'),
    videoSrc: assets.heroVideos.brochures,
    poster: assets.catMarketing || assets.showcase03,
    whatsappText:
      'Hi print it red! I want to inquire about custom Tri-Fold Brand Brochures after viewing your homepage showcase.',
  },
  {
    id: 4,
    key: 'invitation',
    title: 'Royal Invitation Suites',
    shortName: 'Invitations',
    category: 'Cards & Invitations',
    tagline: 'Laser-cut jackets, embossed monograms & luxury textured boards.',
    specs: 'Metallic Textured Stock • Custom Die-Cut • Foil Stamping',
    highlights: ['Laser-Cut Filigree', 'Wax Seal & Foil Crest', 'Bespoke Boxed Suites'],
    cta: 'Customize Invites',
    ctaTo: '/products?category=' + encodeURIComponent('Cards & Invitations'),
    videoSrc: assets.heroVideos.invitations,
    poster: assets.portfolio05 || assets.showcase05,
    whatsappText:
      'Hi print it red! I saw your Royal Invitation Suite showcase and would like to discuss custom wedding/event invites.',
  },
  {
    id: 5,
    key: 'stickers',
    title: 'UV DTF & Die-Cut Stickers',
    shortName: 'UV Stickers',
    category: 'Signage & Branding',
    tagline: '3D raised waterproof transfer stickers & custom shape-cut labels.',
    specs: '3D Raised UV Gloss • Waterproof Adhesive • Any Custom Shape',
    highlights: ['100% Waterproof', 'Scratch-Resistant UV', 'Custom Kiss-Cut Sheets'],
    cta: 'Order Stickers',
    ctaTo: '/products?category=' + encodeURIComponent('Signage & Branding'),
    videoSrc: assets.heroVideos.stickers,
    poster: assets.showcase03,
    whatsappText:
      'Hi print it red! I checked out the UV DTF & Die-Cut Stickers showcase on your site and need a quote for my brand.',
  },
]

const PRODUCTION_STAGES = [
  { key: 'ARTWORK_REVIEW', label: 'Artwork', icon: Sparkles },
  { key: 'PRINTING', label: 'Printing', icon: Printer },
  { key: 'CUTTING_FINISHING', label: 'Finishing', icon: Layers },
  { key: 'DISPATCHED', label: 'Dispatched', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
]

const SAMPLE_ORDERS = {
  'PIR-2048': {
    orderNumber: 'PIR-2048',
    client: 'Studio Vibe Indore',
    item: '500x Luxury Magnetic Rigid Boxes',
    productionStatus: 'CUTTING_FINISHING',
    eta: 'Dispatching Tomorrow by 6:00 PM',
  },
  'PIR-1092': {
    orderNumber: 'PIR-1092',
    client: 'Apex Events',
    item: '1000x 350 GSM Spot-UV Visiting Cards',
    productionStatus: 'DISPATCHED',
    eta: 'Dispatched via BlueDart • AWB #8849201',
  },
}

const SLIDE_DURATION_MS = 8000

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [failedVideos, setFailedVideos] = useState({})
  const videoRef = useRef(null)

  // Order Tracking Drawer State
  const [trackOpen, setTrackOpen] = useState(false)
  const [orderInput, setOrderInput] = useState('')
  const [trackedOrder, setTrackedOrder] = useState(null)
  const [trackError, setTrackError] = useState('')

  const activeProduct = HERO_PRODUCTS[currentSlide]
  const videoUnavailable = Boolean(failedVideos[activeProduct.key])

  useEffect(() => {
    if (isPaused || trackOpen) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_PRODUCTS.length)
    }, SLIDE_DURATION_MS)
    return () => clearInterval(timer)
  }, [isPaused, trackOpen])

  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    if (isPaused) {
      vid.pause()
    } else {
      vid.play().catch(() => {})
    }
  }, [isPaused, currentSlide])

  const changeSlide = (nextIdx) => {
    setCurrentSlide(nextIdx)
  }

  const lookupOrderById = async (rawId) => {
    const cleanId = String(rawId || '').replace(/^#/, '').trim().toUpperCase()
    if (!cleanId) return
    setTrackError('')
    try {
      const data = await api.get(`/orders/track/${encodeURIComponent(cleanId)}`)
      if (data?.order) {
        const o = data.order
        setTrackedOrder({
          orderNumber: o.orderNumber,
          item: (o.items || []).map((i) => `${i.quantity}x ${i.title}`).join(', ') || 'Custom Print Job',
          client: `Payment: ${o.paymentMethod} (${o.paymentStatus})`,
          productionStatus: o.productionStatus,
          eta: o.productionStatus.replace(/_/g, ' '),
        })
        return
      }
    } catch {}

    const localOrders = JSON.parse(localStorage.getItem('pir_local_orders') || '[]')
    const localMatch = localOrders.find((o) => o.orderNumber?.toUpperCase() === cleanId)
    if (localMatch) {
      setTrackedOrder({
        orderNumber: localMatch.orderNumber,
        item: (localMatch.items || []).map((i) => `${i.quantity}x ${i.title}`).join(', '),
        client: `Payment: ${localMatch.paymentMethod} (${localMatch.paymentStatus})`,
        productionStatus: localMatch.productionStatus,
        eta: localMatch.productionStatus.replace(/_/g, ' '),
      })
      return
    }

    if (SAMPLE_ORDERS[cleanId]) {
      setTrackedOrder(SAMPLE_ORDERS[cleanId])
    } else {
      setTrackedOrder(null)
      setTrackError('Order ID not found. Enter your order ID (e.g. PIR-2048)')
    }
  }

  const handleTrackSubmit = (e) => {
    e.preventDefault()
    lookupOrderById(orderInput)
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    activeProduct.whatsappText
  )}`

  return (
    <section
      className="relative w-full min-h-[92vh] lg:min-h-screen bg-[#070708] overflow-hidden flex items-center pt-24 md:pt-28 pb-12"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* FULL-BLEED 5-VIDEO BACKGROUND LAYER */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProduct.key}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full"
          >
            {!videoUnavailable ? (
              <video
                ref={videoRef}
                key={activeProduct.videoSrc}
                src={activeProduct.videoSrc}
                poster={activeProduct.poster}
                autoPlay
                muted
                loop
                playsInline
                onError={() =>
                  setFailedVideos((prev) => ({ ...prev, [activeProduct.key]: true }))
                }
                className="w-full h-full object-cover opacity-55"
              />
            ) : (
              <motion.img
                src={activeProduct.poster}
                alt={activeProduct.title}
                initial={{ scale: 1.02 }}
                animate={{ scale: 1.09 }}
                transition={{ duration: 9, ease: 'linear', repeat: Infinity, repeatType: 'reverse' }}
                className="w-full h-full object-cover opacity-45"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Dark & Crimson Overlays for Crisp Typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070708] via-[#070708]/80 to-[#070708]/45 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070708] via-transparent to-[#070708]/60 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_48%,rgba(212,2,11,0.22),transparent_58%)] pointer-events-none" />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 text-left text-white flex flex-col items-start justify-center gap-4">
          {/* Top Row: Studio Badge + Track Order Trigger */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-mono uppercase tracking-widest text-neutral-200">
              <Film className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Print Showcase 0{activeProduct.id} / 0{HERO_PRODUCTS.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setTrackOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4020B]/20 hover:bg-[#D4020B]/35 border border-[#D4020B]/50 text-xs font-mono uppercase tracking-wider text-white transition-all cursor-pointer backdrop-blur-md"
            >
              <Truck className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Track Live Order</span>
            </button>
          </div>

          {/* EXPANDABLE LIVE ORDER TRACKER PANEL */}
          <AnimatePresence>
            {trackOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full overflow-hidden"
              >
                <div className="p-4 rounded-2xl bg-neutral-950/90 border border-white/15 backdrop-blur-xl shadow-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-widest text-neutral-300">
                      Real-Time Print Production Tracker
                    </span>
                    <button
                      type="button"
                      onClick={() => setTrackOpen(false)}
                      className="text-neutral-400 hover:text-white cursor-pointer"
                      aria-label="Close Order Tracker"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleTrackSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={orderInput}
                      onChange={(e) => setOrderInput(e.target.value)}
                      placeholder="Enter Order ID (e.g. PIR-2048)"
                      className="flex-1 px-3.5 py-2 rounded-lg bg-black/70 border border-white/15 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#D4020B]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#D4020B] hover:bg-[#b00108] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Track</span>
                    </button>
                  </form>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span>Demo IDs:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderInput('PIR-2048')
                        lookupOrderById('PIR-2048')
                      }}
                      className="underline hover:text-white cursor-pointer"
                    >
                      PIR-2048
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderInput('PIR-1092')
                        lookupOrderById('PIR-1092')
                      }}
                      className="underline hover:text-white cursor-pointer"
                    >
                      PIR-1092
                    </button>
                  </div>

                  {trackError && <p className="text-xs text-red-400">{trackError}</p>}

                  {trackedOrder && (
                    <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
                      <div className="flex justify-between items-start text-xs gap-2">
                        <div>
                          <p className="font-bold text-white">{trackedOrder.item}</p>
                          <p className="text-neutral-400">{trackedOrder.client}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-400 font-mono text-[10px]">
                            {trackedOrder.eta}
                          </span>
                          <button
                            type="button"
                            onClick={() => lookupOrderById(trackedOrder.orderNumber)}
                            title="Refresh Tracker"
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-[#D4020B] text-white transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <Stepper
                        step={Math.max(
                          1,
                          PRODUCTION_STAGES.findIndex((s) => s.key === trackedOrder.productionStatus) + 1
                        )}
                        disableStepIndicators
                        showFooter={false}
                        theme="dark"
                        accentColor="#D4020B"
                        frame={false}
                      >
                        {PRODUCTION_STAGES.map((st) => {
                          const Icon = st.icon
                          return <Step key={st.key} title={st.label} icon={<Icon className="w-3 h-3" />} />
                        })}
                      </Stepper>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PERMANENT SEO HEADLINE */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-sans leading-[1.06]">
            Your Design.<span className="text-[#D4020B]"> Our Junoon.</span>
          </h1>

          <h2 className="text-lg sm:text-2xl font-semibold tracking-wide text-neutral-200">
            Printed in red-hot time.
          </h2>

          {/* DYNAMIC PRODUCT DETAILS */}
          <div className="w-full min-h-[104px] flex flex-col justify-center pt-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col gap-1.5 border-l-2 border-[#D4020B] pl-4"
              >
                <span className="text-xs font-mono uppercase tracking-widest text-[#D4020B]">
                  {activeProduct.category} — {activeProduct.title}
                </span>
                <p className="text-sm sm:text-base text-neutral-200 font-medium">
                  {activeProduct.tagline}
                </p>
                <span className="text-xs text-neutral-400 font-mono">{activeProduct.specs}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CTA BUTTONS */}
          <div className="pt-2 flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <Link
              to={activeProduct.ctaTo}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-full hover:bg-neutral-200 transition-all transform hover:-translate-y-0.5 shadow-xl"
            >
              <span>{activeProduct.cta}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              to="/get-quote"
              className="inline-flex items-center justify-center px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-full backdrop-blur-md transition-all"
            >
              Get Custom Quote
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#D4020B] text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-[#b00108] transition-all transform hover:-translate-y-0.5 shadow-xl shadow-[#D4020B]/30"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* TRUST BAR */}
          <div className="pt-3 flex flex-wrap items-center gap-5 text-xs text-neutral-300 border-t border-white/15 w-full mt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>24–48 Hr Express Dispatch</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>300–1500 GSM Stock</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: VIDEO SPOTLIGHT CARD + 5-PRODUCT VIDEO SWITCHER */}
        <div className="lg:col-span-5 flex flex-col items-stretch justify-center gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="rounded-3xl bg-black/65 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#D4020B] text-white text-[10px] font-bold uppercase tracking-widest">
                  Reel 0{activeProduct.id} / 0{HERO_PRODUCTS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                >
                  {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  <span>{isPaused ? 'Play' : 'Pause'}</span>
                </button>
              </div>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 mb-4 bg-neutral-900">
                {!videoUnavailable ? (
                  <video
                    key={`card-${activeProduct.videoSrc}`}
                    src={activeProduct.videoSrc}
                    poster={activeProduct.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onError={() =>
                      setFailedVideos((prev) => ({ ...prev, [activeProduct.key]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={activeProduct.poster}
                    alt={activeProduct.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                  <span className="font-bold tracking-tight">{activeProduct.title}</span>
                  <Link
                    to={activeProduct.ctaTo}
                    className="px-2.5 py-1 rounded-full bg-white text-black text-[10px] font-bold uppercase tracking-wider hover:bg-[#D4020B] hover:text-white transition-colors"
                  >
                    Order
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {activeProduct.highlights.map((hl) => (
                  <div
                    key={hl}
                    className="px-2.5 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] font-medium text-neutral-200 text-center"
                  >
                    {hl}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* BOTTOM 5-VIDEO PRODUCT SELECTOR DOCK */}
          <div className="flex items-center justify-between gap-1.5 bg-black/80 border border-white/15 backdrop-blur-xl p-1.5 rounded-full shadow-2xl overflow-x-auto">
            <button
              type="button"
              onClick={() =>
                changeSlide((currentSlide - 1 + HERO_PRODUCTS.length) % HERO_PRODUCTS.length)
              }
              aria-label="Previous Product Video"
              className="p-2 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {HERO_PRODUCTS.map((item, idx) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => changeSlide(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    currentSlide === idx
                      ? 'bg-[#D4020B] text-white shadow-md'
                      : 'text-neutral-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.shortName}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => changeSlide((currentSlide + 1) % HERO_PRODUCTS.length)}
              aria-label="Next Product Video"
              className="p-2 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero