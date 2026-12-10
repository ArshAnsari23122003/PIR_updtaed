import { Children, isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check as CheckIcon } from 'lucide-react';
import './Stepper.css';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const THEMES = {
  dark: {
    '--stepper-frame': 'rgba(18, 18, 20, 0.72)',
    '--stepper-frame-edge': 'rgba(255, 255, 255, 0.12)',
    '--stepper-frame-highlight': 'rgba(255, 255, 255, 0.1)',
    '--stepper-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.85)',
    '--stepper-tile': 'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.06) 100%)',
    '--stepper-tile-edge': 'rgba(255, 255, 255, 0.12)',
    '--stepper-tile-highlight': 'rgba(255, 255, 255, 0.18)',
    '--stepper-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--stepper-well': 'rgba(255, 255, 255, 0.06)',
    '--stepper-ink': '#ffffff',
    '--stepper-muted': 'rgba(255, 255, 255, 0.55)',
    '--stepper-faint': 'rgba(255, 255, 255, 0.22)',
    '--stepper-solid': '#D4020B',
    '--stepper-solid-ink': '#ffffff',
  },
  light: {
    '--stepper-frame': 'rgba(255, 255, 255, 0.82)',
    '--stepper-frame-edge': 'rgba(0, 0, 0, 0.08)',
    '--stepper-frame-highlight': 'rgba(255, 255, 255, 0.95)',
    '--stepper-frame-shadow': '0 22px 44px -22px rgba(0, 0, 0, 0.25)',
    '--stepper-tile': 'linear-gradient(180deg, #ffffff 0%, #f4f4f5 100%)',
    '--stepper-tile-edge': 'rgba(0, 0, 0, 0.08)',
    '--stepper-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--stepper-tile-shadow': '0 4px 10px -5px rgba(0, 0, 0, 0.2)',
    '--stepper-well': 'rgba(0, 0, 0, 0.05)',
    '--stepper-ink': '#0a0a0a',
    '--stepper-muted': 'rgba(10, 10, 10, 0.55)',
    '--stepper-faint': 'rgba(0, 0, 0, 0.16)',
    '--stepper-solid': '#D4020B',
    '--stepper-solid-ink': '#ffffff',
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const sizeCss = (value) => (typeof value === 'number' ? `${value}px` : value);

export function Step({ children }) {
  return <div className="stepper__step">{children}</div>;
}

export default function Stepper({
  children,
  step,
  initialStep = 1,
  onStepChange = () => {},
  onFinalStepCompleted = () => {},
  disableStepIndicators = false,
  showFooter = false,
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  completeButtonText = 'Complete',
  theme = 'dark',
  accentColor = '#D4020B',
  frame = true,
  radius = 22,
  width = '100%',
  className = '',
  style,
  ...rest
}) {
  const steps = Children.toArray(children).filter(isValidElement);
  const total = steps.length;
  const controlled = typeof step === 'number';
  const [internal, setInternal] = useState(initialStep);
  const current = clamp(Math.round(controlled ? step : internal), 1, total + 1);
  const completed = current > total;

  const trackRef = useRef(null);
  const gliderRef = useRef(null);
  const markerRefs = useRef([]);

  const go = (target) => {
    const next = clamp(target, 1, total + 1);
    if (next === current) return;
    if (!controlled) setInternal(next);
    if (next > total) onFinalStepCompleted();
    else onStepChange(next);
  };

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    const glider = gliderRef.current;
    if (!track || !glider) return;
    const place = () => {
      const seg = markerRefs.current[Math.min(current, total) - 1];
      if (!seg) return;
      glider.style.transition = 'transform 450ms cubic-bezier(0.34, 1.4, 0.64, 1), width 450ms ease, opacity 200ms ease';
      glider.style.transform = `translate3d(${seg.offsetLeft}px, ${seg.offsetTop}px, 0)`;
      glider.style.width = `${seg.offsetWidth}px`;
      glider.style.height = `${seg.offsetHeight}px`;
      glider.style.opacity = completed ? '0' : '1';
    };
    place();
    const obs = new ResizeObserver(place);
    obs.observe(track);
    return () => obs.disconnect();
  }, [current, total, completed]);

  const isLast = current === total;

  return (
    <div
      {...rest}
      className={`stepper${frame ? ' stepper--framed' : ''} ${className}`.trim()}
      style={{
        ...(THEMES[theme] ?? THEMES.dark),
        '--stepper-radius': `${Math.max(0, radius)}px`,
        '--stepper-width': sizeCss(width),
        ...(accentColor ? { '--stepper-solid': accentColor, '--stepper-solid-ink': '#ffffff' } : {}),
        ...style,
      }}
    >
      <div className="stepper__header">
        <div ref={trackRef} className="stepper__track overflow-x-auto">
          <span ref={gliderRef} className="stepper__glider" aria-hidden="true" />
          {steps.map((entry, index) => {
            const number = index + 1;
            const status = completed || number < current ? 'complete' : number === current ? 'active' : 'upcoming';
            return (
              <button
                key={number}
                ref={(el) => {
                  markerRefs.current[index] = el;
                }}
                type="button"
                disabled={disableStepIndicators}
                onClick={() => !disableStepIndicators && go(number)}
                className="stepper__segment"
                data-status={status}
              >
                <span className="stepper__badge" data-status={status}>
                  {status === 'complete' ? (
                    <CheckIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                  ) : entry.props.icon ? (
                    entry.props.icon
                  ) : (
                    number
                  )}
                </span>
                {entry.props.title && (
                  <span className="stepper__text">
                    <span className="stepper__title" data-status={status}>
                      {entry.props.title}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {steps[Math.min(current, total) - 1]?.props?.children && (
        <div className="stepper__body">
          <div className="stepper__viewport">
            <div className="stepper__pane">{steps[Math.min(current, total) - 1]}</div>
          </div>
          {showFooter && (
            <div className="stepper__footer">
              {current > 1 && (
                <button type="button" onClick={() => go(current - 1)} className="stepper__button stepper__button--back">
                  <ArrowLeft className="w-3.5 h-3.5" /> {backButtonText}
                </button>
              )}
              <button type="button" onClick={() => go(current + 1)} className="stepper__button stepper__button--next">
                <span>{isLast ? completeButtonText : nextButtonText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
      {frame && <span className="stepper__rim" aria-hidden="true" />}
    </div>
  );
}
