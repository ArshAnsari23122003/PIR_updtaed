import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Printer, X, CheckCircle2, Mail } from 'lucide-react';

const STAGE_LABELS = {
  ARTWORK_REVIEW: 'Artwork Review',
  PRINTING: 'Printing',
  CUTTING_FINISHING: 'Cutting & Finishing',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
};

/**
 * Thermal Printer Ticket Slip Bill:
 * Animates a serrated paper receipt sliding out of a thermal printer slot.
 */
export default function ThermalBillTicket({ order, user, onClose }) {
  if (!order) return null;

  const computedItemsPaise = (order.items || []).reduce(
    (sum, it) =>
      sum +
      (Number(it.subtotalInPaise) ||
        Math.round((Number(it.unitPriceInPaise) || 0) * (Number(it.quantity) || 1))),
    0
  );
  const totalPaise = Number(order.totalAmountInPaise) || computedItemsPaise;
  const totalRupees = Number((totalPaise / 100).toFixed(2));
  const subtotalRupees = Number((totalRupees / 1.18).toFixed(2));
  const gstRupees = Number((totalRupees - subtotalRupees).toFixed(2));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[240] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      >
        <div className="relative w-full max-w-md flex flex-col items-center">
          {/* Thermal Printer Hardware Slot */}
          <div className="w-full h-12 rounded-t-2xl bg-neutral-900 border border-white/20 shadow-2xl flex items-center justify-between px-5 relative z-20">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <Printer className="w-4 h-4 text-white" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-white">
                PIR-THERMAL-80MM
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 text-white hover:bg-[#D4020B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Printer Feed Slot Shadow */}
          <div className="w-[94%] h-3 bg-black border-x border-white/15 relative z-20 shadow-inner" />

          {/* Sliding Thermal Paper Ticket */}
          <motion.div
            initial={{ y: -260, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="w-[90%] bg-[#faf9f5] text-black font-mono shadow-2xl relative z-10 px-6 pt-6 pb-8 border-x border-neutral-300"
            style={{
              clipPath:
                'polygon(0 0, 100% 0, 100% calc(100% - 10px), 96% 100%, 92% calc(100% - 10px), 88% 100%, 84% calc(100% - 10px), 80% 100%, 76% calc(100% - 10px), 72% 100%, 68% calc(100% - 10px), 64% 100%, 60% calc(100% - 10px), 56% 100%, 52% calc(100% - 10px), 48% 100%, 44% calc(100% - 10px), 40% 100%, 36% calc(100% - 10px), 32% 100%, 28% calc(100% - 10px), 24% 100%, 20% calc(100% - 10px), 16% 100%, 12% calc(100% - 10px), 8% 100%, 4% calc(100% - 10px), 0 100%)',
            }}
          >
            {/* Header */}
            <div className="text-center border-b-2 border-dashed border-neutral-400 pb-4">
              <p className="text-lg font-black tracking-[0.2em] lowercase text-[#D4020B]">
                print it red
              </p>
              <p className="text-[10px] text-neutral-600 mt-0.5">
                LG-6 Balaji Tower, Khajuri Bazar, Indore (M.P.)
              </p>
              <p className="text-[10px] text-neutral-600">PH: +91 91791 07299 • GSTIN VERIFIED</p>
            </div>

            {/* Ticket Meta */}
            <div className="py-3 border-b border-dashed border-neutral-400 text-[11px] space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">TRACKER / BILL ID:</span>
                <span className="font-bold text-black">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">DATE:</span>
                <span>{new Date(order.createdAt || Date.now()).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">CUSTOMER:</span>
                <span className="font-bold">{order.userId?.name || user?.name || 'Customer'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">EMAIL:</span>
                <span className="truncate max-w-[190px]">{order.userId?.email || user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">PAYMENT:</span>
                <span className="font-bold">
                  {order.paymentMethod} ({order.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">STAGE:</span>
                <span className="font-bold text-[#D4020B]">
                  {STAGE_LABELS[order.productionStatus] || order.productionStatus}
                </span>
              </div>
            </div>

            {/* Line Items */}
            <div className="py-3 border-b border-dashed border-neutral-400 space-y-2 text-[11px]">
              <div className="flex justify-between font-bold text-neutral-600">
                <span>ITEM / CODE</span>
                <span>QTY / AMT</span>
              </div>
              {(order.items || []).map((it, i) => (
                <div key={i} className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-bold text-black">{it.title}</p>
                    <p className="text-[10px] text-neutral-500">
                      {it.productNumber ? `#${it.productNumber} • ` : ''}
                      {it.specs?.size || 'Standard'} • {it.specs?.lamination || 'Matte'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold">₹{(((Number(it.subtotalInPaise) || Math.round((Number(it.unitPriceInPaise) || 0) * (Number(it.quantity) || 1)))) / 100).toFixed(2)}</p>
                    <p className="text-[10px] text-neutral-500">×{it.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-3 border-b-2 border-dashed border-neutral-400 text-[11px] space-y-1">
              <div className="flex justify-between">
                <span>TAXABLE VALUE:</span>
                <span>₹{subtotalRupees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18% INCL.):</span>
                <span>₹{gstRupees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-1 border-t border-neutral-300">
                <span>TOTAL PAYABLE:</span>
                <span className="text-[#D4020B]">₹{totalRupees.toFixed(2)}</span>
              </div>
            </div>

            {/* Barcode & Footer */}
            <div className="pt-4 text-center space-y-2">
              <div className="h-10 w-full flex items-center justify-center gap-[2px] px-4">
                {Array.from({ length: 42 }, (_, idx) => (
                  <span
                    key={idx}
                    className="h-full bg-black inline-block"
                    style={{ width: idx % 3 === 0 ? '3px' : idx % 2 === 0 ? '2px' : '1px' }}
                  />
                ))}
              </div>
              <p className="text-[10px] font-bold tracking-[0.25em]">{order.orderNumber}</p>
              <div className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                <CheckCircle2 className="w-3 h-3" />
                <span>CONFIRMATION EMAILED</span>
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-lg bg-black text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#D4020B] transition-colors cursor-pointer"
                >
                  Print Slip
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg bg-neutral-200 text-black text-[11px] font-bold uppercase tracking-widest hover:bg-neutral-300 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
