import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import assets from '../../assets/assets'

const products = [
  {
    id: 'rigid-gift-box',
    title: 'Rigid Gift Box',
    tagline: 'Luxury, magnetic closure, foil-ready',
    desc: 'Engineered with 2mm high-density chipboard wrapped in soft-touch paper. Perfect for high-end retail, tech, and luxury gift sets.',
    image: assets.rigidBoxImg,
    specs: ['Magnetic Lid', 'Custom Foam Insert', 'Embossing Ready'],
    to: '/products?category=' + encodeURIComponent('Rigid & Packaging'),
  },
  {
    id: 'corrugated-box',
    title: 'Corrugated Box',
    tagline: 'Sturdy, shipping-ready, brand-printed',
    desc: 'Heavy-duty double-wall corrugated design built for e-commerce logistics without sacrificing unboxing elegance.',
    image: assets.corrugatedBoxImg,
    specs: ['E-Flute / B-Flute', 'Crush Resistant', 'Eco-Soy Inks'],
    to: '/products?category=' + encodeURIComponent('Rigid & Packaging'),
  },
  {
    id: 'art-paper-box',
    title: 'Art Paper Box',
    tagline: 'Elegant, retail-ready, premium finish',
    desc: 'Precision folded 350 GSM virgin art cardstock with spot UV and metallic accents for maximum shelf appeal.',
    image: assets.artPaperBoxImg,
    specs: ['Spot UV Coating', 'FSC Certified', 'Vibrant Color Match'],
    to: '/products?category=' + encodeURIComponent('Rigid & Packaging'),
  },
]

const RigidBoxShowcase = () => {
  return (
    <section className="relative w-full bg-neutral-950 text-white py-16 md:py-20 px-4 sm:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto text-center mb-10 md:mb-12"
        >
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4020B] mb-2">
            Signature Packaging Engineering
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-none">
            premium packaging.
            <br />
            <span className="text-neutral-400">built to be unboxed.</span>
          </h2>
          <p className="mt-3 text-xs sm:text-base text-neutral-400 max-w-2xl mx-auto">
            From magnetic rigid gift boxes to crush-proof corrugated mailers — engineered for brands that refuse to blend in.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="group rounded-3xl bg-neutral-900/90 border border-neutral-800 hover:border-[#D4020B]/60 overflow-hidden flex flex-col transition-all duration-300 shadow-2xl"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-black">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-4 text-[11px] font-mono uppercase tracking-widest text-[#D4020B] font-bold">
                  {item.tagline}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.specs.map((sp) => (
                      <span
                        key={sp}
                        className="text-[10px] uppercase font-bold px-2.5 py-1 bg-neutral-800/90 text-neutral-300 rounded-md"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white group-hover:text-[#D4020B] transition-colors"
                  >
                    <span>Explore Packaging</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/get-quote"
            className="inline-flex items-center gap-2 px-8 py-3.5 text-xs md:text-sm font-bold uppercase tracking-widest bg-[#D4020B] text-white rounded-full hover:bg-[#b00108] transition-all transform hover:scale-105 shadow-lg shadow-red-900/30"
          >
            <span>Request Custom Box Quote</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default RigidBoxShowcase