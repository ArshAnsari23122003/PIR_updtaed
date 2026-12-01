import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const CATEGORY_COLUMNS = [
  {
    title: "Business & Stationery",
    items: [
      { name: "Visiting Cards", id: "visiting-cards" },
      { name: "Letterheads", id: "letterheads" },
      { name: "Custom Envelopes", id: "custom-envelopes" },
      { name: "ID Cards & Lanyards", id: "id-cards" },
      { name: "Brand Diaries", id: "brand-diaries" },
    ],
  },
  {
    title: "Marketing & Signage",
    items: [
      { name: "Custom Brochures", id: "custom-brochures" },
      { name: "Flyers & Leaflets", id: "flyers" },
      { name: "Posters & Banners", id: "posters" },
      { name: "Roll-up Standees", id: "standees" },
      { name: "Stickers & Labels", id: "stickers" },
    ],
  },
  {
    title: "Signage & Branding",
    items: [
      { name: "Acrylic Letters", id: "acrylic-letters" },
      { name: "LED Neon Signs", id: "neon-signs" },
      { name: "Vinyl Wall Graphics", id: "wall-graphics" },
      { name: "Sunpack Boards", id: "sunpack-boards" },
    ],
  },
  {
    title: "Rigid & Packaging",
    items: [
      { name: "Luxury Rigid Gift Boxes", id: "rigid-boxes" },
      { name: "Corrugated Mailers", id: "corrugated-mailers" },
      { name: "Custom Paper Bags", id: "paper-bags" },
      { name: "Monocarton Packaging", id: "monocarton" },
    ],
  },
  {
    title: "Cards & Invitations",
    items: [
      { name: "Wedding Invitations", id: "wedding-invitations" },
      { name: "Event Pass Cards", id: "event-passes" },
      { name: "Greeting Cards", id: "greeting-cards" },
      { name: "Custom Sleeves", id: "custom-sleeves" },
    ],
  },
]

const MegaDropdown = ({ onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="absolute top-full left-0 w-full bg-white text-black shadow-2xl border-t border-neutral-100 z-40"
      onMouseLeave={onClose}
    >
      <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-12 gap-8">
        <div className="col-span-9 grid grid-cols-5 gap-6">
          {CATEGORY_COLUMNS.map((col, idx) => (
            <div key={idx} className="flex flex-col gap-3">
              <Link
                to={`/products?category=${encodeURIComponent(col.title)}`}
                onClick={onClose}
                className="text-[12px] font-bold uppercase tracking-wider text-[#D4020B] hover:underline"
              >
                {col.title}
              </Link>
              <ul className="flex flex-col gap-2 text-xs font-medium text-neutral-600">
                {col.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/products?category=${encodeURIComponent(col.title)}&product=${encodeURIComponent(item.id)}`}
                      className="hover:text-black transition-colors block py-0.5"
                      onClick={onClose}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link
          to={`/products?category=${encodeURIComponent("Rigid & Packaging")}&product=rigid-boxes`}
          onClick={onClose}
          className="col-span-3 bg-neutral-50 rounded-xl p-4 flex flex-col justify-between border border-neutral-100 group cursor-pointer"
        >
          <div className="relative w-full h-44 rounded-lg overflow-hidden mb-3 bg-neutral-200">
            <img
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80"
              alt="Custom Rigid Gift Boxes"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-[#D4020B] tracking-widest">
              Craftsmanship
            </span>
            <h5 className="font-bold text-sm text-neutral-900 leading-snug">
              Luxury Rigid Gift Boxes
            </h5>
            <p className="text-xs text-neutral-500 mt-1">
              Custom foil stamping & magnetic closures.
            </p>
            <span className="text-xs font-bold text-black mt-3 inline-flex items-center gap-1 group-hover:text-[#D4020B] transition-colors">
              Explore Craft &rarr;
            </span>
          </div>
        </Link>
      </div>
    </motion.div>
  )
}

export default MegaDropdown