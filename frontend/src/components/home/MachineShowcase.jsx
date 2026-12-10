import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Cpu, CheckCircle2 } from 'lucide-react';
import ReflectiveCard from '../ui/ReflectiveCard';
import assets from '../../assets/assets';

const machineSteps = [
  {
    step: '01',
    title: 'Automatic Die-Cutting Precision',
    description:
      'High-speed registration sensors ensure ±0.05mm accuracy across 8,000 sheets per hour.',
    image: assets.workshop02,
    videoSrc: '/videos/hero-2.mp4',
    badge: '±0.05mm Tolerance',
    status: '8,000 SPH',
    tint: '#ffffff',
    specCode: 'PRESS-UNIT // 01-DIE',
  },
  {
    step: '02',
    title: 'Thermal Foil Stamping Module',
    description:
      'Multi-zone heat controls allow complex metallic micro-embossing without paper warping.',
    image: assets.workshop11,
    videoSrc: '/videos/hero-1.mp4',
    badge: '24K & Crimson Foil',
    status: '185°C Calibrated',
    tint: '#fca5a5',
    specCode: 'FOIL-UNIT // 02-HOT',
  },
  {
    step: '03',
    title: 'Integrated QC Vision Inspection',
    description:
      'Optical cameras scan every pass, rejecting sub-pixel register defects in real-time.',
    image: assets.workshop01,
    videoSrc: '/videos/hero-3.mp4',
    badge: '100% AI QC',
    status: 'Pantone Verified',
    tint: '#e4e4e7',
    specCode: 'VISION-QC // 03-OPT',
  },
];

const MachineShowcase = () => {
  return (
    <section className="relative w-full bg-black text-white py-16 md:py-20 px-4 sm:px-8 overflow-hidden border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4020B]">
            <Cpu className="w-3.5 h-3.5" />
            Engineering Excellence
          </span>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-1">
            Our Printing Machinery
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            Industrial-grade offset, UV flatbed, and automated finishing presses calibrated daily for Pantone-accurate output.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 place-items-center">
          {machineSteps.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="w-full flex justify-center"
            >
              <ReflectiveCard
                theme="dark"
                videoSrc={item.videoSrc}
                webcam={false}
                tint={item.tint}
                metalness={0.95}
                roughness={0.28}
                blurStrength={8}
                grayscale={0.85}
                warp={0.5}
                shine={1.15}
                glare={0.55}
                tiltStrength={12}
                width="100%"
                height={470}
                radius={24}
                className="max-w-[390px]"
              >
                <div className="flex flex-col h-full justify-between">
                  {/* Top Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#D4020B] text-white text-xs font-bold shadow-lg">
                      {item.step}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-neutral-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      {item.badge}
                    </span>
                  </div>

                  {/* Machine Preview Frame */}
                  <div className="relative my-3.5 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-neutral-950/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-full object-cover opacity-90 transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-[10px] font-mono uppercase tracking-widest text-neutral-300">
                      {item.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-300/85 leading-relaxed mt-1.5">
                      {item.description}
                    </p>
                  </div>

                  {/* Footer CTA */}
                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-neutral-400">
                      {item.specCode}
                    </span>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-white hover:text-[#D4020B] transition-colors"
                    >
                      <span>Book Studio Tour</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </ReflectiveCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MachineShowcase;