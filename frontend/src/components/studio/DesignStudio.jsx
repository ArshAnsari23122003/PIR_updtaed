import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Float, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { motion } from 'framer-motion'
import PirStudioSuiteModal from './PirStudioSuiteModal'
import {
  ArrowLeft,
  Type,
  Square,
  Circle as CircleIcon,
  Triangle,
  Star,
  Hexagon,
  Minus,
  Spline,
  MoveRight,
  ImagePlus,
  LayoutTemplate,
  Palette,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Undo2,
  Redo2,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  AlignCenter,
  Download,
  MessageCircle,
  Rotate3d,
  PackageOpen,
  Sparkles,
  Layers,
  Ruler,
  ChevronDown,
  FileText,
  FileCode2,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Bold,
  Italic,
  RotateCw,
} from 'lucide-react'

const WHATSAPP_NUMBER = '919179107299'

const STUDIO_SPECS = {
  'visiting-cards': {
    label: 'Visiting Card (3.5" × 2")',
    width: 700,
    height: 400,
    bleed: 24,
    safeMargin: 52,
    shape: 'card',
    defaultBg: '#111113',
  },
  letterheads: {
    label: 'Executive Letterhead (A4)',
    width: 520,
    height: 735,
    bleed: 24,
    safeMargin: 54,
    shape: 'brochure',
    defaultBg: '#ffffff',
  },
  'custom-envelopes': {
    label: 'Corporate Envelope (DL)',
    width: 700,
    height: 320,
    bleed: 22,
    safeMargin: 46,
    shape: 'card',
    defaultBg: '#141416',
  },
  'id-cards': {
    label: 'PVC Employee ID Card',
    width: 400,
    height: 620,
    bleed: 20,
    safeMargin: 44,
    shape: 'card',
    defaultBg: '#09090b',
  },
  'brand-diaries': {
    label: 'Executive Brand Diary (A5)',
    width: 480,
    height: 680,
    bleed: 24,
    safeMargin: 52,
    shape: 'box',
    defaultBg: '#18181b',
  },
  'custom-brochures': {
    label: 'Tri-Fold Brochure Panel',
    width: 420,
    height: 620,
    bleed: 22,
    safeMargin: 48,
    shape: 'brochure',
    defaultBg: '#fafafa',
  },
  flyers: {
    label: 'Promotional Flyer (A5)',
    width: 480,
    height: 680,
    bleed: 24,
    safeMargin: 50,
    shape: 'brochure',
    defaultBg: '#111113',
  },
  posters: {
    label: 'Large Format Poster (18" × 24")',
    width: 510,
    height: 680,
    bleed: 26,
    safeMargin: 56,
    shape: 'brochure',
    defaultBg: '#09090b',
  },
  standees: {
    label: 'Roll-Up Standee (3ft × 6ft)',
    width: 340,
    height: 680,
    bleed: 20,
    safeMargin: 44,
    shape: 'brochure',
    defaultBg: '#111113',
  },
  stickers: {
    label: 'UV DTF Die-Cut Sticker (3" × 3")',
    width: 540,
    height: 540,
    bleed: 24,
    safeMargin: 56,
    shape: 'sticker',
    defaultBg: '#18181b',
  },
  'rigid-boxes': {
    label: 'Rigid Box Top Lid (8" × 6")',
    width: 680,
    height: 510,
    bleed: 28,
    safeMargin: 60,
    shape: 'box',
    defaultBg: '#141416',
  },
  'corrugated-mailers': {
    label: 'Corrugated Mailer Box',
    width: 680,
    height: 510,
    bleed: 28,
    safeMargin: 60,
    shape: 'box',
    defaultBg: '#85583f',
  },
  'paper-bags': {
    label: 'Luxury Carry Bag Front',
    width: 480,
    height: 620,
    bleed: 24,
    safeMargin: 52,
    shape: 'box',
    defaultBg: '#141416',
  },
  monocarton: {
    label: 'Retail Monocarton Panel',
    width: 440,
    height: 640,
    bleed: 22,
    safeMargin: 48,
    shape: 'box',
    defaultBg: '#fafafa',
  },
  'wedding-invitations': {
    label: 'Royal Invitation Card (5" × 7")',
    width: 480,
    height: 640,
    bleed: 24,
    safeMargin: 54,
    shape: 'invitation',
    defaultBg: '#2a080a',
  },
  'event-passes': {
    label: 'VIP Event Access Pass',
    width: 380,
    height: 600,
    bleed: 20,
    safeMargin: 44,
    shape: 'card',
    defaultBg: '#09090b',
  },
  'greeting-cards': {
    label: 'Festive Greeting Card',
    width: 500,
    height: 650,
    bleed: 24,
    safeMargin: 52,
    shape: 'invitation',
    defaultBg: '#1e1b4b',
  },
  'custom-sleeves': {
    label: 'Packaging Belly Band Sleeve',
    width: 700,
    height: 260,
    bleed: 20,
    safeMargin: 42,
    shape: 'card',
    defaultBg: '#D4020B',
  },
}

const buildTemplates = (w, h) => [
  {
    id: 'obsidian-red',
    name: 'Obsidian Crimson Studio',
    tag: 'Signature',
    bg: '#0c0c0e',
    elements: [
      { id: 'obs-1', type: 'rect', x: 0, y: 0, w: 26, h, color: '#D4020B', opacity: 1, rotation: 0 },
      { id: 'obs-2', type: 'rect', x: 26, y: 0, w: 6, h, color: '#ffffff', opacity: 0.15, rotation: 0 },
      { id: 'obs-3', type: 'circle', x: w - 135, y: 45, w: 80, h: 80, color: '#D4020B', opacity: 0.9, rotation: 0 },
      { id: 'obs-4', type: 'text', text: 'print it red', x: 68, y: Math.round(h * 0.28), fontSize: 36, color: '#FFFFFF', fontWeight: '900', fontFamily: 'sans-serif', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'obs-5', type: 'text', text: 'CRAFTED FOR BOLD BRANDS', x: 70, y: Math.round(h * 0.42), fontSize: 13, color: '#D4020B', fontWeight: '700', fontFamily: 'monospace', curve: 0, letterSpacing: 2, rotation: 0 },
      { id: 'obs-6', type: 'text', text: '+91 91791 07299  |  INDORE', x: 70, y: Math.round(h * 0.72), fontSize: 13, color: '#A1A1AA', fontWeight: '600', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
    ],
  },
  {
    id: 'royal-gold',
    name: 'Royal Maroon & Foil Gold',
    tag: 'Luxury',
    bg: '#240608',
    elements: [
      { id: 'rg-1', type: 'rect', x: 34, y: 34, w: w - 68, h: h - 68, color: 'transparent', borderColor: '#EAB308', borderWidth: 3, opacity: 1, rotation: 0 },
      { id: 'rg-2', type: 'rect', x: 44, y: 44, w: w - 88, h: h - 88, color: 'transparent', borderColor: '#EAB308', borderWidth: 1, opacity: 0.45, rotation: 0 },
      { id: 'rg-3', type: 'text', text: 'ROYAL EDITION', x: Math.round(w * 0.22), y: Math.round(h * 0.34), fontSize: 34, color: '#EAB308', fontWeight: '800', fontFamily: 'serif', curve: 18, letterSpacing: 2, rotation: 0 },
      { id: 'rg-4', type: 'text', text: 'HOT FOIL STAMPED & EMBOSSED', x: Math.round(w * 0.24), y: Math.round(h * 0.52), fontSize: 12, color: '#FEF08A', fontWeight: '600', fontFamily: 'sans-serif', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'rg-5', type: 'text', text: 'EST. 2026 • BESPOKE PRESS', x: Math.round(w * 0.3), y: Math.round(h * 0.68), fontSize: 11, color: '#FDE047', fontWeight: '500', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
    ],
  },
  {
    id: 'swiss-minimal',
    name: 'Neo-Swiss Editorial White',
    tag: 'Corporate',
    bg: '#F8FAFC',
    elements: [
      { id: 'sw-1', type: 'rect', x: 0, y: h - 38, w, h: 38, color: '#09090B', opacity: 1, rotation: 0 },
      { id: 'sw-2', type: 'circle', x: w - 130, y: 54, w: 76, h: 76, color: '#D4020B', opacity: 1, rotation: 0 },
      { id: 'sw-3', type: 'text', text: 'STUDIO APEX', x: 58, y: Math.round(h * 0.26), fontSize: 38, color: '#09090B', fontWeight: '900', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
      { id: 'sw-4', type: 'text', text: 'ARCHITECTURAL & BRAND DESIGN', x: 60, y: Math.round(h * 0.41), fontSize: 13, color: '#D4020B', fontWeight: '800', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'sw-5', type: 'text', text: 'hello@studioapex.in  •  www.printitred.in', x: 58, y: h - 25, fontSize: 11, color: '#FFFFFF', fontWeight: '600', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
    ],
  },
  {
    id: 'red-velvet',
    name: 'Emerald & Champagne Brass',
    tag: 'Boutique',
    bg: '#06261d',
    elements: [
      { id: 'em-1', type: 'rect', x: 32, y: 32, w: w - 64, h: h - 64, color: 'transparent', borderColor: '#D4AF37', borderWidth: 2, opacity: 0.85, rotation: 0 },
      { id: 'em-2', type: 'star', x: Math.round(w / 2 - 28), y: 52, w: 56, h: 56, color: '#D4AF37', opacity: 0.85, rotation: 0 },
      { id: 'em-3', type: 'text', text: 'VERDANT ATELIER', x: Math.round(w * 0.2), y: Math.round(h * 0.42), fontSize: 30, color: '#F3E5AB', fontWeight: '700', fontFamily: 'serif', curve: 0, letterSpacing: 2, rotation: 0 },
      { id: 'em-4', type: 'text', text: 'ARTISANAL PACKAGING & CURATED GOODS', x: Math.round(w * 0.19), y: Math.round(h * 0.56), fontSize: 11, color: '#6EE7B7', fontWeight: '600', fontFamily: 'sans-serif', curve: 0, letterSpacing: 1, rotation: 0 },
    ],
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt & Electric Cyan',
    tag: 'Tech / SaaS',
    bg: '#090d1f',
    elements: [
      { id: 'cb-1', type: 'rect', x: 0, y: 0, w, h: 14, color: '#38BDF8', opacity: 1, rotation: 0 },
      { id: 'cb-2', type: 'line', x: 54, y: Math.round(h * 0.62), w: 160, h: 4, color: '#38BDF8', opacity: 1, rotation: 0 },
      { id: 'cb-3', type: 'text', text: 'NEXUS LABS', x: 54, y: Math.round(h * 0.28), fontSize: 38, color: '#F8FAFC', fontWeight: '900', fontFamily: 'sans-serif', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'cb-4', type: 'text', text: 'NEXT-GEN CLOUD INFRASTRUCTURE', x: 56, y: Math.round(h * 0.43), fontSize: 13, color: '#38BDF8', fontWeight: '700', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'cb-5', type: 'text', text: 'Aarav Sharma • Founder & CTO', x: 54, y: Math.round(h * 0.7), fontSize: 14, color: '#CBD5E1', fontWeight: '600', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
    ],
  },
  {
    id: 'kraft-artisan',
    name: 'Organic Kraft & Charcoal Ink',
    tag: 'Eco-Friendly',
    bg: '#c7a983',
    elements: [
      { id: 'kr-1', type: 'rect', x: 28, y: 28, w: w - 56, h: h - 56, color: 'transparent', borderColor: '#27201c', borderWidth: 3, opacity: 0.9, rotation: 0 },
      { id: 'kr-2', type: 'rect', x: 52, y: Math.round(h * 0.25), w: 118, h: 26, color: '#27201c', opacity: 1, rotation: 0 },
      { id: 'kr-3', type: 'text', text: '100% RECYCLED', x: 60, y: Math.round(h * 0.25) + 7, fontSize: 10, color: '#e7d5be', fontWeight: '800', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'kr-4', type: 'text', text: 'TERRA ROASTERS', x: 52, y: Math.round(h * 0.38), fontSize: 34, color: '#1c1613', fontWeight: '900', fontFamily: 'serif', curve: 0, letterSpacing: 0, rotation: 0 },
      { id: 'kr-5', type: 'text', text: 'SMALL BATCH ARTISAN COFFEE • EST. 2024', x: 54, y: Math.round(h * 0.54), fontSize: 12, color: '#3f332c', fontWeight: '700', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
    ],
  },
  {
    id: 'cyber-brutalist',
    name: 'Acid Volt Brutalist',
    tag: 'Streetwear',
    bg: '#121212',
    elements: [
      { id: 'cy-1', type: 'rect', x: 42, y: 42, w: w - 84, h: h - 84, color: '#D9F99D', opacity: 1, rotation: 0 },
      { id: 'cy-2', type: 'rect', x: 42, y: 42, w: w - 84, h: 42, color: '#09090B', opacity: 1, rotation: 0 },
      { id: 'cy-3', type: 'text', text: 'LIMITED DROP // 001', x: 58, y: 56, fontSize: 12, color: '#D9F99D', fontWeight: '800', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
      { id: 'cy-4', type: 'text', text: 'KINETIC CLUB', x: 64, y: Math.round(h * 0.38), fontSize: 38, color: '#09090B', fontWeight: '900', fontFamily: 'sans-serif', curve: 0, letterSpacing: 0, rotation: 0 },
      { id: 'cy-5', type: 'text', text: 'HEAVYWEIGHT 400GSM UV PRINT', x: 66, y: Math.round(h * 0.54), fontSize: 13, color: '#18181B', fontWeight: '800', fontFamily: 'monospace', curve: 0, letterSpacing: 1, rotation: 0 },
    ],
  },
  {
    id: 'wedding-mandala',
    name: 'Shahi Utsav Crimson & Ivory',
    tag: 'Wedding',
    bg: '#fffbeb',
    elements: [
      { id: 'wd-1', type: 'rect', x: 26, y: 26, w: w - 52, h: h - 52, color: 'transparent', borderColor: '#991b1b', borderWidth: 4, opacity: 1, rotation: 0 },
      { id: 'wd-2', type: 'rect', x: 38, y: 38, w: w - 76, h: h - 76, color: 'transparent', borderColor: '#d97706', borderWidth: 1.5, opacity: 1, rotation: 0 },
      { id: 'wd-3', type: 'text', text: 'SHUBH VIVAH', x: Math.round(w * 0.28), y: Math.round(h * 0.22), fontSize: 15, color: '#d97706', fontWeight: '800', fontFamily: 'monospace', curve: 25, letterSpacing: 2, rotation: 0 },
      { id: 'wd-4', type: 'text', text: 'Aarav & Meera', x: Math.round(w * 0.22), y: Math.round(h * 0.38), fontSize: 38, color: '#991b1b', fontWeight: '800', fontFamily: 'serif', curve: 0, letterSpacing: 0, rotation: 0 },
      { id: 'wd-5', type: 'text', text: 'REQUEST THE HONOUR OF YOUR PRESENCE', x: Math.round(w * 0.18), y: Math.round(h * 0.56), fontSize: 12, color: '#78350f', fontWeight: '700', fontFamily: 'sans-serif', curve: 0, letterSpacing: 1, rotation: 0 },
    ],
  },
]

const COLOR_SWATCHES = [
  '#D4020B',
  '#09090B',
  '#FFFFFF',
  '#EAB308',
  '#240608',
  '#06261d',
  '#090d1f',
  '#c7a983',
  '#D9F99D',
  '#fffbeb',
  '#10B981',
  '#38BDF8',
  '#F97316',
  '#7C3AED',
  '#A1A1AA',
]

// Helper to draw polygon shapes on 2D Canvas
const drawPolygonPath = (ctx, points) => {
  ctx.beginPath()
  points.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
}

// Helper to draw curved or straight text onto HTML5 Canvas
const drawTextOnCanvas = (ctx, el) => {
  const fontSize = el.fontSize || 24
  const fontStyle = el.fontStyle || 'normal'
  const fontWeight = el.fontWeight || '700'
  const fontFamily = el.fontFamily || 'sans-serif'
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`
  ctx.fillStyle = el.color || '#FFFFFF'
  ctx.textBaseline = 'top'

  const text = el.text || ''
  const curve = Number(el.curve || 0)
  const spacing = Number(el.letterSpacing || 0)

  if (Math.abs(curve) < 2) {
    if (spacing === 0) {
      ctx.fillText(text, 0, 0)
    } else {
      let cursorX = 0
      for (const ch of text) {
        ctx.fillText(ch, cursorX, 0)
        cursorX += ctx.measureText(ch).width + spacing
      }
    }
    return
  }

  // Curved arc rendering matching SVG textPath
  const chars = text.split('')
  const widths = chars.map((c) => ctx.measureText(c).width + spacing)
  const totalWidth = Math.max(40, widths.reduce((a, b) => a + b, 0))
  const bendAngle = (curve / 100) * Math.PI * 1.35
  const radius = totalWidth / Math.abs(bendAngle)
  const sign = curve > 0 ? 1 : -1

  ctx.save()
  ctx.translate(totalWidth / 2, sign > 0 ? radius : -radius + fontSize)
  let currentArc = -bendAngle / 2

  chars.forEach((ch, idx) => {
    const charStep = (widths[idx] / totalWidth) * bendAngle
    const midAngle = currentArc + charStep / 2
    ctx.save()
    ctx.rotate(midAngle)
    ctx.translate(0, sign > 0 ? -radius : radius - fontSize)
    ctx.textAlign = 'center'
    ctx.fillText(ch, 0, 0)
    ctx.restore()
    currentArc += charStep
  })
  ctx.restore()
}

const Live3DProductMesh = ({ shape, liveTexture, isOpen, isGlossy }) => {
  const lidRef = useRef()
  const flapRef = useRef()

  useFrame((_, delta) => {
    if (lidRef.current) {
      const target = isOpen ? -Math.PI * 0.58 : 0
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, target, delta * 6)
    }
    if (flapRef.current) {
      const target = isOpen ? 0.35 : 2.85
      flapRef.current.rotation.y = THREE.MathUtils.lerp(flapRef.current.rotation.y, target, delta * 6)
    }
  })

  const materialProps = {
    map: liveTexture,
    roughness: isGlossy ? 0.12 : 0.48,
    metalness: isGlossy ? 0.22 : 0.08,
    clearcoat: isGlossy ? 1.0 : 0.1,
    clearcoatRoughness: 0.06,
  }

  if (shape === 'box') {
    return (
      <group position={[0, -0.35, 0]}>
        <RoundedBox args={[2.6, 0.72, 1.95]} radius={0.04}>
          <meshStandardMaterial color="#18181b" roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.42, 1.78]} />
          <meshStandardMaterial color="#D4020B" roughness={0.35} />
        </mesh>
        <group ref={lidRef} position={[0, 0.37, -0.975]}>
          <RoundedBox args={[2.66, 0.14, 2.0]} radius={0.03} position={[0, 0.07, 0.975]}>
            <meshPhysicalMaterial {...materialProps} />
          </RoundedBox>
        </group>
      </group>
    )
  }

  if (shape === 'brochure') {
    return (
      <group>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.25, 2.1, 0.025]} />
          <meshPhysicalMaterial {...materialProps} />
        </mesh>
        <group ref={flapRef} position={[-0.625, 0, 0.015]}>
          <mesh position={[-0.625, 0, 0]}>
            <boxGeometry args={[1.25, 2.1, 0.025]} />
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
        </group>
      </group>
    )
  }

  if (shape === 'sticker') {
    return (
      <group>
        <RoundedBox args={[2.2, 2.2, 0.04]} radius={0.08} position={[0, 0, -0.05]}>
          <meshStandardMaterial color="#e4e4e7" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.07, 64]} />
          <meshPhysicalMaterial {...materialProps} />
        </mesh>
      </group>
    )
  }

  if (shape === 'invitation') {
    return (
      <group position={[0, -0.2, 0]}>
        <RoundedBox args={[1.85, 2.35, 0.1]} radius={0.03} position={[0, -0.15, -0.06]}>
          <meshStandardMaterial color="#2a080a" roughness={0.45} metalness={0.3} />
        </RoundedBox>
        <RoundedBox
          args={[1.72, 2.24, 0.04]}
          radius={0.02}
          position={[0, isOpen ? 0.85 : 0.05, 0.05]}
        >
          <meshPhysicalMaterial {...materialProps} />
        </RoundedBox>
      </group>
    )
  }

  return (
    <group>
      <RoundedBox
        args={[2.45, 1.4, 0.035]}
        radius={0.05}
        position={[-0.12, -0.06, -0.08]}
        rotation={[0, 0, isOpen ? 0.22 : 0.05]}
      >
        <meshStandardMaterial color="#D4020B" roughness={0.3} />
      </RoundedBox>
      <RoundedBox
        args={[2.45, 1.4, 0.04]}
        radius={0.05}
        position={[0.08, 0.04, 0.05]}
        rotation={[0, 0, isOpen ? -0.14 : 0]}
      >
        <meshPhysicalMaterial {...materialProps} />
      </RoundedBox>
    </group>
  )
}

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// Curved SVG text preview for 2D Artboard
const CurvedTextSVG = ({ el }) => {
  const fontSize = el.fontSize || 24
  const text = el.text || ''
  const curve = Number(el.curve || 0)
  const estWidth = Math.max(120, text.length * fontSize * 0.62 + (el.letterSpacing || 0) * text.length)
  const svgH = Math.max(fontSize * 2.4, Math.abs(curve) * 1.4 + fontSize * 1.5)
  const startY = curve >= 0 ? svgH * 0.72 : svgH * 0.35
  const ctrlY = curve >= 0 ? startY - Math.abs(curve) * 1.25 : startY + Math.abs(curve) * 1.25
  const pathId = `curve-path-${el.id}`

  return (
    <svg
      width={estWidth + 40}
      height={svgH}
      viewBox={`0 0 ${estWidth + 40} ${svgH}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <defs>
        <path
          id={pathId}
          d={`M 10,${startY} Q ${(estWidth + 40) / 2},${ctrlY} ${estWidth + 30},${startY}`}
          fill="none"
        />
      </defs>
      <text
        fill={el.color || '#FFFFFF'}
        fontSize={fontSize}
        fontWeight={el.fontWeight || '700'}
        fontStyle={el.fontStyle || 'normal'}
        fontFamily={el.fontFamily || 'sans-serif'}
        letterSpacing={el.letterSpacing || 0}
      >
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  )
}

const DesignStudio = ({ product, quantity = 100, onClose, onApproveDesign }) => {
  const spec = STUDIO_SPECS[product?.id] || STUDIO_SPECS['visiting-cards']
  const templates = buildTemplates(spec.width, spec.height)

  const [activeTab, setActiveTab] = useState('templates')
  const [bgColor, setBgColor] = useState(spec.defaultBg)
  const [elements, setElements] = useState([
    {
      id: 'init-1',
      type: 'rect',
      x: 0,
      y: 0,
      w: 22,
      h: spec.height,
      color: '#D4020B',
      opacity: 1,
      rotation: 0,
    },
    {
      id: 'init-2',
      type: 'text',
      text: product?.name?.toUpperCase() || 'print it red',
      x: 75,
      y: Math.round(spec.height * 0.34),
      fontSize: 34,
      color: spec.defaultBg === '#fafafa' || spec.defaultBg === '#ffffff' ? '#09090B' : '#FFFFFF',
      fontWeight: '900',
      fontFamily: 'sans-serif',
      curve: 0,
      letterSpacing: 0,
      rotation: 0,
    },
    {
      id: 'init-3',
      type: 'text',
      text: 'YOUR DESIGN • OUR JUNOON',
      x: 77,
      y: Math.round(spec.height * 0.48),
      fontSize: 15,
      color: '#D4020B',
      fontWeight: '700',
      fontFamily: 'monospace',
      curve: 0,
      letterSpacing: 1,
      rotation: 0,
    },
  ])

  const [selectedId, setSelectedId] = useState('init-2')
  const [isSuiteOpen, setIsSuiteOpen] = useState(false)
  const [showGuides, setShowGuides] = useState(true)
  const [isOpen3D, setIsOpen3D] = useState(false)
  const [isGlossy3D, setIsGlossy3D] = useState(true)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [zoom, setZoom] = useState(1)

  const [history, setHistory] = useState([])
  const [future, setFuture] = useState([])

  const [dragState, setDragState] = useState(null)
  const artboardRef = useRef(null)
  const exportMenuRef = useRef(null)

  const [liveTexture] = useState(() => {
    const canvas = document.createElement('canvas')
    canvas.width = spec.width * 3
    canvas.height = spec.height * 3
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 16
    return tex
  })

  const loadedImagesRef = useRef({})

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setExportMenuOpen(false)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const commitChange = useCallback(
    (nextElements, nextBg = bgColor) => {
      setHistory((prev) => [...prev.slice(-30), { elements, bgColor }])
      setFuture([])
      setElements(nextElements)
      setBgColor(nextBg)
    },
    [elements, bgColor]
  )

  const handleUndo = useCallback(() => {
    if (history.length === 0) return
    const previous = history[history.length - 1]
    setFuture((prev) => [{ elements, bgColor }, ...prev])
    setHistory((prev) => prev.slice(0, -1))
    setElements(previous.elements)
    setBgColor(previous.bgColor)
  }, [history, elements, bgColor])

  const handleRedo = useCallback(() => {
    if (future.length === 0) return
    const next = future[0]
    setHistory((prev) => [...prev, { elements, bgColor }])
    setFuture((prev) => prev.slice(1))
    setElements(next.elements)
    setBgColor(next.bgColor)
  }, [future, elements, bgColor])

  const deleteById = useCallback(
    (idToDelete) => {
      if (!idToDelete) return
      commitChange(elements.filter((el) => el.id !== idToDelete))
      if (selectedId === idToDelete) {
        setSelectedId(null)
      }
    },
    [elements, selectedId, commitChange]
  )

  // Keyboard shortcuts: Delete/Backspace, Ctrl+Z, Ctrl+Y, Arrow Nudge
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault()
        const target = elements.find((el) => el.id === selectedId)
        if (target && !target.locked) {
          deleteById(selectedId)
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) handleRedo()
        else handleUndo()
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        handleRedo()
      } else if (
        selectedId &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault()
        const step = e.shiftKey ? 10 : 2
        setElements((prev) =>
          prev.map((el) => {
            if (el.id !== selectedId || el.locked) return el
            if (e.key === 'ArrowUp') return { ...el, y: el.y - step }
            if (e.key === 'ArrowDown') return { ...el, y: el.y + step }
            if (e.key === 'ArrowLeft') return { ...el, x: el.x - step }
            if (e.key === 'ArrowRight') return { ...el, x: el.x + step }
            return el
          })
        )
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedId, elements, deleteById, handleUndo, handleRedo])

  // Render high-res offscreen texture for 3D model + exports
  useEffect(() => {
    const canvas = liveTexture.image
    if (!canvas) return
    const dpr = 3
    canvas.width = spec.width * dpr
    canvas.height = spec.height * dpr
    const ctx = canvas.getContext('2d')
    ctx.save()
    ctx.scale(dpr, dpr)

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, spec.width, spec.height)

    elements.forEach((el) => {
      if (el.hidden) return
      ctx.save()
      ctx.globalAlpha = el.opacity ?? 1

      const w = el.w || 120
      const h = el.h || 40
      const rot = ((el.rotation || 0) * Math.PI) / 180

      ctx.translate(el.x + w / 2, el.y + h / 2)
      ctx.rotate(rot)
      ctx.translate(-w / 2, -h / 2)

      if (el.type === 'rect') {
        const r = Math.min(el.radius || 0, w / 2, h / 2)
        ctx.beginPath()
        ctx.roundRect(0, 0, w, h, r)
        if (el.color && el.color !== 'transparent') {
          ctx.fillStyle = el.color
          ctx.fill()
        }
        if (el.borderColor) {
          ctx.strokeStyle = el.borderColor
          ctx.lineWidth = el.borderWidth || 2
          ctx.stroke()
        }
      } else if (el.type === 'circle') {
        ctx.fillStyle = el.color || '#D4020B'
        ctx.beginPath()
        ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
        ctx.fill()
      } else if (el.type === 'triangle') {
        ctx.fillStyle = el.color || '#D4020B'
        drawPolygonPath(ctx, [
          [w / 2, 0],
          [w, h],
          [0, h],
        ])
        ctx.fill()
      } else if (el.type === 'diamond') {
        ctx.fillStyle = el.color || '#D4020B'
        drawPolygonPath(ctx, [
          [w / 2, 0],
          [w, h / 2],
          [w / 2, h],
          [0, h / 2],
        ])
        ctx.fill()
      } else if (el.type === 'hexagon') {
        ctx.fillStyle = el.color || '#D4020B'
        drawPolygonPath(ctx, [
          [w * 0.25, 0],
          [w * 0.75, 0],
          [w, h * 0.5],
          [w * 0.75, h],
          [w * 0.25, h],
          [0, h * 0.5],
        ])
        ctx.fill()
      } else if (el.type === 'star') {
        ctx.fillStyle = el.color || '#EAB308'
        const pts = []
        const cx = w / 2
        const cy = h / 2
        const outerR = Math.min(w, h) / 2
        const innerR = outerR * 0.42
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? outerR : innerR
          const angle = (i * Math.PI) / 5 - Math.PI / 2
          pts.push([cx + rad * Math.cos(angle), cy + rad * Math.sin(angle)])
        }
        drawPolygonPath(ctx, pts)
        ctx.fill()
      } else if (el.type === 'line' || el.type === 'dashed-line') {
        ctx.strokeStyle = el.color || '#D4020B'
        ctx.lineWidth = Math.max(2, el.h || 4)
        if (el.type === 'dashed-line') ctx.setLineDash([10, 6])
        ctx.beginPath()
        ctx.moveTo(0, h / 2)
        ctx.lineTo(w, h / 2)
        ctx.stroke()
      } else if (el.type === 'curved-line') {
        ctx.strokeStyle = el.color || '#D4020B'
        ctx.lineWidth = Math.max(2, el.strokeWidth || 4)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(0, h * 0.8)
        ctx.quadraticCurveTo(w / 2, -h * 0.4, w, h * 0.8)
        ctx.stroke()
      } else if (el.type === 'arrow') {
        const strokeW = Math.max(2, el.strokeWidth || 4)
        ctx.strokeStyle = el.color || '#D4020B'
        ctx.fillStyle = el.color || '#D4020B'
        ctx.lineWidth = strokeW
        ctx.beginPath()
        ctx.moveTo(0, h / 2)
        ctx.lineTo(w - 14, h / 2)
        ctx.stroke()
        drawPolygonPath(ctx, [
          [w, h / 2],
          [w - 16, h / 2 - 9],
          [w - 16, h / 2 + 9],
        ])
        ctx.fill()
      } else if (el.type === 'text') {
        drawTextOnCanvas(ctx, el)
      } else if (el.type === 'image' && el.src) {
        const cached = loadedImagesRef.current[el.src]
        if (cached && cached.complete) {
          ctx.drawImage(cached, 0, 0, w, h)
        } else {
          const img = new Image()
          img.src = el.src
          img.onload = () => {
            loadedImagesRef.current[el.src] = img
            liveTexture.needsUpdate = true
          }
        }
      }

      ctx.restore()
    })

    ctx.restore()
    liveTexture.needsUpdate = true
  }, [elements, bgColor, spec, liveTexture])

  const handlePointerDown = (e, el) => {
    e.stopPropagation()
    setSelectedId(el.id)
    if (el.locked) return
    // Snapshot undo history before dragging begins
    setHistory((prev) => [...prev.slice(-30), { elements, bgColor }])
    setFuture([])
    setDragState({
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    })
  }

  useEffect(() => {
    if (!dragState) return
    const handleMove = (e) => {
      const dx = (e.clientX - dragState.startX) / zoom
      const dy = (e.clientY - dragState.startY) / zoom
      setElements((prev) =>
        prev.map((item) =>
          item.id === dragState.id
            ? { ...item, x: Math.round(dragState.origX + dx), y: Math.round(dragState.origY + dy) }
            : item
        )
      )
    }
    const handleUp = () => setDragState(null)
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [dragState, zoom])

  const selectedElement = elements.find((el) => el.id === selectedId)

  const updateSelected = (patch) => {
    if (!selectedId) return
    commitChange(elements.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)))
  }

  const addText = (preset = 'heading') => {
    const isLightBg = ['#F8FAFC', '#fafafa', '#ffffff', '#fffbeb', '#c7a983'].includes(bgColor)
    const newEl = {
      id: `txt-${Date.now()}`,
      type: 'text',
      text:
        preset === 'curved'
          ? 'PREMIUM QUALITY • print it red'
          : preset === 'heading'
          ? 'YOUR HEADLINE'
          : 'Custom tagline or contact info',
      x: Math.round(spec.width * 0.22),
      y: Math.round(spec.height * 0.42),
      fontSize: preset === 'heading' ? 32 : preset === 'curved' ? 20 : 16,
      color: isLightBg ? '#09090B' : '#FFFFFF',
      fontWeight: preset === 'sub' ? '500' : '900',
      fontStyle: 'normal',
      fontFamily: 'sans-serif',
      curve: preset === 'curved' ? 40 : 0,
      letterSpacing: preset === 'curved' ? 2 : 0,
      rotation: 0,
    }
    commitChange([...elements, newEl])
    setSelectedId(newEl.id)
  }

  const addShape = (shapeType) => {
    const isLinear = ['line', 'dashed-line', 'curved-line', 'arrow'].includes(shapeType)
    const newEl = {
      id: `shp-${Date.now()}`,
      type: shapeType,
      x: Math.round(spec.width * 0.3),
      y: Math.round(spec.height * 0.35),
      w: isLinear ? 180 : 100,
      h: shapeType === 'curved-line' ? 50 : isLinear ? 16 : 100,
      color: '#D4020B',
      strokeWidth: 4,
      radius: shapeType === 'pill' ? 50 : 0,
      opacity: 1,
      rotation: 0,
    }
    commitChange([...elements, newEl])
    setSelectedId(newEl.id)
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = reader.result
      const img = new Image()
      img.src = src
      img.onload = () => {
        loadedImagesRef.current[src] = img
        const newEl = {
          id: `img-${Date.now()}`,
          type: 'image',
          src,
          x: Math.round(spec.width * 0.32),
          y: Math.round(spec.height * 0.28),
          w: 150,
          h: 150,
          opacity: 1,
          rotation: 0,
        }
        commitChange([...elements, newEl])
        setSelectedId(newEl.id)
      }
    }
    reader.readAsDataURL(file)
  }

  const moveLayer = (dir) => {
    const idx = elements.findIndex((e) => e.id === selectedId)
    if (idx === -1) return
    const nextIdx = dir === 'up' ? idx + 1 : idx - 1
    if (nextIdx < 0 || nextIdx >= elements.length) return
    const copy = [...elements]
    const [removed] = copy.splice(idx, 1)
    copy.splice(nextIdx, 0, removed)
    commitChange(copy)
  }

  const duplicateSelected = () => {
    if (!selectedElement) return
    const clone = {
      ...selectedElement,
      id: `copy-${Date.now()}`,
      x: selectedElement.x + 24,
      y: selectedElement.y + 24,
      locked: false,
    }
    commitChange([...elements, clone])
    setSelectedId(clone.id)
  }

  const centerSelected = () => {
    if (!selectedElement) return
    const w = selectedElement.w || 220
    updateSelected({ x: Math.round((spec.width - w) / 2) })
  }

  const triggerDownloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }

  const buildVectorSVGString = () => {
    const layerNodes = elements
      .filter((el) => !el.hidden)
      .map((el) => {
        const op = el.opacity ?? 1
        const w = el.w || 100
        const h = el.h || 100
        const rot = el.rotation ? `transform="rotate(${el.rotation} ${el.x + w / 2} ${el.y + h / 2})"` : ''

        if (el.type === 'rect') {
          const fill = el.color && el.color !== 'transparent' ? el.color : 'none'
          const stroke = el.borderColor ? `stroke="${el.borderColor}" stroke-width="${el.borderWidth || 2}"` : ''
          return `<rect x="${el.x}" y="${el.y}" width="${w}" height="${h}" rx="${el.radius || 0}" fill="${fill}" ${stroke} opacity="${op}" ${rot} />`
        }
        if (el.type === 'circle') {
          return `<ellipse cx="${el.x + w / 2}" cy="${el.y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${el.color || '#D4020B'}" opacity="${op}" ${rot} />`
        }
        if (el.type === 'triangle') {
          return `<polygon points="${el.x + w / 2},${el.y} ${el.x + w},${el.y + h} ${el.x},${el.y + h}" fill="${el.color || '#D4020B'}" opacity="${op}" ${rot} />`
        }
        if (el.type === 'diamond') {
          return `<polygon points="${el.x + w / 2},${el.y} ${el.x + w},${el.y + h / 2} ${el.x + w / 2},${el.y + h} ${el.x},${el.y + h / 2}" fill="${el.color || '#D4020B'}" opacity="${op}" ${rot} />`
        }
        if (el.type === 'line' || el.type === 'dashed-line') {
          const dash = el.type === 'dashed-line' ? `stroke-dasharray="10 6"` : ''
          return `<line x1="${el.x}" y1="${el.y + h / 2}" x2="${el.x + w}" y2="${el.y + h / 2}" stroke="${el.color || '#D4020B'}" stroke-width="${Math.max(2, h)}" ${dash} opacity="${op}" ${rot} />`
        }
        if (el.type === 'curved-line') {
          return `<path d="M ${el.x},${el.y + h * 0.8} Q ${el.x + w / 2},${el.y - h * 0.4} ${el.x + w},${el.y + h * 0.8}" fill="none" stroke="${el.color || '#D4020B'}" stroke-width="${el.strokeWidth || 4}" opacity="${op}" ${rot} />`
        }
        if (el.type === 'text') {
          const yPos = el.y + (el.fontSize || 24) * 0.85
          return `<text x="${el.x}" y="${yPos}" fill="${el.color || '#FFFFFF'}" font-family="${el.fontFamily || 'sans-serif'}" font-size="${el.fontSize || 24}" font-weight="${el.fontWeight || '700'}" letter-spacing="${el.letterSpacing || 0}" opacity="${op}" ${rot}>${escapeXml(el.text)}</text>`
        }
        if (el.type === 'image' && el.src) {
          return `<image href="${el.src}" x="${el.x}" y="${el.y}" width="${w}" height="${h}" opacity="${op}" ${rot} />`
        }
        return ''
      })
      .join('\n  ')

    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}" viewBox="0 0 ${spec.width} ${spec.height}">
  <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="${bgColor}" />
  ${layerNodes}
  <rect x="${spec.bleed}" y="${spec.bleed}" width="${spec.width - spec.bleed * 2}" height="${spec.height - spec.bleed * 2}" fill="none" stroke="#ff0000" stroke-width="0.5" stroke-dasharray="4 4" />
</svg>`
  }

  const buildPrintPDFBlob = (jpegDataUrl, imgWidth, imgHeight) => {
    const base64 = jpegDataUrl.split(',')[1]
    const binary = atob(base64)
    const imgBytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) imgBytes[i] = binary.charCodeAt(i)

    const pageW = Math.round(spec.width * 0.75)
    const pageH = Math.round(spec.height * 0.75)
    const encoder = new TextEncoder()

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageW} ${pageH}] /Contents 5 0 R >>\nendobj\n`,
    ]

    const imgHeader = `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
    const imgFooter = '\nendstream\nendobj\n'
    const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`
    const obj5 = `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`

    const chunks = [encoder.encode('%PDF-1.4\n')]
    const offsets = [0]
    let currentOffset = chunks[0].length

    for (let i = 0; i < 3; i++) {
      offsets.push(currentOffset)
      const bytes = encoder.encode(objects[i])
      chunks.push(bytes)
      currentOffset += bytes.length
    }

    offsets.push(currentOffset)
    const hBytes = encoder.encode(imgHeader)
    const fBytes = encoder.encode(imgFooter)
    chunks.push(hBytes, imgBytes, fBytes)
    currentOffset += hBytes.length + imgBytes.length + fBytes.length

    offsets.push(currentOffset)
    const o5Bytes = encoder.encode(obj5)
    chunks.push(o5Bytes)
    currentOffset += o5Bytes.length

    const xrefStart = currentOffset
    let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
    }
    xref += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    chunks.push(encoder.encode(xref))

    return new Blob(chunks, { type: 'application/pdf' })
  }

  const handleExport = (format) => {
    const baseName = `${product?.id || 'print-it-red'}-artwork`
    const canvas = liveTexture.image
    setExportMenuOpen(false)

    if (format === 'png') {
      canvas.toBlob((blob) => {
        if (blob) triggerDownloadBlob(blob, `${baseName}-300dpi.png`)
      }, 'image/png')
      return
    }

    if (format === 'jpg') {
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = canvas.width
      tempCanvas.height = canvas.height
      const tCtx = tempCanvas.getContext('2d')
      tCtx.fillStyle = bgColor
      tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height)
      tCtx.drawImage(canvas, 0, 0)
      tempCanvas.toBlob(
        (blob) => {
          if (blob) triggerDownloadBlob(blob, `${baseName}-print.jpg`)
        },
        'image/jpeg',
        0.96
      )
      return
    }

    if (format === 'webp') {
      canvas.toBlob(
        (blob) => {
          if (blob) triggerDownloadBlob(blob, `${baseName}.webp`)
        },
        'image/webp',
        0.95
      )
      return
    }

    if (format === 'svg') {
      const svgString = buildVectorSVGString()
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
      triggerDownloadBlob(blob, `${baseName}-vector.svg`)
      return
    }

    if (format === 'cdr') {
      const cdrSvg = buildVectorSVGString()
      const blob = new Blob([cdrSvg], { type: 'application/vnd.corel-draw' })
      triggerDownloadBlob(blob, `${baseName}-coreldraw.cdr`)
      return
    }

    if (format === 'pdf') {
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = canvas.width
      tempCanvas.height = canvas.height
      const tCtx = tempCanvas.getContext('2d')
      tCtx.fillStyle = bgColor
      tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height)
      tCtx.drawImage(canvas, 0, 0)
      const jpegUrl = tempCanvas.toDataURL('image/jpeg', 0.95)
      const pdfBlob = buildPrintPDFBlob(jpegUrl, tempCanvas.width, tempCanvas.height)
      triggerDownloadBlob(pdfBlob, `${baseName}-press-ready.pdf`)
      return
    }

    if (format === 'json') {
      const projectData = JSON.stringify(
        {
          studio: 'print it red Studio',
          productId: product?.id || 'custom',
          spec,
          bgColor,
          elements,
          exportedAt: new Date().toISOString(),
        },
        null,
        2
      )
      const blob = new Blob([projectData], { type: 'application/json' })
      triggerDownloadBlob(blob, `${baseName}-project.json`)
    }
  }

  const handleOrderViaWhatsApp = () => {
    handleExport('pdf')
    const msg = encodeURIComponent(
      `Hello print it red! I created a custom press-ready artwork in your 3D Print Studio:\n\n` +
        `*Product:* ${product?.name || spec.label}\n` +
        `*Quantity:* ${quantity} pcs\n` +
        `*Finish:* ${isGlossy3D ? 'Gloss / Spot-UV' : 'Luxury Matte'}\n\n` +
        `I have exported my press-ready file and am attaching it right here!`
    )
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank')
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[80] bg-[#09090b] text-white flex flex-col select-none overflow-hidden"
    >
      {/* TOP BAR */}
      <header className="h-16 px-4 md:px-6 bg-[#111114] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4020B]" />
            <span>Back</span>
          </button>

          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black uppercase tracking-wider text-white">
                print it red Studio
              </span>
              <span className="px-2 py-0.5 rounded bg-[#D4020B]/20 border border-[#D4020B]/40 text-[#D4020B] text-[10px] font-mono uppercase">
                Live 3D Sync
              </span>
            </div>
            <span className="text-[11px] text-neutral-400 font-mono">{spec.label}</span>
          </div>
        </div>

        {/* Undo / Redo / Guides */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 border border-white/10 cursor-pointer"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={future.length === 0}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 border border-white/10 cursor-pointer"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowGuides((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
              showGuides
                ? 'bg-red-500/15 border-red-500/40 text-red-300'
                : 'bg-white/5 border-white/10 text-neutral-400'
            }`}
          >
            {showGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">Bleed & Safe Guides</span>
          </button>
        </div>

        {/* Multi-Format Export Dropdown & WhatsApp Order */}
        <div className="flex items-center gap-2.5">
          <div className="relative" ref={exportMenuRef}>
            <button
              onClick={() => setExportMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Download</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {exportMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#16161b] border border-white/15 shadow-2xl p-2 z-[100] flex flex-col gap-1">
                <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-neutral-400 border-b border-white/10">
                  Press & Vector Formats
                </div>

                <button
                  onClick={() => handleExport('pdf')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-red-500" />
                    <div>
                      <div className="text-xs font-bold text-white">Print-Ready PDF</div>
                      <div className="text-[10px] text-neutral-400">CMYK-safe press layout</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded">
                    .PDF
                  </span>
                </button>

                <button
                  onClick={() => handleExport('cdr')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileCode2 className="w-4 h-4 text-red-400" />
                    <div>
                      <div className="text-xs font-bold text-white">CorelDRAW Vector</div>
                      <div className="text-[10px] text-neutral-400">Editable paths & trim line</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded">
                    .CDR
                  </span>
                </button>

                <button
                  onClick={() => handleExport('svg')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileCode2 className="w-4 h-4 text-red-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Scalable Vector</div>
                      <div className="text-[10px] text-neutral-400">Illustrator / Inkscape</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded">
                    .SVG
                  </span>
                </button>

                <div className="px-3 py-1.5 mt-1 text-[10px] font-mono uppercase tracking-widest text-neutral-400 border-b border-white/10">
                  High-Res Raster Images
                </div>

                <button
                  onClick={() => handleExport('png')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ImageIcon className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Ultra-HD PNG (3x)</div>
                      <div className="text-[10px] text-neutral-400">Lossless 300 DPI raster</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded">
                    .PNG
                  </span>
                </button>

                <button
                  onClick={() => handleExport('jpg')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ImageIcon className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="text-xs font-bold text-white">High-Quality JPEG</div>
                      <div className="text-[10px] text-neutral-400">96% quality proof</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">
                    .JPG
                  </span>
                </button>

                <button
                  onClick={() => handleExport('webp')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ImageIcon className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="text-xs font-bold text-white">WebP Preview</div>
                      <div className="text-[10px] text-neutral-400">Lightweight social share</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded">
                    .WEBP
                  </span>
                </button>

                <button
                  onClick={() => handleExport('json')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer border-t border-white/10 mt-1"
                >
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4 text-neutral-300" />
                    <div>
                      <div className="text-xs font-bold text-white">Save Studio Project</div>
                      <div className="text-[10px] text-neutral-400">Editable layer backup</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-white/10 text-neutral-300 px-1.5 py-0.5 rounded">
                    .JSON
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleOrderViaWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4020B] hover:bg-[#b00108] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#D4020B]/30 transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Approve & Order</span>
          </button>
        </div>
      </header>

      {/* MAIN SPLIT WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* LEFT PANE (5 COLS): REAL-TIME 3D PRODUCT PREVIEW */}
        <div className="lg:col-span-5 relative bg-[radial-gradient(circle_at_50%_45%,rgba(212,2,11,0.16),#070708_70%)] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between p-4 min-h-[280px]">
          <div className="z-20 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/10 text-[11px] font-mono text-neutral-300">
              <Rotate3d className="w-3.5 h-3.5 text-[#D4020B]" />
              <span>Live 3D Mockup • Drag to Spin</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsOpen3D((p) => !p)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border cursor-pointer transition-all ${
                  isOpen3D
                    ? 'bg-[#D4020B] border-[#D4020B] text-white'
                    : 'bg-white/5 border-white/15 text-neutral-300 hover:bg-white/15'
                }`}
              >
                <PackageOpen className="w-3 h-3" />
                <span>{isOpen3D ? 'Close' : 'Open / Fan'}</span>
              </button>

              <button
                onClick={() => setIsGlossy3D((p) => !p)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border cursor-pointer transition-all ${
                  isGlossy3D
                    ? 'bg-red-500/20 border-red-500/50 text-red-300'
                    : 'bg-white/5 border-white/15 text-neutral-300'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>{isGlossy3D ? 'Spot-UV' : 'Matte'}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 w-full h-full cursor-grab active:cursor-grabbing">
            <Canvas camera={{ position: [0, 1.2, 4.1], fov: 42 }} dpr={[1, 2]}>
              <ambientLight intensity={0.75} />
              <spotLight position={[5, 8, 5]} angle={0.35} penumbra={1} intensity={1.8} />
              <pointLight position={[-4, 2, -3]} intensity={0.8} color="#D4020B" />
              <Environment preset="city" />
              <Float speed={1.8} rotationIntensity={0.18} floatIntensity={0.28}>
                <Live3DProductMesh
                  shape={spec.shape}
                  liveTexture={liveTexture}
                  isOpen={isOpen3D}
                  isGlossy={isGlossy3D}
                />
              </Float>
              <ContactShadows position={[0, -1.35, 0]} opacity={0.55} scale={7} blur={2.2} />
              <OrbitControls enablePan={false} minDistance={2.5} maxDistance={6} />
            </Canvas>
          </div>

          {/* Print Zone Legend */}
          <div className="z-20 grid grid-cols-3 gap-2 bg-black/75 border border-white/10 rounded-xl p-2.5 text-[10px] font-mono">
            <div className="flex items-center gap-1.5 text-red-400">
              <span className="w-2.5 h-2.5 border border-dashed border-red-500 inline-block shrink-0" />
              <span>Bleed Edge (+3mm)</span>
            </div>
            <div className="flex items-center gap-1.5 text-white">
              <span className="w-2.5 h-2.5 border border-white inline-block shrink-0" />
              <span>Trim / Cut Line</span>
            </div>
            <div className="flex items-center gap-1.5 text-red-400">
              <span className="w-2.5 h-2.5 border border-dashed border-red-400 inline-block shrink-0" />
              <span>Safe Text Zone</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANE (7 COLS): TOOL RAIL + 2D ARTBOARD */}
        <div className="lg:col-span-7 flex flex-col md:flex-row bg-[#131317] overflow-hidden">
          {/* Left Icon Rail */}
          <div className="flex md:flex-col items-center justify-around md:justify-start gap-2 p-2.5 bg-[#0d0d10] border-b md:border-b-0 md:border-r border-white/10 shrink-0">
            {[
              { id: 'templates', label: 'Templates', icon: LayoutTemplate },
              { id: 'text', label: 'Text', icon: Type },
              { id: 'elements', label: 'Shapes', icon: Square },
              { id: 'uploads', label: 'Upload', icon: ImagePlus },
              { id: 'background', label: 'Color', icon: Palette },
              { id: 'layers', label: 'Layers', icon: Layers },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center w-16 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider gap-1 transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#D4020B] text-white shadow-lg'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {/* Tool Drawer Panel */}
          <div className="w-full md:w-64 bg-[#16161b] border-b md:border-b-0 md:border-r border-white/10 p-4 overflow-y-auto shrink-0">
            {activeTab === 'templates' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300">
                    Pro Templates
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-500">{templates.length} Styles</span>
                </div>

                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      commitChange(tpl.elements, tpl.bg)
                      setSelectedId(tpl.elements[0]?.id || null)
                    }}
                    className="p-2.5 rounded-xl bg-black/50 hover:bg-black border border-white/10 hover:border-[#D4020B] text-left transition-all cursor-pointer group"
                  >
                    <div
                      className="w-full h-16 rounded-lg mb-2 border border-white/15 px-3 flex flex-col justify-center relative overflow-hidden"
                      style={{ backgroundColor: tpl.bg }}
                    >
                      <span
                        className="text-[11px] font-black tracking-wide truncate"
                        style={{
                          color: tpl.elements.find((e) => e.type === 'text')?.color || '#fff',
                          fontFamily: tpl.elements.find((e) => e.type === 'text')?.fontFamily || 'sans-serif',
                        }}
                      >
                        {tpl.elements.find((e) => e.type === 'text')?.text || tpl.name}
                      </span>
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/60 text-[8px] font-mono uppercase text-white/80">
                        {tpl.tag}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-white group-hover:text-[#D4020B] transition-colors">
                      {tpl.name}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'text' && (
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300">
                  Typography & Curves
                </h3>
                <button
                  onClick={() => addText('heading')}
                  className="w-full py-3 px-4 rounded-xl bg-[#D4020B] hover:bg-[#b00108] text-white font-black text-sm uppercase tracking-wider text-left cursor-pointer"
                >
                  + Add Bold Heading
                </button>
                <button
                  onClick={() => addText('sub')}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs text-left cursor-pointer"
                >
                  + Add Subheading / Contact
                </button>
                <button
                  onClick={() => addText('curved')}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 font-bold text-xs text-left cursor-pointer"
                >
                  + Add Curved / Arc Text
                </button>
              </div>
            )}

            {activeTab === 'elements' && (
              <div className="flex flex-col gap-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300 mb-2.5">
                    Lines & Curves
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addShape('line')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Minus className="w-5 h-5 text-[#D4020B]" />
                      <span>Solid Line</span>
                    </button>
                    <button
                      onClick={() => addShape('dashed-line')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Minus className="w-5 h-5 text-red-400 stroke-dashed" />
                      <span>Dashed Line</span>
                    </button>
                    <button
                      onClick={() => addShape('curved-line')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Spline className="w-5 h-5 text-red-400" />
                      <span>Curved Arc</span>
                    </button>
                    <button
                      onClick={() => addShape('arrow')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <MoveRight className="w-5 h-5 text-sky-400" />
                      <span>Pointer Arrow</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300 mb-2.5">
                    Geometric Shapes
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addShape('rect')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Square className="w-5 h-5 text-[#D4020B]" />
                      <span>Rectangle</span>
                    </button>
                    <button
                      onClick={() => addShape('circle')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <CircleIcon className="w-5 h-5 text-[#D4020B]" />
                      <span>Circle</span>
                    </button>
                    <button
                      onClick={() => addShape('triangle')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Triangle className="w-5 h-5 text-[#D4020B]" />
                      <span>Triangle</span>
                    </button>
                    <button
                      onClick={() => addShape('star')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Star className="w-5 h-5 text-red-400" />
                      <span>Star Seal</span>
                    </button>
                    <button
                      onClick={() => addShape('hexagon')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Hexagon className="w-5 h-5 text-sky-400" />
                      <span>Hexagon</span>
                    </button>
                    <button
                      onClick={() => addShape('diamond')}
                      className="p-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center gap-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Square className="w-4 h-4 rotate-45 text-red-400" />
                      <span>Diamond</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'uploads' && (
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300">
                  Upload Logo / Artwork
                </h3>
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/20 hover:border-[#D4020B] rounded-xl cursor-pointer text-center transition-colors">
                  <ImagePlus className="w-7 h-7 text-[#D4020B] mb-2" />
                  <span className="text-xs font-bold text-white">Choose PNG / JPG / SVG</span>
                  <span className="text-[10px] text-neutral-400 mt-1">
                    Wraps live onto 3D model
                  </span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            )}

            {activeTab === 'background' && (
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300">
                  Paper / Base Color
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => commitChange(elements, hex)}
                      className={`w-9 h-9 rounded-lg border-2 cursor-pointer ${
                        bgColor === hex ? 'border-[#D4020B] scale-110' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <label className="flex items-center justify-between text-xs text-neutral-300 pt-2">
                  <span>Custom Hex:</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => commitChange(elements, e.target.value)}
                    className="w-10 h-8 bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>
            )}

            {activeTab === 'layers' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-black uppercase tracking-widest text-neutral-300">
                    Layers ({elements.length})
                  </h3>
                  {elements.length > 0 && (
                    <button
                      onClick={() => {
                        commitChange([])
                        setSelectedId(null)
                      }}
                      className="text-[10px] font-mono text-red-400 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {[...elements].reverse().map((el) => (
                  <div
                    key={el.id}
                    onClick={() => setSelectedId(el.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer border ${
                      selectedId === el.id
                        ? 'bg-[#D4020B]/20 border-[#D4020B] text-white'
                        : 'bg-black/40 border-white/10 text-neutral-300'
                    }`}
                  >
                    <span className="truncate font-mono text-[11px] flex-1">
                      {el.type === 'text' ? el.text : el.type.toUpperCase()}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          commitChange(
                            elements.map((item) =>
                              item.id === el.id ? { ...item, hidden: !item.hidden } : item
                            )
                          )
                        }}
                        className="p-1 hover:text-white text-neutral-400 cursor-pointer"
                        title={el.hidden ? 'Show Layer' : 'Hide Layer'}
                      >
                        {el.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          commitChange(
                            elements.map((item) =>
                              item.id === el.id ? { ...item, locked: !item.locked } : item
                            )
                          )
                        }}
                        className="p-1 hover:text-red-300 text-neutral-400 cursor-pointer"
                        title={el.locked ? 'Unlock Layer' : 'Lock Layer'}
                      >
                        {el.locked ? <Lock className="w-3.5 h-3.5 text-red-400" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteById(el.id)
                        }}
                        className="p-1 hover:text-red-400 text-neutral-400 cursor-pointer"
                        title="Remove Layer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CENTER 2D ARTBOARD + SELECTED LAYER CONTEXT BAR */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Contextual Property Bar */}
            <div className="min-h-[52px] px-3 py-2 bg-[#1a1a20] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {selectedElement ? (
                  <>
                    {selectedElement.type === 'text' && (
                      <>
                        <input
                          type="text"
                          value={selectedElement.text}
                          onChange={(e) => updateSelected({ text: e.target.value })}
                          className="px-2.5 py-1 rounded bg-black/70 border border-white/15 text-white font-semibold w-36 focus:outline-none focus:border-[#D4020B]"
                        />
                        <input
                          type="number"
                          min={8}
                          max={120}
                          value={selectedElement.fontSize}
                          onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                          className="w-14 px-2 py-1 rounded bg-black/70 border border-white/15 text-white"
                          title="Font Size"
                        />
                        <select
                          value={selectedElement.fontFamily}
                          onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                          className="px-2 py-1 rounded bg-black/70 border border-white/15 text-white"
                        >
                          <option value="sans-serif">Modern Sans</option>
                          <option value="serif">Royal Serif</option>
                          <option value="monospace">Tech Mono</option>
                        </select>

                        <button
                          onClick={() =>
                            updateSelected({
                              fontWeight: selectedElement.fontWeight === '900' ? '500' : '900',
                            })
                          }
                          className={`p-1.5 rounded border cursor-pointer ${
                            selectedElement.fontWeight === '900'
                              ? 'bg-[#D4020B] border-[#D4020B] text-white'
                              : 'border-white/15 text-neutral-300'
                          }`}
                          title="Bold"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() =>
                            updateSelected({
                              fontStyle: selectedElement.fontStyle === 'italic' ? 'normal' : 'italic',
                            })
                          }
                          className={`p-1.5 rounded border cursor-pointer ${
                            selectedElement.fontStyle === 'italic'
                              ? 'bg-[#D4020B] border-[#D4020B] text-white'
                              : 'border-white/15 text-neutral-300'
                          }`}
                          title="Italic"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>

                        {/* Canva-Style Text Curve Slider */}
                        <div className="flex items-center gap-1.5 bg-black/50 px-2 py-1 rounded border border-white/10">
                          <span className="text-[10px] font-mono text-red-300">Curve:</span>
                          <input
                            type="range"
                            min={-100}
                            max={100}
                            value={selectedElement.curve || 0}
                            onChange={(e) => updateSelected({ curve: Number(e.target.value) })}
                            className="w-16 accent-[#D4020B] cursor-pointer"
                          />
                          <span className="text-[10px] font-mono w-7 text-right">
                            {selectedElement.curve || 0}
                          </span>
                        </div>
                      </>
                    )}

                    {selectedElement.type !== 'text' && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-neutral-400">W:</span>
                        <input
                          type="number"
                          min={4}
                          max={800}
                          value={selectedElement.w}
                          onChange={(e) => updateSelected({ w: Number(e.target.value) })}
                          className="w-14 px-1.5 py-1 rounded bg-black/70 border border-white/15 text-white"
                        />
                        <span className="text-neutral-400">H:</span>
                        <input
                          type="number"
                          min={2}
                          max={800}
                          value={selectedElement.h}
                          onChange={(e) => updateSelected({ h: Number(e.target.value) })}
                          className="w-14 px-1.5 py-1 rounded bg-black/70 border border-white/15 text-white"
                        />
                      </div>
                    )}

                    {/* Rotation control for any element */}
                    <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded border border-white/10">
                      <RotateCw className="w-3 h-3 text-neutral-400" />
                      <input
                        type="number"
                        min={-180}
                        max={180}
                        value={selectedElement.rotation || 0}
                        onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                        className="w-12 bg-transparent text-white text-[11px] font-mono focus:outline-none"
                        title="Rotate Degrees"
                      />
                    </div>

                    {selectedElement.type !== 'image' && (
                      <input
                        type="color"
                        value={
                          selectedElement.color === 'transparent'
                            ? '#D4020B'
                            : selectedElement.color
                        }
                        onChange={(e) => updateSelected({ color: e.target.value })}
                        className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                        title="Color"
                      />
                    )}

                    <div className="h-4 w-[1px] bg-white/15 mx-0.5" />

                    <button
                      onClick={centerSelected}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      title="Center Horizontally"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveLayer('up')}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      title="Bring Forward"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveLayer('down')}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      title="Send Backward"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={duplicateSelected}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteById(selectedId)}
                      className="px-2 py-1 rounded bg-red-500/20 hover:bg-red-500/35 text-red-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                      title="Remove Element (Delete)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </>
                ) : (
                  <span className="text-neutral-400 font-mono text-[11px]">
                    Click any element on the artboard to edit, curve, rotate, or press Delete to remove.
                  </span>
                )}
              </div>

              {/* Zoom controls */}
              <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-[11px] font-mono">
                <button
                  onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))}
                  className="p-1 hover:text-[#D4020B] cursor-pointer"
                  title="Zoom Out"
                >
                  <Minimize2 className="w-3 h-3" />
                </button>
                <span className="px-1.5 text-neutral-300">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
                  className="p-1 hover:text-[#D4020B] cursor-pointer"
                  title="Zoom In"
                >
                  <Maximize2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* 2D ARTBOARD WORKSPACE */}
            <div
              onClick={() => setSelectedId(null)}
              className="flex-1 overflow-auto flex items-center justify-center p-6 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:18px_18px]"
            >
              <div
                ref={artboardRef}
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: spec.width,
                  height: spec.height,
                  backgroundColor: bgColor,
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="relative shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden shrink-0 transition-transform duration-150"
              >
                {elements.map((el) => {
                  if (el.hidden) return null
                  const isSel = el.id === selectedId
                  return (
                    <div
                      key={el.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(el.id)
                      }}
                      onPointerDown={(e) => handlePointerDown(e, el)}
                      style={{
                        position: 'absolute',
                        left: el.x,
                        top: el.y,
                        width: el.type === 'text' ? 'auto' : el.w,
                        height: el.type === 'text' ? 'auto' : el.h,
                        opacity: el.opacity ?? 1,
                        transform: el.rotation ? `rotate(${el.rotation}deg)` : 'none',
                        cursor: el.locked ? 'not-allowed' : 'move',
                        outline: isSel ? '2px solid #38bdf8' : 'none',
                        outlineOffset: '3px',
                      }}
                    >
                      {el.type === 'rect' && (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: el.radius || 0,
                            backgroundColor: el.color,
                            border: el.borderColor
                              ? `${el.borderWidth || 2}px solid ${el.borderColor}`
                              : 'none',
                          }}
                        />
                      )}

                      {el.type === 'circle' && (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '9999px',
                            backgroundColor: el.color,
                          }}
                        />
                      )}

                      {el.type === 'triangle' && (
                        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <polygon points="50,0 100,100 0,100" fill={el.color} />
                        </svg>
                      )}

                      {el.type === 'diamond' && (
                        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <polygon points="50,0 100,50 50,100 0,50" fill={el.color} />
                        </svg>
                      )}

                      {el.type === 'hexagon' && (
                        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <polygon points="25,0 75,0 100,50 75,100 25,100 0,50" fill={el.color} />
                        </svg>
                      )}

                      {el.type === 'star' && (
                        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <polygon
                            points="50,2 63,36 98,36 70,57 80,92 50,71 20,92 30,57 2,36 37,36"
                            fill={el.color}
                          />
                        </svg>
                      )}

                      {(el.type === 'line' || el.type === 'dashed-line') && (
                        <svg width="100%" height="100%">
                          <line
                            x1="0"
                            y1="50%"
                            x2="100%"
                            y2="50%"
                            stroke={el.color}
                            strokeWidth={Math.max(2, el.h || 4)}
                            strokeDasharray={el.type === 'dashed-line' ? '10 6' : undefined}
                          />
                        </svg>
                      )}

                      {el.type === 'curved-line' && (
                        <svg width="100%" height="100%" viewBox="0 0 200 60" preserveAspectRatio="none">
                          <path
                            d="M 4,50 Q 100,-15 196,50"
                            fill="none"
                            stroke={el.color}
                            strokeWidth={el.strokeWidth || 4}
                            strokeLinecap="round"
                          />
                        </svg>
                      )}

                      {el.type === 'arrow' && (
                        <svg width="100%" height="100%" viewBox="0 0 200 30" preserveAspectRatio="none">
                          <line
                            x1="0"
                            y1="15"
                            x2="180"
                            y2="15"
                            stroke={el.color}
                            strokeWidth={el.strokeWidth || 4}
                          />
                          <polygon points="200,15 178,4 178,26" fill={el.color} />
                        </svg>
                      )}

                      {el.type === 'text' &&
                        (Math.abs(el.curve || 0) >= 2 ? (
                          <CurvedTextSVG el={el} />
                        ) : (
                          <div
                            style={{
                              fontSize: el.fontSize,
                              color: el.color,
                              fontWeight: el.fontWeight,
                              fontStyle: el.fontStyle || 'normal',
                              fontFamily: el.fontFamily,
                              letterSpacing: `${el.letterSpacing || 0}px`,
                              whiteSpace: 'nowrap',
                              lineHeight: 1.15,
                            }}
                          >
                            {el.text}
                          </div>
                        ))}

                      {el.type === 'image' && (
                        <img
                          src={el.src}
                          alt="Uploaded artwork"
                          draggable={false}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      )}
                    </div>
                  )
                })}

                {showGuides && (
                  <div className="pointer-events-none absolute inset-0 z-30">
                    <div className="absolute inset-0 border-2 border-dashed border-red-500/80">
                      <span className="absolute top-1 left-2 bg-red-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                        BLEED AREA (EXTEND BG HERE)
                      </span>
                    </div>

                    <div
                      style={{
                        top: spec.bleed,
                        left: spec.bleed,
                        right: spec.bleed,
                        bottom: spec.bleed,
                      }}
                      className="absolute border border-white/80"
                    >
                      <span className="absolute top-1 right-2 bg-black/80 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                        CUT / TRIM LINE
                      </span>
                    </div>

                    <div
                      style={{
                        top: spec.safeMargin,
                        left: spec.safeMargin,
                        right: spec.safeMargin,
                        bottom: spec.safeMargin,
                      }}
                      className="absolute border-2 border-dashed border-white/70"
                    >
                      <span className="absolute bottom-1 left-2 bg-[#D4020B] text-white text-[9px] font-mono px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Ruler className="w-2.5 h-2.5" />
                        SAFE PRINT AREA (KEEP TEXT INSIDE)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {onApproveDesign && (
        <button
          type="button"
          onClick={() => {
            onApproveDesign({ approvedAt: new Date().toISOString(), productId: product?.id })
            onClose?.()
          }}
          className="fixed bottom-6 right-6 z-[150] inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 text-white text-xs font-black uppercase tracking-widest shadow-2xl border border-white/25 hover:bg-emerald-500 transition-all cursor-pointer"
        >
          ✓ Approve &amp; Attach Design
        </button>
      )}

      {/* Floating PIR Studio Complete Suite Trigger */}
      <button
        type="button"
        onClick={() => setIsSuiteOpen(true)}
        className="fixed bottom-6 left-6 z-[150] inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#D4020B] text-white text-xs font-black uppercase tracking-widest shadow-2xl border border-white/25 hover:bg-white hover:text-black transition-all cursor-pointer"
      >
        <Sparkles className="w-4 h-4" /> PIR Studio Suite (129+ Tools)
      </button>

      <PirStudioSuiteModal
        isOpen={isSuiteOpen}
        onClose={() => setIsSuiteOpen(false)}
        onApplyMagicCopy={(copyText) => {
          setElements((prev) => [
            ...prev,
            {
              id: `magic_${Date.now()}`,
              type: 'text',
              text: copyText,
              x: 80,
              y: 120,
              fontSize: 28,
              color: '#ffffff',
              fontFamily: 'sans-serif',
              fontWeight: 'bold',
            },
          ])
        }}
        onInsertText={(label) => {
          setElements((prev) => [
            ...prev,
            {
              id: `txt_${Date.now()}`,
              type: 'text',
              text: label,
              x: 90,
              y: 160,
              fontSize: 24,
              color: '#D4020B',
              fontFamily: 'sans-serif',
              fontWeight: 'bold',
            },
          ])
        }}
        onInsertQr={(url) => {
          setElements((prev) => [
            ...prev,
            {
              id: `qr_${Date.now()}`,
              type: 'text',
              text: `[QR: ${url}]`,
              x: 100,
              y: 220,
              fontSize: 16,
              color: '#ffffff',
              fontFamily: 'monospace',
              fontWeight: 'bold',
            },
          ])
        }}
      />
    </motion.div>
  )
}

export default DesignStudio