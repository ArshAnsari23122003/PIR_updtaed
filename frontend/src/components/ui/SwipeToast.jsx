import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import './SwipeToast.css';

export default function SwipeToast({
  title = 'Notification',
  description = '',
  icon,
  actionLabel = '',
  onAction,
  open = true,
  onClose,
  background = 'rgba(18, 18, 20, 0.85)',
  color = '#ffffff',
  fuseColor = '#D4020B',
  duration = 4000,
  closeButton = true,
  className = '',
}) {
  const fuseRef = useRef(null);

  useEffect(() => {
    if (!open || duration <= 0) return;
    const anim = fuseRef.current?.animate(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      { duration, easing: 'linear', fill: 'forwards' }
    );
    const timer = setTimeout(() => onClose?.('timeout'), duration);
    return () => {
      clearTimeout(timer);
      anim?.cancel();
    };
  }, [open, duration, onClose, title, description]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.95 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 80 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 35) onClose?.('swipe');
          }}
          className={`swipe-toast ${className}`.trim()}
          style={{ '--st-bg': background, '--st-ink': color, '--st-fuse': fuseColor }}
        >
          <div className="swipe-toast__card">
            {icon && <span className="swipe-toast__icon">{icon}</span>}
            <span className="swipe-toast__body">
              <span className="swipe-toast__title">{title}</span>
              {description && <span className="swipe-toast__desc">{description}</span>}
            </span>
            {actionLabel && (
              <button
                type="button"
                className="swipe-toast__action"
                onClick={() => {
                  onAction?.();
                  onClose?.('action');
                }}
              >
                {actionLabel}
              </button>
            )}
            {closeButton && (
              <button type="button" className="swipe-toast__close" onClick={() => onClose?.('close')}>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <i ref={fuseRef} className="swipe-toast__fuse" aria-hidden="true" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
