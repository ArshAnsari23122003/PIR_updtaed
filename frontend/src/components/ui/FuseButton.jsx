import { useEffect, useRef, useState } from 'react';
import { Trash2, Check, Undo2 } from 'lucide-react';
import './FuseButton.css';

export default function FuseButton({
  label = 'Remove',
  undoLabel = 'Undo',
  doneLabel = 'Removed',
  icon,
  color = '#f5f5f5',
  background = '#18181b',
  fuseColor = '#D4020B',
  undoWindow = 2500,
  settle = 'reset',
  onCommit,
  onUndo,
  onFuseEnd,
  className = '',
}) {
  const [phase, setPhase] = useState('idle');
  const lineRef = useRef(null);
  const animRef = useRef(null);

  const arm = () => {
    if (phase !== 'idle') return;
    setPhase('armed');
    onCommit?.('press');
    requestAnimationFrame(() => {
      if (!lineRef.current) return;
      animRef.current?.cancel();
      const a = lineRef.current.animate(
        [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
        { duration: undoWindow, easing: 'linear', fill: 'forwards' }
      );
      a.onfinish = () => {
        onFuseEnd?.();
        setPhase(settle === 'stay' ? 'settled' : 'idle');
      };
      animRef.current = a;
    });
  };

  const undo = () => {
    if (phase !== 'armed') return;
    animRef.current?.cancel();
    onUndo?.();
    setPhase('idle');
  };

  useEffect(() => () => animRef.current?.cancel(), []);

  return (
    <span
      className={`fuse-button ${className}`.trim()}
      data-phase={phase}
      style={{ '--fb-ink': color, '--fb-bg': background, '--fb-fuse': fuseColor }}
    >
      <button type="button" className="fuse-button__face fuse-button__idle" onClick={arm}>
        {icon ?? <Trash2 className="w-3.5 h-3.5" />}
        <span>{label}</span>
      </button>
      <button type="button" className="fuse-button__face fuse-button__undo" onClick={undo}>
        <Undo2 className="w-3.5 h-3.5" />
        <span>{undoLabel}</span>
        <i ref={lineRef} className="fuse-button__fuse" aria-hidden="true" />
      </button>
      <span className="fuse-button__face fuse-button__settled">
        <Check className="w-3.5 h-3.5 text-emerald-400" />
        <span>{doneLabel}</span>
      </span>
    </span>
  );
}
