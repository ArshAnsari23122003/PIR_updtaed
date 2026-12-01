import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Rotate3d,
  RotateCcw,
  PackageOpen,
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
} from 'lucide-react'
import ProductStage3D from './ProductStage3D'

const WHATSAPP_NUMBER = '919179107299'

const HERO_PRODUCTS = [
  {
    id: 1,
    key: 'rigid-box',
    title: 'Luxury Rigid Boxes',
    shortName: 'Rigid Box',
    tagline: 'Magnetic closure & bespoke velvet inserts crafted for premium brands.',
    specs: '1200–1500 GSM Greyboard • Matte Lamination • Foil Stamping',
    cta: 'Get Box Quote',
    interactions: [
      { key: 'action1', label: 'Open Lid', activeLabel: 'Close Lid', icon: PackageOpen },
      { key: 'action2', label: 'Gold Foil', activeLabel: 'Red Foil', icon: Sparkles },
      { key: 'action3', label: 'Explode Layers', activeLabel: 'Assemble Box', icon: Layers },
    ],
    whatsappText:
      'Hi Print It Red! I was inspecting the 3D Luxury Rigid Box on your website and would like a quote for custom rigid packaging.',
  },
  {
    id: 2,
    key: 'visiting-card',
    title: '350 GSM Signature Cards',
    shortName: 'Visiting Cards',
    tagline: 'Velvet touch, raised Spot-UV & metallic foil edges that command attention.',
    specs: '350–400 GSM Art Board • Velvet Lamination • Raised Spot UV',
    cta: 'Order Cards',
    interactions: [
      { key: 'action1', label: 'Fan Deck', activeLabel: 'Stack Deck', icon: Layers },
      { key: 'action2', label: 'Spot-UV Glint', activeLabel: 'Stop Glint', icon: Sparkles },
      { key: 'action3', label: 'Flip Back', activeLabel: 'Show Front', icon: Rotate3d },
    ],
    whatsappText:
      'Hi Print It Red! I loved the 3D 350 GSM Spot-UV Visiting Cards on your homepage. Please share pricing & finish options.',
  },
  {
    id: 3,
    key: 'brochure',
    title: 'Tri-Fold Brand Brochures',
    shortName: 'Brochures',
    tagline: 'Precision creasing, rich offset inks & tactile corporate collateral.',
    specs: '170–300 GSM Imported Paper • Precision Crease • Same-Day Dispatch',
    cta: 'Order Brochures',
    interactions: [
      { key: 'action1', label: 'Unfold Wings', activeLabel: 'Fold Brochure', icon: PackageOpen },
      { key: 'action2', label: 'Silk Gloss', activeLabel: 'Matte Finish', icon: Sparkles },
      { key: 'action3', label: 'Inspect Crease', activeLabel: 'Normal Angle', icon: Layers },
    ],
    whatsappText:
      'Hi Print It Red! I want to inquire about custom Tri-Fold Brand Brochures after viewing your 3D showcase.',
  },
  {
    id: 4,
    key: 'invitation',
    title: 'Royal Invitation Suites',
    shortName: 'Invitations',
    tagline: 'Laser-cut jackets, embossed monograms & luxury textured boards.',
    specs: 'Metallic Textured Stock • Custom Die-Cut • Foil Stamping',
    cta: 'Customize Invite',
    interactions: [
      { key: 'action1', label: 'Slide Out Card', activeLabel: 'Slide In Card', icon: PackageOpen },
      { key: 'action2', label: 'Gold Shimmer', activeLabel: 'Classic Matte', icon: Sparkles },
      { key: 'action3', label: 'Flip Suite', activeLabel: 'Front View', icon: Rotate3d },
    ],
    whatsappText:
      'Hi Print It Red! I saw your 3D Royal Invitation Suite and would like to discuss custom wedding/event invites.',
  },
  {
    id: 5,
    key: 'stickers',
    title: 'UV DTF & Die-Cut Stickers',
    shortName: 'UV Stickers',
    tagline: '3D raised waterproof transfer stickers & custom shape-cut labels.',
    specs: '3D Raised UV Gloss • Waterproof Adhesive • Any Custom Shape',
    cta: 'Order Stickers',
    interactions: [
      { key: 'action1', label: 'Peel Sticker', activeLabel: 'Stick Down', icon: PackageOpen },
      { key: 'action2', label: '3D UV Gloss', activeLabel: 'Standard Finish', icon: Sparkles },
      { key: 'action3', label: '4" Large Size', activeLabel: '2" Standard', icon: Layers },
    ],
    whatsappText:
      'Hi Print It Red! I checked out the 3D UV DTF & Die-Cut Stickers on your site and need a quote for my brand.',
  },
]

const SAMPLE_ORDERS = {
  'PIR-2048': {
    client: 'Studio Vibe Indore',
    item: '500x Luxury Magnetic Rigid Boxes',
    step: 3,
    eta: 'Dispatching Tomorrow by 6:00 PM',
  },
  'PIR-1092': {
    client: 'Apex Events',
    item: '1000x 350 GSM Spot-UV Visiting Cards',
    step: 4,
    eta: 'Dispatched via BlueDart • AWB #8849201',
  },
}

const TRACK_STEPS = [
  { id: 1, label: 'File Verified', icon: CheckCircle2 },
  { id: 2, label: 'Pre-Press', icon: Layers },
  { id: 3, label: 'Printing & UV', icon: Printer },
  { id: 4, label: 'Dispatched', icon: Truck },
]

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [actions, setActions] = useState({ action1: false, action2: false, action3: false })
  const [resetSignal, setResetSignal] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  // Order Tracking Drawer State
  const [trackOpen, setTrackOpen] = useState(false)
  const [orderInput, setOrderInput] = useState('')
  const [trackedOrder, setTrackedOrder] = useState(null)
  const [trackError, setTrackError] = useState('')

  const activeProduct = HERO_PRODUCTS[currentSlide]
  const anyActionActive = actions.action1 || actions.action2 || actions.action3

  useEffect(() => {
    if (isPaused || anyActionActive || trackOpen) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_PRODUCTS.length)
    }, 8500)
    return () => clearInterval(timer)
  }, [isPaused, anyActionActive, trackOpen])

  const changeSlide = (nextIdx) => {
    setActions({ action1: false, action2: false, action3: false })
    setCurrentSlide(nextIdx)
  }

  const toggleAction = (key) => {
    setActions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleTrackSubmit = (e) => {
    e.preventDefault()
    const cleanId = orderInput.trim().toUpperCase()
    if (!cleanId) return
    if (SAMPLE_ORDERS[cleanId]) {
      setTrackedOrder({ id: cleanId, ...SAMPLE_ORDERS[cleanId] })
      setTrackError('')
    } else {
      setTrackedOrder(null)
      setTrackError('Order ID not found. Try demo ID: PIR-2048')
    }
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    activeProduct.whatsappText
  )}`

  return (
    <section
      className="relative w-full min-h-screen bg-[#070708] overflow-hidden flex items-center pt-24 md:pt-32 lg:pt-36 pb-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient Radial Studio Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(212,2,11,0.18),transparent_55%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#070708_38%,transparent_75%)] pointer-events-none z-10 hidden lg:block" />

      <div className="relative z-20 max-w-7xl mx-auto px-6 sm:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-6 text-left text-white flex flex-col items-start justify-center gap-4">
          {/* Top Row: Studio Badge + Track Order Trigger */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono uppercase tracking-widest text-neutral-300">
              <Sparkles className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Interactive 3D Studio</span>
            </div>

            <button
              onClick={() => setTrackOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4020B]/15 hover:bg-[#D4020B]/25 border border-[#D4020B]/40 text-xs font-mono uppercase tracking-wider text-white transition-all cursor-pointer"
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
                <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/15 backdrop-blur-xl shadow-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-widest text-neutral-300">
                      Real-Time Print Production Tracker
                    </span>
                    <button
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
                        setTrackedOrder({ id: 'PIR-2048', ...SAMPLE_ORDERS['PIR-2048'] })
                        setTrackError('')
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
                        setTrackedOrder({ id: 'PIR-1092', ...SAMPLE_ORDERS['PIR-1092'] })
                        setTrackError('')
                      }}
                      className="underline hover:text-white cursor-pointer"
                    >
                      PIR-1092
                    </button>
                  </div>

                  {trackError && <p className="text-xs text-red-400">{trackError}</p>}

                  {trackedOrder && (
                    <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
                      <div className="flex justify-between items-start text-xs">
                        <div>
                          <p className="font-bold text-white">{trackedOrder.item}</p>
                          <p className="text-neutral-400">{trackedOrder.client}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono text-[10px]">
                          {trackedOrder.eta}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {TRACK_STEPS.map((st) => {
                          const Icon = st.icon
                          const done = st.id <= trackedOrder.step
                          return (
                            <div
                              key={st.id}
                              className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-center ${
                                done
                                  ? 'bg-[#D4020B]/15 border-[#D4020B]/50 text-white'
                                  : 'bg-black/40 border-white/5 text-neutral-500'
                              }`}
                            >
                              <Icon className={`w-3.5 h-3.5 ${done ? 'text-[#D4020B]' : ''}`} />
                              <span className="text-[10px] font-medium leading-tight">{st.label}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PERMANENT SEO HEADLINE */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-sans leading-[1.08]">
            Your Design.<span className="text-[#D4020B]"> Our Junoon.</span>
          </h1>

          <h2 className="text-lg sm:text-2xl font-semibold tracking-wide text-neutral-200">
            Printed in red-hot time.
          </h2>

          {/* DYNAMIC PRODUCT DETAILS */}
          <div className="w-full min-h-[110px] flex flex-col justify-center pt-1">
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
                  Signature 0{activeProduct.id} / 0{HERO_PRODUCTS.length} — {activeProduct.title}
                </span>
                <p className="text-sm sm:text-base text-neutral-200 font-medium">
                  {activeProduct.tagline}
                </p>
                <span className="text-xs text-neutral-400 font-mono">{activeProduct.specs}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CTA BUTTONS */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
            <Link
              to="/get-quote"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-full hover:bg-neutral-200 transition-all transform hover:-translate-y-0.5 shadow-xl"
            >
              {activeProduct.cta}
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#D4020B] text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-[#b00108] transition-all transform hover:-translate-y-0.5 shadow-xl shadow-[#D4020B]/25"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp for {activeProduct.shortName}</span>
            </a>
          </div>

          {/* TRUST BAR */}
          <div className="pt-3 flex flex-wrap items-center gap-5 text-xs text-neutral-400 border-t border-white/10 w-full mt-1">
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

        {/* RIGHT COLUMN: 3D STAGE + 3 PRODUCT INTERACTIONS + SLIDER */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
          {/* TOP BAR: 360 HINT + RESET CAMERA */}
          <div className="z-30 flex items-center justify-between w-full px-2 mb-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-neutral-300 backdrop-blur-md">
              <Rotate3d className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Drag 360° • Scroll Zoom</span>
            </div>

            <button
              onClick={() => {
                setActions({ action1: false, action2: false, action3: false })
                setResetSignal((s) => s + 1)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] text-neutral-300 backdrop-blur-md transition-all cursor-pointer"
              title="Reset 3D View"
            >
              <RotateCcw className="w-3 h-3 text-[#D4020B]" />
              <span>Reset View</span>
            </button>
          </div>

          {/* 3D CANVAS */}
          <div className="w-full h-[350px] sm:h-[420px] lg:h-[490px]">
            <ProductStage3D
              activeModelKey={activeProduct.key}
              actions={actions}
              onToggleAction1={() => toggleAction('action1')}
              resetSignal={resetSignal}
            />
          </div>

          {/* 3 PRODUCT-SPECIFIC INTERACTION BUTTONS */}
          <div className="z-30 flex flex-wrap items-center justify-center gap-2 mb-3">
            {activeProduct.interactions.map((btn) => {
              const Icon = btn.icon
              const isActive = actions[btn.key]
              return (
                <button
                  key={btn.key}
                  onClick={() => toggleAction(btn.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider border backdrop-blur-md transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D4020B] border-[#D4020B] text-white shadow-lg shadow-[#D4020B]/30'
                      : 'bg-white/8 hover:bg-white/15 border-white/15 text-neutral-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isActive ? btn.activeLabel : btn.label}</span>
                </button>
              )
            })}
          </div>

          {/* BOTTOM 5-PRODUCT SLIDER PILLS */}
          <div className="z-30 flex items-center gap-1.5 bg-black/75 border border-white/10 backdrop-blur-md p-1.5 rounded-full shadow-2xl max-w-full overflow-x-auto">
            <button
              onClick={() =>
                changeSlide((currentSlide - 1 + HERO_PRODUCTS.length) % HERO_PRODUCTS.length)
              }
              aria-label="Previous 3D Product"
              className="p-2 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {HERO_PRODUCTS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => changeSlide(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    currentSlide === idx
                      ? 'bg-white text-black shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.shortName}
                </button>
              ))}
            </div>

            <button
              onClick={() => changeSlide((currentSlide + 1) % HERO_PRODUCTS.length)}
              aria-label="Next 3D Product"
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