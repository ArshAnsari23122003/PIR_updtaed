import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './HoldButton.css';

const LINEAR = (t) => t;
const EASE_OUT = (t) => 1 - Math.pow(1 - t, 3);

export default function HoldButton({
  children = 'Hold to confirm',
  doneLabel = 'Confirmed',
  icon = null,
  doneIcon = null,
  backgroundColor = '#18181b',
  fillColor = '#D4020B',
  textColor = '#f5f5f5',
  fillTextColor = '#ffffff',
  size = 'md',
  radius = 14,
  holdTime = 1400,
  releaseTime = 200,
  resetAfter = 1400,
  disabled = false,
  onHold,
  className = '',
}) {
  const [phase, setPhase] = useState('idle');
  const phaseRef = useRef('idle');
  const buttonRef = useRef(null);
  const gesture = useRef({ pointerId: null, start: 0 });
  const timers = useRef({ complete: 0, reset: 0 });
  const motionRef = useRef({ raf: 0, p: 0, from: 0, to: 0, start: 0 });

  const go = (next) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const complete = () => {
    if (phaseRef.current !== 'holding') return;
    clearTimeout(timers.current.complete);
    go('done');
    onHold?.();
    if (resetAfter > 0) {
      timers.current.reset = setTimeout(() => {
        go('idle');
        drive(0, releaseTime, EASE_OUT);
      }, resetAfter);
    }
  };

  const drive = (to, duration, ease) => {
    const m = motionRef.current;
    cancelAnimationFrame(m.raf);
    m.from = m.p;
    m.to = to;
    m.start = performance.now();
    const step = (now) => {
      const t = duration > 0 ? Math.min(1, (now - m.start) / duration) : 1;
      m.p = m.from + (m.to - m.from) * ease(t);
      buttonRef.current?.style.setProperty('--hb-p', m.p.toFixed(4));
      if (t < 1) {
        m.raf = requestAnimationFrame(step);
        return;
      }
      m.raf = 0;
      if (m.to === 1) complete();
    };
    m.raf = requestAnimationFrame(step);
  };

  const begin = () => {
    if (disabled || phaseRef.current !== 'idle') return;
    gesture.current.start = performance.now();
    go('holding');
    drive(1, holdTime, LINEAR);
    timers.current.complete = setTimeout(complete, holdTime + 80);
  };

  const release = () => {
    if (phaseRef.current !== 'holding') return;
    clearTimeout(timers.current.complete);
    go('idle');
    drive(0, releaseTime, EASE_OUT);
  };

  useLayoutEffect(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    btn.style.setProperty('--hb-w', `${btn.offsetWidth}px`);
    btn.style.setProperty('--hb-h', `${btn.offsetHeight}px`);
  }, []);

  useEffect(() => () => {
    clearTimeout(timers.current.complete);
    clearTimeout(timers.current.reset);
    cancelAnimationFrame(motionRef.current.raf);
  }, []);

  const labels = (
    <>
      <span className="hold-button__idle">
        {icon}
        {children}
      </span>
      <span className="hold-button__done">
        {doneIcon}
        {doneLabel}
      </span>
    </>
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      className={`hold-button hold-button--${size} ${className}`.trim()}
      data-phase={phase}
      style={{
        '--hb-radius': `${radius}px`,
        '--hb-bg': backgroundColor,
        '--hb-fill': fillColor,
        '--hb-text': textColor,
        '--hb-fill-text': fillTextColor,
        '--hb-hold': `${holdTime}ms`,
        '--hb-release': `${releaseTime}ms`,
      }}
      onPointerDown={(e) => {
        if (e.button === 0) begin();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <span className="hold-button__label">{labels}</span>
      <span className="hold-button__clip" aria-hidden="true">
        <span className="hold-button__fill">
          <span className="hold-button__label">{labels}</span>
        </span>
      </span>
    </button>
  );
}
