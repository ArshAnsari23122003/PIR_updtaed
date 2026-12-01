import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { assets } from '../../assets/assets.js';

// --- TECH TEXT CONSTANTS & HELPERS ---
const LABEL_FONT = '10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const FALLOFF_STEPS = 8;
const SPRING = 320;
const DAMPING = 22;

const approach = (current, target, dt, seconds) => current + (target - current) * (1 - Math.exp(-dt / seconds));

const hexToRgb = hex => {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, c => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgba = (hex, alpha) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const noise = (...values) => {
  let h = 2166136261;
  for (const value of values) {
    h = Math.imul(h ^ (value | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
};

const signed = value => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');

// --- IN-FILE TECH TEXT COMPONENT ---
const TechText = ({
  text = 'print it red',
  fontFamily = '',
  fontWeight = 600,
  fontSize = 150,
  letterSpacing = -0.05,
  color = '#ffffff',
  accentColor = '#ffffff',
  reach = 200,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  lineStyle = 'dashed',
  reveal = 'letter',
  specks = 15,
  selection = true,
  labels = true,
  draggable = true,
  sweep = true,
  speed = 1,
  className = '',
  style
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const settingsRef = useRef(null);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    settingsRef.current = {
      text, fontFamily, fontWeight, fontSize, letterSpacing, color, accentColor,
      reach, softness, dashLength, dashGap, strokeWidth, lineStyle, reveal,
      specks, selection, labels, draggable, sweep, speed
    };
    wakeRef.current();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const scratch = document.createElement('canvas');
    const scratchCtx = scratch.getContext('2d');
    if (!container || !canvas || !ctx || !scratchCtx) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = 1, height = 1, dpr = 1, raf = 0, last = performance.now();
    let visible = true, alive = true, layoutKey = '', requestedFont = '', word = null;
    let glyphs = [], presence = 0, clock = 0, pulse = 0, placed = false, dragging = -1;
    const pointer = { x: 0, y: 0, inside: false }, grab = { x: 0, y: 0 }, lens = { x: 0, y: 0 };
    const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 };

    const refreshFonts = () => { layoutKey = ''; wakeRef.current(); };
    const family = s => s.fontFamily || getComputedStyle(container).fontFamily || 'sans-serif';
    const fontFor = (s, size) => `${s.fontWeight} ${size}px ${family(s)}`;

    const setFont = (target, s, size) => {
      target.font = fontFor(s, size);
      if ('letterSpacing' in target) target.letterSpacing = `${s.letterSpacing * size}px`;
      target.textAlign = 'left'; target.textBaseline = 'alphabetic';
    };

    const sprite = (s, view, glyph, stroke) => {
      const pad = Math.ceil(s.strokeWidth * 2 + 4);
      const left = glyph.box.x1 - pad, top = glyph.box.y1 - pad;
      const w = glyph.box.x2 - glyph.box.x1 + pad * 2, h = glyph.box.y2 - glyph.box.y1 + pad * 2;
      const image = document.createElement('canvas');
      image.width = Math.max(1, Math.ceil(w * dpr)); image.height = Math.max(1, Math.ceil(h * dpr));
      const c = image.getContext('2d');
      if (!c) return { image, left, top };
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      setFont(c, s, view.size);
      if (stroke) {
        c.lineJoin = 'round'; c.lineWidth = s.strokeWidth * 2; c.lineCap = 'butt';
        c.strokeStyle = s.color;
        if (s.lineStyle !== 'solid') c.setLineDash([Math.max(1, s.dashLength), Math.max(1, s.dashGap)]);
        c.strokeText(glyph.char, glyph.x, view.baseline);
        c.setLineDash([]); c.globalCompositeOperation = 'destination-out';
        c.fillStyle = '#000000'; c.fillText(glyph.char, glyph.x, view.baseline);
        c.globalCompositeOperation = 'source-over';
      } else {
        c.fillStyle = s.color; c.fillText(glyph.char, glyph.x, view.baseline);
      }
      return { image, left, top };
    };

    const ensureLayout = s => {
      const key = [s.text, family(s), s.fontWeight, s.fontSize, s.letterSpacing, s.color, s.dashLength, s.dashGap, s.strokeWidth, s.lineStyle, width, height, dpr].join('|');
      if (key === layoutKey && word) return word;
      layoutKey = key;
      const wanted = fontFor(s, 64);
      if (document.fonts && wanted !== requestedFont) {
        requestedFont = wanted; document.fonts.load(wanted, s.text).then(refreshFonts, refreshFonts);
      }
      const probe = scratchCtx; setFont(probe, s, s.fontSize);
      let m = probe.measureText(s.text);
      const fit = Math.min(1, (width * 0.9) / Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, 1), (height * 0.66) / Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 1));
      const size = s.fontSize * fit; setFont(probe, s, size); m = probe.measureText(s.text);
      const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, inkHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const x = (width - inkWidth) / 2 + m.actualBoundingBoxLeft, baseline = (height - inkHeight) / 2 + m.actualBoundingBoxAscent;
      const next = { size, baseline, left: x - m.actualBoundingBoxLeft, right: x + m.actualBoundingBoxRight, top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent };
      word = next;
      const chars = Array.from(s.text), previous = glyphs; glyphs = []; let prefix = '';
      chars.forEach((char, i) => {
        prefix += char; const own = probe.measureText(char); const gx = x + probe.measureText(prefix).width - own.width;
        if (!char.trim()) return;
        const base = { char, x: gx, box: { x1: gx - own.actualBoundingBoxLeft, y1: baseline - own.actualBoundingBoxAscent, x2: gx + own.actualBoundingBoxRight, y2: baseline + own.actualBoundingBoxDescent } };
        const kept = previous[glyphs.length];
        glyphs.push({ ...base, offset: kept?.char === char ? kept.offset : { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, outline: 0, index: i, fill: sprite(s, next, base, false), dashes: sprite(s, next, base, true) });
      });
      dragging = -1; frame.index = -1; return next;
    };

    const glyphAt = (x, y) => {
      if (!word || y < word.top - 24 || y > word.bottom + 24) return -1;
      let best = -1, bestDistance = Infinity;
      glyphs.forEach((glyph, i) => {
        const x1 = glyph.box.x1 + glyph.offset.x, x2 = glyph.box.x2 + glyph.offset.x;
        const d = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
        if (d < bestDistance) { bestDistance = d; best = i; }
      });
      return bestDistance < 28 ? best : -1;
    };

    const falloff = (target, cx, cy, radius, strength, softness) => {
      const inner = Math.min(1, Math.max(0, 1 - softness));
      const gradient = target.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      if (inner > 0.995) {
        gradient.addColorStop(0.995, `rgba(0, 0, 0, ${strength})`); gradient.addColorStop(1, 'rgba(0, 0, 0, 0)'); return gradient;
      }
      for (let i = 0; i <= FALLOFF_STEPS; i++) {
        const t = i / FALLOFF_STEPS, eased = t * t * (3 - 2 * t);
        gradient.addColorStop(inner + (1 - inner) * t, `rgba(0, 0, 0, ${strength * (1 - eased)})`);
      }
      return gradient;
    };

    const blit = (target, art, dx, dy, originX, originY) => {
      target.drawImage(art.image, Math.round((art.left + dx) * dpr - originX), Math.round((art.top + dy) * dpr - originY));
    };

    const drawReveal = s => {
      const radius = s.reach * dpr, cx = lens.x * dpr, cy = lens.y * dpr;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = falloff(ctx, cx, cy, radius, presence, s.softness);
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.globalCompositeOperation = 'source-over';
      const x0 = Math.max(0, Math.floor(cx - radius)), y0 = Math.max(0, Math.floor(cy - radius));
      const x1 = Math.min(canvas.width, Math.ceil(cx + radius)), y1 = Math.min(canvas.height, Math.ceil(cy + radius));
      if (x1 <= x0 || y1 <= y0) return;
      const w = x1 - x0, h = y1 - y0;
      if (scratch.width < w || scratch.height < h) { scratch.width = Math.max(scratch.width, w); scratch.height = Math.max(scratch.height, h); }
      scratchCtx.setTransform(1, 0, 0, 1, 0, 0); scratchCtx.globalCompositeOperation = 'source-over'; scratchCtx.clearRect(0, 0, w, h);
      for (const glyph of glyphs) blit(scratchCtx, glyph.dashes, glyph.offset.x, glyph.offset.y, x0, y0);
      scratchCtx.globalCompositeOperation = 'destination-in';
      scratchCtx.fillStyle = falloff(scratchCtx, cx - x0, cy - y0, radius, 1, s.softness);
      scratchCtx.fillRect(0, 0, w, h);
      scratchCtx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = presence;
      ctx.drawImage(scratch, 0, 0, w, h, x0, y0, w, h); ctx.globalAlpha = 1;
    };

    const crisp = value => (Math.round(value * dpr) + 0.5) / dpr;
    const perimeterPoint = (distance, w, h) => {
      let d = ((distance % (2 * (w + h))) + 2 * (w + h)) % (2 * (w + h));
      if (d < w) return [frame.x1 + d, frame.y1, 0, -1]; d -= w;
      if (d < h) return [frame.x2, frame.y1 + d, 1, 0]; d -= h;
      if (d < w) return [frame.x2 - d, frame.y2, 0, 1]; d -= w;
      return [frame.x1, frame.y2 - d, -1, 0];
    };

    const drawSpecks = (s, a) => {
      const w = frame.x2 - frame.x1, h = frame.y2 - frame.y1;
      if (w < 2 || h < 2) return;
      const perimeter = 2 * (w + h), seed = frame.index + 1, grid = 3;
      for (let k = 0; k < s.specks; k++) {
        const period = 0.5 + noise(seed, k, 11) * 1.2, t = pulse / period + noise(seed, k, 17), cycle = Math.floor(t), life = t - cycle;
        if (life > 0.7) continue;
        const [px, py, nx, ny] = perimeterPoint(noise(seed, k, cycle) * perimeter, w, h);
        const pick = noise(seed, k, cycle, 2);
        const size = pick < 0.46 ? 2 : pick < 0.7 ? 3 : pick < 0.84 ? 5 : pick < 0.94 ? 8 : 11;
        const large = size >= 8, out = (large ? 9 : 4) + Math.floor(noise(seed, k, cycle, 1) * 5) * grid;
        const x = frame.x1 + Math.round((px + nx * out - frame.x1) / grid) * grid, y = frame.y1 + Math.round((py + ny * out - frame.y1) / grid) * grid;
        const tone = noise(seed, k, cycle, 3), blink = life < 0.06 || (life > 0.32 && life < 0.36) ? 0.35 : 1;
        const alpha = a * (large ? 0.3 + 0.4 * tone : 0.3 + 0.6 * tone) * blink;
        const left = Math.round(x - size / 2), top = Math.round(y - size / 2);
        if (tone < 0.26 || (large && tone < 0.78)) {
          ctx.strokeStyle = rgba(s.accentColor, alpha); ctx.strokeRect(left + 0.5, top + 0.5, size, size);
          if (large && tone > 0.5) { ctx.fillStyle = rgba(s.accentColor, alpha); ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
        } else {
          ctx.fillStyle = rgba(s.accentColor, alpha); ctx.fillRect(left, top, size, size);
        }
      }
      for (let j = 0; j < 2; j++) {
        const head = (pulse * 0.42 * s.speed + j * 0.5) * perimeter;
        for (let i = 0; i < 4; i++) {
          const [x, y] = perimeterPoint(head - i * 6, w, h); const size = i === 0 ? 3 : 2;
          ctx.fillStyle = rgba(s.accentColor, a * [0.95, 0.55, 0.32, 0.16][i]);
          ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
        }
      }
    };

    const drawFrame = s => {
      const glyph = glyphs[frame.index];
      if (!glyph || frame.alpha < 0.01) return;
      const a = frame.alpha, x1 = crisp(frame.x1), y1 = crisp(frame.y1), x2 = crisp(frame.x2), y2 = crisp(frame.y2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
      if (moved > 1) {
        const hx = (glyph.box.x1 + glyph.box.x2) / 2, hy = (glyph.box.y1 + glyph.box.y2) / 2;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + glyph.offset.x, hy + glyph.offset.y);
        ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.strokeStyle = rgba(s.accentColor, 0.45 * a); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath(); ctx.rect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4);
        ctx.fillStyle = rgba(s.accentColor, 0.7 * a); ctx.fill();
      }
      ctx.beginPath(); ctx.rect(x1, y1, x2 - x1, y2 - y1); ctx.lineWidth = 1; ctx.strokeStyle = rgba(s.accentColor, 0.5 * a); ctx.stroke();
      ctx.beginPath();
      for (const [cx, cy] of [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]) { ctx.rect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5); }
      ctx.fillStyle = rgba(s.accentColor, 0.95 * a); ctx.fill();
      if (s.specks > 0) { ctx.lineWidth = 1; drawSpecks(s, a); }
      if (!s.labels) return;
      ctx.font = LABEL_FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = rgba(s.accentColor, 0.62 * a);
      const label = moved > 1 ? `${signed(Math.round(glyph.offset.x))}, ${signed(Math.round(-glyph.offset.y))}` : `${glyph.char}  ${Math.round(glyph.box.x2 - glyph.box.x1)} × ${Math.round(glyph.box.y2 - glyph.box.y1)}`;
      ctx.fillText(label, Math.round(frame.x1), Math.round(frame.y1) - 7);
    };

    const tick = now => {
      raf = 0; const s = settingsRef.current; if (!s) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
      const view = ensureLayout(s);
      const sweeping = s.sweep && !reducedMotion && !pointer.inside && dragging < 0;
      if (sweeping) clock += dt * s.speed; pulse += dt;
      let targetX = pointer.x, targetY = pointer.y;
      if (sweeping) { targetX = view.left + (view.right - view.left) * (0.5 - 0.5 * Math.cos(clock * 0.45)); targetY = view.top + (view.bottom - view.top) * (0.45 + 0.1 * Math.sin(clock * 0.8)); }
      const active = pointer.inside || sweeping || dragging >= 0;
      if (active && !placed) { lens.x = targetX; lens.y = targetY; }
      if (active) { const lag = pointer.inside ? 0.05 : 0.22; lens.x = approach(lens.x, targetX, dt, lag); lens.y = approach(lens.y, targetY, dt, lag); }
      placed = active; presence = approach(presence, s.reveal === 'area' && active && dragging < 0 ? 1 : 0, dt, 0.16);
      let moving = false;
      glyphs.forEach((glyph, i) => {
        if (i === dragging) {
          glyph.offset.x = approach(glyph.offset.x, pointer.x - grab.x, dt, 0.03); glyph.offset.y = approach(glyph.offset.y, pointer.y - grab.y, dt, 0.03);
          glyph.velocity.x = 0; glyph.velocity.y = 0; moving = true; return;
        }
        const { offset, velocity } = glyph;
        if (Math.abs(offset.x) < 0.05 && Math.abs(offset.y) < 0.05 && Math.hypot(velocity.x, velocity.y) < 0.5) { offset.x = 0; offset.y = 0; velocity.x = 0; velocity.y = 0; return; }
        velocity.x += (-SPRING * offset.x - DAMPING * velocity.x) * dt; velocity.y += (-SPRING * offset.y - DAMPING * velocity.y) * dt;
        offset.x += velocity.x * dt; offset.y += velocity.y * dt; moving = true;
      });
      const focus = dragging >= 0 ? dragging : active ? glyphAt(lens.x, lens.y) : -1;
      if (focus >= 0 && s.selection) {
        const glyph = glyphs[focus], bx1 = glyph.box.x1 + glyph.offset.x - 6, by1 = glyph.box.y1 + glyph.offset.y - 6, bx2 = glyph.box.x2 + glyph.offset.x + 6, by2 = glyph.box.y2 + glyph.offset.y + 6;
        if (frame.index < 0 || frame.alpha < 0.02) { frame.x1 = bx1; frame.y1 = by1; frame.x2 = bx2; frame.y2 = by2; }
        const glide = focus === dragging ? 0.02 : 0.08;
        frame.x1 = approach(frame.x1, bx1, dt, glide); frame.y1 = approach(frame.y1, by1, dt, glide); frame.x2 = approach(frame.x2, bx2, dt, glide); frame.y2 = approach(frame.y2, by2, dt, glide); frame.index = focus;
      }
      frame.alpha = approach(frame.alpha, focus >= 0 && s.selection ? 1 : 0, dt, 0.1);
      glyphs.forEach((glyph, i) => {
        const target = s.reveal === 'letter' && i === focus && i !== dragging ? 1 : 0;
        glyph.outline = approach(glyph.outline, target, dt, 0.09);
        if (Math.abs(glyph.outline - target) > 0.002) moving = true; else glyph.outline = target;
      });
      if (s.draggable) container.style.cursor = dragging >= 0 ? 'grabbing' : focus >= 0 && pointer.inside ? 'grab' : '';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const glyph of glyphs) {
        const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
        if (moved > 1) { ctx.globalAlpha = Math.min(1, moved / 24) * 0.55; blit(ctx, glyph.dashes, 0, 0, 0, 0); ctx.globalAlpha = 1; }
      }
      for (const glyph of glyphs) {
        if (glyph.outline < 0.999) { ctx.globalAlpha = 1 - glyph.outline; blit(ctx, glyph.fill, glyph.offset.x, glyph.offset.y, 0, 0); }
        if (glyph.outline > 0.001) { ctx.globalAlpha = glyph.outline; blit(ctx, glyph.dashes, glyph.offset.x, glyph.offset.y, 0, 0); }
        ctx.globalAlpha = 1;
      }
      if (presence > 0.001) drawReveal(s);
      drawFrame(s);
      const settling = moving || Math.abs(presence - (s.reveal === 'area' && active && dragging < 0 ? 1 : 0)) > 0.002 || (frame.alpha > 0.01 && frame.alpha < 0.99);
      if ((active || settling) && visible && alive) raf = requestAnimationFrame(tick);
    };

    const wake = () => { if (raf || !visible || !alive) return; last = performance.now(); raf = requestAnimationFrame(tick); };
    wakeRef.current = wake;
    const resize = () => {
      width = Math.max(1, container.clientWidth); height = Math.max(1, container.clientHeight); dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); layoutKey = ''; wake();
    };

    const locate = e => { const rect = container.getBoundingClientRect(); pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top; };
    const onMove = e => { locate(e); pointer.inside = true; wake(); };
    const onLeave = () => { if (dragging >= 0) return; pointer.inside = false; wake(); };
    const onDown = e => {
      locate(e); pointer.inside = true; const s = settingsRef.current;
      if (s?.draggable && (e.pointerType !== 'mouse' || e.button === 0)) {
        const index = glyphAt(pointer.x, pointer.y);
        if (index >= 0) { dragging = index; grab.x = pointer.x - glyphs[index].offset.x; grab.y = pointer.y - glyphs[index].offset.y; container.setPointerCapture?.(e.pointerId); }
      }
      wake();
    };
    const onUp = e => {
      if (dragging >= 0) {
        dragging = -1; container.releasePointerCapture?.(e.pointerId);
        const rect = container.getBoundingClientRect(); pointer.inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      }
      wake();
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerenter', onMove, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });
    container.addEventListener('pointerup', onUp, { passive: true });
    container.addEventListener('pointercancel', onUp, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    intersectionObserver.observe(container);
    if (document.fonts) document.fonts.ready.then(refreshFonts, refreshFonts);
    resize();

    return () => {
      alive = false; cancelAnimationFrame(raf); wakeRef.current = () => {}; resizeObserver.disconnect(); intersectionObserver.disconnect();
      container.removeEventListener('pointermove', onMove); container.removeEventListener('pointerenter', onMove);
      container.removeEventListener('pointerdown', onDown); container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp); container.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full h-full touch-pan-y select-none ${className}`.trim()} style={style} role="img" aria-label={text}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

// --- FOOTER COMPONENT ---
const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail("");
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="w-full bg-[#0A0A0A] text-white pt-16 pb-6 px-6 md:px-12 font-sans border-t border-zinc-800 relative overflow-hidden">
      
      {/* Background Subtle Printing Registration Crosses */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex justify-between px-10 items-center">
        <span className="text-6xl font-mono">+</span>
        <span className="text-6xl font-mono">+</span>
      </div>

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Upper Grid: Link Columns + Newsletter Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Sitemap Columns (8 cols) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full text-[11px] tracking-wider font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800 uppercase">
                Navigation
              </span>
              <ul className="space-y-2.5 text-sm text-zinc-400 font-medium">
                <li>
                  <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    Our Products
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/get-quote" className="hover:text-white transition-colors">
                    Corporate & Bulk Orders
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full text-[11px] tracking-wider font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800 uppercase">
                Categories
              </span>
              <ul className="space-y-2.5 text-sm text-zinc-400 font-medium">
                <li>
                  <Link to="/products?category=Business%20%26%20Stationery" className="hover:text-white transition-colors">
                    Business & Stationery
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Marketing%20%26%20Signage" className="hover:text-white transition-colors">
                    Marketing & Signage
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Signage%20%26%20Branding" className="hover:text-white transition-colors">
                    Signage & Branding
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Rigid%20%26%20Packaging" className="hover:text-white transition-colors">
                    Rigid & Packaging
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Cards%20%26%20Invitations" className="hover:text-white transition-colors">
                    Cards & Invitations
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full text-[11px] tracking-wider font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800 uppercase">
                Contact
              </span>
              <div className="space-y-3 text-sm text-zinc-400">
                <a href="mailto:info@printitred.com" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 text-[#D4020B] shrink-0" />
                  <span>info@printitred.com</span>
                </a>
                <a href="tel:+919179107299" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-[#D4020B] shrink-0" />
                  <span>+91 91791 07299</span>
                </a>
                <a
                  href="https://maps.google.com/?q=LG-6+Balaji+Tower,+Khajuri+Bazar,+Indore,+Madhya+Pradesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#D4020B] shrink-0 mt-0.5" />
                  <span>LG-6 Balaji Tower, Khajuri Bazar, Indore, M.P.</span>
                </a>
              </div>
            </div>
          </div>

          {/* Newsletter Box with Standard Input (4 cols) */}
          <div className="lg:col-span-4 bg-[#121212] border border-zinc-800/80 p-6 rounded-3xl space-y-5 flex flex-col items-start">
            <h3 className="text-base font-bold text-white tracking-wide lowercase">
              stay connected with print it red
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Get direct updates on premium prints, rigid box packaging showcases, and custom orders from print it red.
            </p>
            
            <form onSubmit={handleSubmit} className="w-full pt-1">
              <div className="flex items-center justify-between w-full bg-[#1A1A1E] border border-zinc-800/80 rounded-2xl p-2 gap-2 focus-within:border-[#D4020B] transition-colors">
                <div className="flex items-center gap-2.5 flex-1 pl-2 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-[#D4020B] flex items-center justify-center text-white shrink-0 shadow-md">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-white text-xs font-medium tracking-wide placeholder-zinc-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-[#D4020B] hover:bg-[#b00108] text-white text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95 shrink-0 uppercase shadow-lg cursor-pointer"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            {subscribed && (
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Subscribed to print it red updates!</span>
              </div>
            )}
          </div>
        </div>

        {/* Social Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-zinc-800/60">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <img
              src={assets.logo}
              alt={assets.logoAlt || "print it red"}
              className="h-8 w-auto object-contain brightness-0 invert"
            />
            <span className="text-xs text-zinc-400 font-medium lowercase">
              print it red — every print, made with junoon.
            </span>
          </Link>

          <div className="flex items-center gap-3 bg-zinc-900/80 border border-zinc-800 px-4 py-2 rounded-full">
            <span className="text-xs font-semibold text-zinc-400">Follow us</span>
            <div className="flex items-center space-x-2.5">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="text-zinc-400 hover:text-white transition-colors">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-zinc-400 hover:text-white transition-colors">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="text-zinc-400 hover:text-white transition-colors">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
            </div>
          </div>
        </div>

        {/* REACT BITS TECH TEXT INTEGRATION */}
        <div className="pt-10 pb-6 border-t border-zinc-800/80 flex flex-col items-center justify-center text-center">
          
          <div className="w-full h-[250px] md:h-[400px] relative">
            <TechText
              text="print it red"
              fontWeight={900}
              fontSize={180}
              color="#ffffff"
              accentColor="#D4020B"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
            />
          </div>
          
          <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 mt-4 font-mono relative z-20">
            INTERACTIVE VECTOR TYPOGRAPHY
          </p>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 pt-4 font-medium border-t border-zinc-900">
          <p className="lowercase">© 2026 print it red</p>
          <div className="flex items-center space-x-6 tracking-wider">
            <Link to="/about" className="hover:text-zinc-300 transition-colors">ABOUT</Link>
            <Link to="/get-quote" className="hover:text-zinc-300 transition-colors">GET QUOTE</Link>
            <Link to="/products" className="hover:text-zinc-300 transition-colors">CATALOG</Link>
            <Link to="/contact" className="hover:text-zinc-300 transition-colors">CONTACT</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;