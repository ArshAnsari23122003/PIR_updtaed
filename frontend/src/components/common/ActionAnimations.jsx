import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MessageCircle } from 'lucide-react';
import { assets } from '../../assets/assets';

/**
 * Hand-to-Paper-Bag Add-To-Cart Animation:
 * Shows a stylized hand picking up the product card and dropping it into
 * a print it red paper bag stamped with the firm's white P logo.png.
 */
export const HandToBagAnimation = ({ isOpen, productName }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-md flex items-center justify-center pointer-events-none px-4"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-80 h-80 rounded-[2.5rem] bg-neutral-950 border border-white/15 shadow-[0_30px_90px_rgba(212,2,11,0.45)] flex flex-col items-center justify-end pb-8 overflow-hidden"
          >
            {/* Top label */}
            <div className="absolute top-6 inset-x-6 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D4020B]">
                added to bag
              </p>
              <p className="text-xs font-bold text-white truncate mt-1">
                {productName || 'custom print product'}
              </p>
            </div>

            {/* Animated Hand + Product Card */}
            <motion.div
              initial={{ y: -115, x: 48, rotate: -14, opacity: 0 }}
              animate={{
                y: [-115, -45, 22, -85],
                x: [48, 0, 0, 75],
                rotate: [-14, -4, 0, 18],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 flex flex-col items-center"
            >
              {/* Stylized Hand SVG */}
              <svg viewBox="0 0 64 48" className="w-16 h-12 text-white drop-shadow-lg -mb-2">
                <path
                  fill="currentColor"
                  d="M22 4c2.2 0 4 1.8 4 4v11h3V6c0-2.2 1.8-4 4-4s4 1.8 4 4v13h3V9c0-2.2 1.8-4 4-4s4 1.8 4 4v19c0 8.8-7.2 16-16 16h-4c-7.5 0-14-5.2-15.6-12.5L9.2 21.8c-.6-2.1.7-4.3 2.8-4.9 2.1-.6 4.3.7 4.9 2.8l1.1 4.1V8c0-2.2 1.8-4 4-4z"
                />
              </svg>

              {/* Product Mini Box/Card Held by Hand */}
              <div className="w-16 h-12 rounded-xl bg-white border-2 border-[#D4020B] shadow-xl flex items-center justify-center">
                <span className="text-[9px] font-black uppercase tracking-widest text-black">
                  print
                </span>
              </div>
            </motion.div>

            {/* Branded Paper Bag with White P Logo */}
            <motion.div
              animate={{
                scale: [1, 1, 1.09, 0.96, 1],
                y: [0, 0, 6, -3, 0],
              }}
              transition={{ duration: 1.45, times: [0, 0.45, 0.65, 0.85, 1] }}
              className="relative z-10 flex flex-col items-center mt-2"
            >
              {/* Rope Handles */}
              <div className="w-16 h-7 border-4 border-white/85 border-b-0 rounded-t-full -mb-1" />

              {/* Paper Bag Body */}
              <div className="w-32 h-36 rounded-b-2xl rounded-t-md bg-gradient-to-b from-[#D4020B] to-[#990007] border border-white/25 shadow-2xl flex flex-col items-center justify-center gap-2 relative overflow-hidden">
                <div className="w-14 h-14 rounded-2xl bg-black/20 p-1.5 border border-white/20 flex items-center justify-center">
                  <img
                    src={assets.logo}
                    alt="print it red"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <span className="text-[10px] font-black tracking-[0.2em] lowercase text-white">
                  print it red
                </span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Call & WhatsApp Action Overlay Animation (strictly Red, White, Black):
 * - 'call': Hand lifting phone + pulsing crimson soundwaves
 * - 'whatsapp': Hand tapping chat bubble + typing indicator
 */
export const ContactActionOverlay = ({ activeAction }) => {
  if (!activeAction) return null;

  const isCall = activeAction === 'call';
  const isMail = activeAction === 'mail';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200] flex items-center justify-center pointer-events-none px-4"
      >
        <motion.div
          initial={{ y: 80, scale: 0.75, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ y: 60, scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          className="w-72 h-72 rounded-[2.5rem] bg-neutral-950 border border-[#D4020B]/50 shadow-[0_25px_80px_rgba(212,2,11,0.45)] flex flex-col items-center justify-center p-6 relative overflow-hidden"
        >
          {/* Pulsing Ring Waves */}
          <motion.div
            animate={{ scale: [0.8, 1.5], opacity: [0.7, 0] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className="absolute w-32 h-32 rounded-full border-2 border-[#D4020B]"
          />

          {/* Action Animation Icon */}
          <motion.div
            animate={
              isCall
                ? { rotate: [-12, 12, -10, 10, 0], scale: [1, 1.08, 1] }
                : { y: [0, -8, 0], scale: [1, 1.06, 1] }
            }
            transition={{ duration: 0.9, repeat: Infinity }}
            className="relative z-10 w-20 h-20 rounded-3xl bg-[#D4020B] text-white flex items-center justify-center shadow-xl border border-white/25"
          >
            {isCall ? (
              <Phone className="w-9 h-9" />
            ) : (
              <MessageCircle className="w-9 h-9" />
            )}
          </motion.div>

          {/* Animated Hand Gesture Underneath */}
          <motion.div
            animate={{ y: [8, 0, 8] }}
            transition={{ duration: 0.9, repeat: Infinity }}
            className="mt-3 text-white/90"
          >
            <svg viewBox="0 0 48 32" className="w-10 h-7">
              <path
                fill="currentColor"
                d="M18 4c1.7 0 3 1.3 3 3v8h2V6c0-1.7 1.3-3 3-3s3 1.3 3 3v9h2V8c0-1.7 1.3-3 3-3s3 1.3 3 3v12c0 6.1-4.9 11-11 11h-4c-5 0-9.4-3.4-10.6-8.2L9 16.5c-.4-1.5.5-3 2-3.4 1.5-.4 3 .5 3.4 2l.6 2.3V7c0-1.7 1.3-3 3-3z"
              />
            </svg>
          </motion.div>

          <p className="mt-3 text-xs font-black uppercase tracking-[0.22em] text-white text-center">
            {isCall ? 'dialing print it red...' : isMail ? 'opening email...' : 'opening whatsapp...'}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1 lowercase">print it red</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
