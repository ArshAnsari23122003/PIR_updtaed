import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Layers, Sparkles, ShieldCheck, Printer } from 'lucide-react';
import { assets } from '../../assets/assets';

const SHOWCASE_GALLERY = [
  {
    code: '01 / PACKAGING',
    title: 'luxury rigid boxes',
    subtitle: '1200 GSM Kappa Board • Magnetic Snap • Velvet & Spot-UV',
    img: assets.showcase01,
    category: 'Rigid & Packaging',
    slug: 'rigid-boxes',
  },
  {
    code: '02 / IDENTITY',
    title: '350 gsm visiting cards',
    subtitle: 'Raised UV • Soft-Touch Matte • Precision Die-Cut',
    img: assets.showcase02,
    category: 'Business & Stationery',
    slug: 'visiting-cards',
  },
  {
    code: '03 / STICKERS',
    title: 'uv dtf & vinyl sheets',
    subtitle: 'Waterproof 3D Transfer • 12×18 Bulk Press Sheets',
    img: assets.showcase03,
    category: 'Marketing & Signage',
    slug: 'stickers',
  },
  {
    code: '04 / RETAIL',
    title: 'custom rope paper bags',
    subtitle: 'Reinforced Gusset • Matte Lamination • Brand Monogram',
    img: assets.showcase04,
    category: 'Rigid & Packaging',
    slug: 'paper-bags',
  },
  {
    code: '05 / INVITES',
    title: 'bespoke laser-cut suites',
    subtitle: 'Layered Metallic Paper • Custom Wax & Foil Seals',
    img: assets.showcase05,
    category: 'Cards & Invitations',
    slug: 'wedding-invitations',
  },
];

const RockstarScrollShowcase = () => {
  const heroPinRef = useRef(null);
  const horizontalRef = useRef(null);

  const { scrollYProgress: pinProgress } = useScroll({
    target: heroPinRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: horizProgress } = useScroll({
    target: horizontalRef,
    offset: ['start start', 'end end'],
  });

  const imageScale = useTransform(pinProgress, [0, 0.5, 1], [1.22, 1.0, 1.15]);
  const maskInset = useTransform(pinProgress, [0, 0.45, 1], ['14%', '0%', '6%']);
  const titleY = useTransform(pinProgress, [0, 0.5, 1], [70, 0, -50]);
  const titleOpacity = useTransform(pinProgress, [0, 0.2, 0.8, 1], [0.2, 1, 1, 0.3]);
  const bgParallaxY = useTransform(pinProgress, [0, 1], ['0%', '-18%']);
  const horizX = useTransform(horizProgress, [0, 1], ['2%', '-58%']);

  return (
    <section className="relative w-full bg-black text-white overflow-x-clip">
      {/* Top Scroll Progress Ribbon */}
      <motion.div
        style={{ scaleX: pinProgress }}
        className="sticky top-0 z-40 h-1 w-full bg-[#D4020B] origin-left"
      />

      {/* 1. ROCKSTAR / GTA6 STYLE PINNED CINEMATIC SCROLL SECTION */}
      <div ref={heroPinRef} className="relative h-[160vh] bg-black">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          {/* Parallax Background Layer */}
          <motion.div
            style={{ y: bgParallaxY, scale: imageScale }}
            className="absolute inset-0 z-0"
          >
            <img
              src={assets.hero}
              alt="print it red showcase"
              className="w-full h-full object-cover opacity-40 grayscale contrast-125"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black via-black/40 to-black" />
          </motion.div>

          {/* Animated Image Mask Reveal Frame */}
          <motion.div
            style={{
              padding: maskInset,
            }}
            className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8"
          >
            <div className="relative rounded-[2rem] overflow-hidden border border-white/15 bg-neutral-950/80 backdrop-blur-md shadow-[0_30px_100px_rgba(212,2,11,0.28)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <motion.div
                  style={{ y: titleY, opacity: titleOpacity }}
                  className="lg:col-span-7 p-8 sm:p-12 lg:p-16 space-y-6"
                >
                  <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#D4020B]/20 border border-[#D4020B]/50">
                    <span className="w-2 h-2 rounded-full bg-[#D4020B] animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-white">
                      print it red • interactive showcase
                    </span>
                  </div>

                  <h2 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.02] text-white">
                    scroll into the{' '}
                    <span className="text-[#D4020B]">junoon</span> of commercial print.
                  </h2>

                  <p className="text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
                    Inspired by cinematic frame-by-frame storytelling: inspect every texture, crease, and metallic highlight before your batch hits our press floor.
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D4020B] text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 shadow-lg shadow-[#D4020B]/30"
                    >
                      explore products <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/products?studio=open"
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                    >
                      open pir studio
                    </Link>
                  </div>
                </motion.div>

                <div className="lg:col-span-5 relative h-72 lg:h-[460px] overflow-hidden border-t lg:border-t-0 lg:border-l border-white/10">
                  <motion.img
                    style={{ scale: imageScale }}
                    src={assets.receptionWall}
                    alt="print it red studio"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={assets.logo} alt="print it red" className="w-10 h-10 rounded-xl bg-[#D4020B] p-1.5" />
                      <div>
                        <p className="text-xs font-black tracking-widest lowercase text-white">print it red</p>
                        <p className="text-[10px] text-neutral-300 uppercase tracking-wider">indore • pan-india</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#D4020B] text-white text-[10px] font-bold uppercase tracking-widest">
                      4K press
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 3. HORIZONTAL SCROLLING PRODUCT & CRAFT GALLERY */}
      <div ref={horizontalRef} className="relative h-[210vh] bg-black">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center py-12">
          <div className="max-w-7xl mx-auto w-full px-6 mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#D4020B]">
                signature lineup
              </p>
              <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-white mt-2">
                crafted for brands that refuse ordinary.
              </h3>
            </div>
            <Link
              to="/products"
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white hover:text-[#D4020B] transition-colors"
            >
              view full catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <motion.div style={{ x: horizX }} className="flex gap-6 px-6 w-max">
            {SHOWCASE_GALLERY.map((card, i) => (
              <Link
                key={i}
                to={`/products?category=${encodeURIComponent(card.category)}&product=${encodeURIComponent(card.slug)}`}
                className="group relative w-[78vw] sm:w-[420px] h-[380px] sm:h-[440px] rounded-[2rem] overflow-hidden border border-white/15 bg-neutral-950 shrink-0"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute top-6 left-6 px-3 py-1 rounded-full bg-black/70 border border-white/20 text-[10px] font-bold tracking-[0.22em] text-white">
                  {card.code}
                </div>
                <div className="absolute bottom-7 left-7 right-7 space-y-2">
                  <h4 className="text-2xl sm:text-3xl font-black text-white group-hover:text-[#D4020B] transition-colors">
                    {card.title}
                  </h4>
                  <p className="text-xs text-neutral-300">{card.subtitle}</p>
                </div>
              </Link>
            ))}
          </motion.div>

          <div className="max-w-7xl mx-auto w-full px-6 mt-8 flex items-center justify-between text-xs text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4020B]" />
              email-verified orders • bhim upi &amp; card checkout
            </span>
            <span className="uppercase tracking-widest">keep scrolling ↓</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RockstarScrollShowcase;
