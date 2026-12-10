import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, Loader2 } from 'lucide-react';

/**
 * Interactive Upload / Action Button:
 * Idle -> morphs into circular uploading spinner -> turns green "Uploaded ✓"
 */
export default function UploadCircleButton({
  idleLabel = 'Upload Print-Ready File (.CDR, .PDF, .AI)',
  accept = '.cdr,.pdf,.ai,.png,.jpg,.jpeg,.zip',
  onFileSelected,
  uploadedFileName,
}) {
  const [status, setStatus] = useState(uploadedFileName ? 'done' : 'idle'); // idle | uploading | done

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('uploading');
    try {
      await Promise.resolve(onFileSelected?.(file));
      setTimeout(() => setStatus('done'), 900);
    } catch {
      setStatus('idle');
    }
  };

  return (
    <label
      className={`relative flex items-center justify-center w-full cursor-pointer transition-all duration-500 overflow-hidden select-none ${
        status === 'uploading'
          ? 'h-16 w-16 mx-auto rounded-full bg-black border-2 border-[#D4020B] text-white shadow-xl'
          : status === 'done'
          ? 'h-16 rounded-2xl bg-emerald-600 text-white border border-emerald-400 shadow-lg shadow-emerald-600/30 px-6'
          : 'h-28 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 hover:border-[#D4020B] hover:bg-red-50/40 text-neutral-800 px-6'
      }`}
    >
      <input type="file" accept={accept} className="hidden" onChange={handleChange} />
      <AnimatePresence mode="wait">
        {status === 'uploading' && (
          <motion.div
            key="uploading"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            className="flex items-center justify-center"
          >
            <Loader2 className="w-7 h-7 animate-spin text-[#D4020B]" />
          </motion.div>
        )}

        {status === 'done' && (
          <motion.div
            key="done"
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            className="flex items-center gap-3 font-bold text-xs uppercase tracking-widest"
          >
            <span className="w-7 h-7 rounded-full bg-white text-emerald-600 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 stroke-[3]" />
            </span>
            <span className="truncate max-w-[240px]">
              Uploaded{uploadedFileName ? ` • ${uploadedFileName}` : ''}
            </span>
          </motion.div>
        )}

        {status === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-1.5 text-center"
          >
            <Upload className="w-5 h-5 text-[#D4020B]" />
            <span className="text-xs font-bold uppercase tracking-wider">{idleLabel}</span>
            <span className="text-[11px] text-neutral-500">Max 50MB • Free pre-press check</span>
          </motion.div>
        )}
      </AnimatePresence>
    </label>
  );
}
