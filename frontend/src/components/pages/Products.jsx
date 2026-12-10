import React, { Suspense, useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import {
  useTexture,
  Environment,
  Html,
  RoundedBox,
  MeshReflectorMaterial,
} from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { motion, AnimatePresence } from 'framer-motion'
import { assets } from '../../assets/assets'
import DesignStudio from '../studio/DesignStudio'
import { useCart } from '../../context/CartContext'
import { HandToBagAnimation, ContactActionOverlay } from '../common/ActionAnimations'
import UploadCircleButton from '../ui/UploadCircleButton'
import SlingButton from '../ui/SlingButton'
import SwipeToast from '../ui/SwipeToast'
import { api } from '../../services/api'

const categoryProductsMap = {
  'Business & Stationery': [
    { id: 'visiting-cards', name: 'Visiting Cards', price: '₹499 / 100pcs', desc: 'Premium textured matte & gloss finishes.', image: assets.hero },
    { id: 'letterheads', name: 'Letterheads', price: '₹899 / 500pcs', desc: 'High-grade executive bond paper.', image: assets.hero },
    { id: 'custom-envelopes', name: 'Custom Envelopes', price: '₹699 / 200pcs', desc: 'Branded corporate sizing available.', image: assets.hero },
    { id: 'id-cards', name: 'ID Cards & Lanyards', price: '₹120 / pc', desc: 'Durable PVC with custom woven lanyards.', image: assets.hero },
    { id: 'brand-diaries', name: 'Brand Diaries', price: '₹250 / pc', desc: 'Foil-stamped custom executive notebooks.', image: assets.hero },
  ],
  'Marketing & Signage': [
    { id: 'custom-brochures', name: 'Custom Brochures', price: '₹1,499 / 100pcs', desc: 'Bi-fold and tri-fold gloss prints.', image: assets.hero },
    { id: 'flyers', name: 'Flyers & Leaflets', price: '₹799 / 500pcs', desc: 'Vibrant promotional mass prints.', image: assets.hero },
    { id: 'posters', name: 'Posters & Banners', price: '₹350 / pc', desc: 'Weather-resistant large format prints.', image: assets.hero },
    { id: 'standees', name: 'Roll-up Standees', price: '₹1,299 / pc', desc: 'Portable aluminum retractable stands.', image: assets.hero },
    { id: 'stickers', name: 'Stickers & Labels', price: '₹299 / sheet', desc: 'UV DTF waterproof custom die-cut sheets.', image: assets.hero },
  ],
  'Signage & Branding': [
    { id: 'acrylic-letters', name: 'Acrylic Letters', price: '₹45 / inch', desc: '3D laser-cut illuminated letters.', image: assets.hero },
    { id: 'neon-signs', name: 'LED Neon Signs', price: '₹2,499 / pc', desc: 'Custom flexible neon wall art.', image: assets.hero },
    { id: 'wall-graphics', name: 'Vinyl Wall Graphics', price: '₹65 / sq.ft', desc: 'Matte commercial wall wraps.', image: assets.hero },
    { id: 'sunpack-boards', name: 'Sunpack Boards', price: '₹180 / pc', desc: 'Lightweight election & outdoor display boards.', image: assets.hero },
  ],
  'Rigid & Packaging': [
    { id: 'rigid-boxes', name: 'Luxury Rigid Gift Boxes', price: '₹150 / pc', desc: 'Magnetic closure custom foil-stamped boxes.', image: assets.hero },
    { id: 'corrugated-mailers', name: 'Corrugated Mailers', price: '₹35 / pc', desc: 'E-commerce shipping custom printed boxes.', image: assets.hero },
    { id: 'paper-bags', name: 'Custom Paper Bags', price: '₹25 / pc', desc: 'Matte/Gloss laminated carry bags with rope handles.', image: assets.hero },
    { id: 'monocarton', name: 'Monocarton Packaging', price: '₹18 / pc', desc: 'Product retail folding cartons.', image: assets.hero },
  ],
  'Cards & Invitations': [
    { id: 'wedding-invitations', name: 'Wedding Invitations', price: '₹45 / pc', desc: 'Laser-cut intricate luxury box invitations.', image: assets.hero },
    { id: 'event-passes', name: 'Event Pass Cards', price: '₹25 / pc', desc: 'VIP holographic lamination passes.', image: assets.hero },
    { id: 'greeting-cards', name: 'Greeting Cards', price: '₹30 / pc', desc: 'Custom textured festival cards.', image: assets.hero },
    { id: 'custom-sleeves', name: 'Custom Sleeves', price: '₹15 / pc', desc: 'Belly bands and packaging sleeves.', image: assets.hero },
  ],
}

// --- 3D DISPLAY SHELF BAY WITH SAMPLE BOXES & FRAMES ---
const ShelfBay = ({ position, rotation, accentColor = '#D4020B' }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Back Architectural Panel */}
      <mesh position={[0, 0, -0.18]} receiveShadow>
        <boxGeometry args={[2.5, 4.2, 0.08]} />
        <meshStandardMaterial color="#141416" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Side Pillars */}
      <mesh position={[-1.2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 4.2, 0.45]} />
        <meshStandardMaterial color="#1f1f23" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[1.2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 4.2, 0.45]} />
        <meshStandardMaterial color="#1f1f23" roughness={0.4} metalness={0.3} />
      </mesh>

      {/* Glowing Red LED Strip Under Top Header */}
      <mesh position={[0, 1.95, 0.16]}>
        <boxGeometry args={[2.3, 0.05, 0.05]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={2.2} />
      </mesh>

      {/* 3 Display Shelves + Sample Props */}
      {[-1.1, 0.0, 1.1].map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          {/* Shelf Plank */}
          <mesh receiveShadow castShadow>
            <boxGeometry args={[2.32, 0.07, 0.44]} />
            <meshStandardMaterial color="#27272a" roughness={0.35} metalness={0.2} />
          </mesh>

          {/* Sample Rigid Boxes / Card Stacks Sitting on Shelf */}
          <RoundedBox args={[0.45, 0.32, 0.3]} radius={0.02} position={[-0.65, 0.2, 0.02]} castShadow>
            <meshStandardMaterial color={idx === 1 ? '#D4020B' : '#18181b'} roughness={0.3} metalness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.55, 0.22, 0.32]} radius={0.02} position={[0, 0.15, 0.02]} castShadow>
            <meshStandardMaterial color="#f4f4f5" roughness={0.35} />
          </RoundedBox>
          <RoundedBox args={[0.4, 0.38, 0.26]} radius={0.02} position={[0.68, 0.23, 0.02]} castShadow>
            <meshStandardMaterial color={idx === 0 ? '#D4020B' : '#27272a'} roughness={0.25} metalness={0.4} />
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

// --- ARCHITECTURAL 3D SHOWROOM ---
const Room = () => {
  const [frontTex, leftTex, rightTex, floorTex, doorTex, ceilingTex] = useTexture([
    assets.receptionWall,
    assets.leftWall,
    assets.rightWall,
    assets.floor,
    assets.doors,
    assets.ceiling,
  ])

  useEffect(() => {
    ;[frontTex, leftTex, rightTex, floorTex, ceilingTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace
    })
    floorTex.wrapS = THREE.RepeatWrapping
    floorTex.wrapT = THREE.RepeatWrapping
    floorTex.repeat.set(5, 5)
  }, [frontTex, leftTex, rightTex, floorTex, ceilingTex])

  return (
    <group>
      {/* Back Reception Wall */}
      <mesh position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial map={frontTex} roughness={0.6} />
      </mesh>

      {/* Left & Right Walls */}
      <mesh position={[-8, 0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial map={leftTex} roughness={0.7} />
      </mesh>
      <mesh position={[8, 0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial map={rightTex} roughness={0.7} />
      </mesh>

      {/* Polished Showroom Floor with Subtle Reflections */}
      <mesh position={[0, -2.6, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <MeshReflectorMaterial
          map={floorTex}
          blur={[300, 100]}
          resolution={512}
          mixBlur={0.85}
          mixStrength={0.45}
          roughness={0.35}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#d4d4d8"
          metalness={0.15}
        />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={ceilingTex} roughness={0.8} />
      </mesh>

      {/* Entrance Glass Doors Behind */}
      <mesh position={[0, 0, 8]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial map={doorTex} transparent={true} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Architectural Recessed Ceiling Light Panels */}
      {[-4.5, 0, 4.5].map((z, i) => (
        <mesh key={i} position={[0, 4.42, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.5, 0.55]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.6} />
        </mesh>
      ))}

      {/* Central Reception / Sample Consultation Counter */}
      <group position={[0, -1.85, -4.5]}>
        <RoundedBox args={[3.6, 1.45, 1.1]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color="#121214" roughness={0.3} metalness={0.2} />
        </RoundedBox>
        {/* Red Accent Front Strip */}
        <mesh position={[0, 0.1, 0.56]}>
          <boxGeometry args={[3.4, 0.14, 0.04]} />
          <meshStandardMaterial color="#D4020B" emissive="#D4020B" emissiveIntensity={1.2} />
        </mesh>
        {/* Countertop */}
        <RoundedBox args={[3.8, 0.1, 1.25]} radius={0.02} position={[0, 0.76, 0]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.2} metalness={0.4} />
        </RoundedBox>
      </group>

      {/* 5 REAL 3D DISPLAY SHELF BAYS ALONG LEFT & RIGHT WALLS */}
      <ShelfBay position={[-7.72, -0.45, -3.2]} rotation={[0, Math.PI / 2, 0]} />
      <ShelfBay position={[-7.72, -0.45, 0]} rotation={[0, Math.PI / 2, 0]} />
      <ShelfBay position={[-7.72, -0.45, 3.2]} rotation={[0, Math.PI / 2, 0]} />

      <ShelfBay position={[7.72, -0.45, -2.0]} rotation={[0, -Math.PI / 2, 0]} />
      <ShelfBay position={[7.72, -0.45, 2.0]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  )
}

// --- FIRST-PERSON WASD + MOUSE LOOK CONTROLLER ---
const FirstPersonController = ({ hasEntered, activeCategory, isFlyingRef, onPointerLockChange }) => {
  const { camera, gl } = useThree()
  const keys = useRef({})
  const yaw = useRef(0)
  const pitch = useRef(0)
  const isDragging = useRef(false)
  const lastMouse = useRef({ x: 0, y: 0 })

  const syncAnglesFromCamera = () => {
    const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ')
    yaw.current = euler.y
    pitch.current = euler.x
  }

  useEffect(() => {
    camera.rotation.order = 'YXZ'
    if (!hasEntered) {
      camera.position.set(0, -0.4, 6.2)
      camera.quaternion.set(0, 0, 0, 1)
      syncAnglesFromCamera()
    } else if (hasEntered && !activeCategory) {
      isFlyingRef.current = true
      gsap.to(camera.position, {
        x: 0,
        y: -0.4,
        z: 1.5,
        duration: 1.4,
        ease: 'power3.inOut',
      })
      gsap.to(camera.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.4,
        ease: 'power3.inOut',
        onComplete: () => {
          syncAnglesFromCamera()
          isFlyingRef.current = false
        },
      })
    }
  }, [hasEntered, activeCategory, camera, isFlyingRef])

  useEffect(() => {
    const handleKeyDown = (e) => {
      keys.current[e.code] = true
    }
    const handleKeyUp = (e) => {
      keys.current[e.code] = false
    }

    const dom = gl.domElement

    const handleMouseDown = (e) => {
      if (!hasEntered || activeCategory) return
      isDragging.current = true
      lastMouse.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseUp = () => {
      isDragging.current = false
    }

    const handleMouseMove = (e) => {
      if (!hasEntered || activeCategory || isFlyingRef.current) return

      if (document.pointerLockElement === dom) {
        yaw.current -= e.movementX * 0.0022
        pitch.current -= e.movementY * 0.0022
        pitch.current = Math.max(-Math.PI / 2.4, Math.min(Math.PI / 2.4, pitch.current))
      } else if (isDragging.current) {
        const dx = e.clientX - lastMouse.current.x
        const dy = e.clientY - lastMouse.current.y
        lastMouse.current = { x: e.clientX, y: e.clientY }
        yaw.current -= dx * 0.0032
        pitch.current -= dy * 0.0032
        pitch.current = Math.max(-Math.PI / 2.4, Math.min(Math.PI / 2.4, pitch.current))
      }
    }

    const handleLockChange = () => {
      onPointerLockChange(document.pointerLockElement === dom)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    dom.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('pointerlockchange', handleLockChange)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      dom.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('pointerlockchange', handleLockChange)
    }
  }, [hasEntered, activeCategory, gl, isFlyingRef, onPointerLockChange])

  useFrame((_, delta) => {
    if (!hasEntered || activeCategory || isFlyingRef.current) return

    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw.current
    camera.rotation.x = pitch.current

    const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current))
    const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current))
    const velocity = new THREE.Vector3()

    if (keys.current['KeyW'] || keys.current['ArrowUp']) velocity.add(forward)
    if (keys.current['KeyS'] || keys.current['ArrowDown']) velocity.sub(forward)
    if (keys.current['KeyD'] || keys.current['ArrowRight']) velocity.add(right)
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) velocity.sub(right)

    if (velocity.lengthSq() > 0) {
      const speed = keys.current['ShiftLeft'] ? 7.2 : 4.5
      velocity.normalize().multiplyScalar(speed * delta)
      camera.position.add(velocity)

      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.1, 6.1)
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -6.4, 6.8)
    }
  })

  return null
}

// --- FLOATING INTERACTIVE SHOWROOM PLAQUE ---
const CategoryMarker = ({
  position,
  rotation,
  label,
  targetPos,
  lookAtPos,
  onShelfArrived,
  activeCategory,
  hasEntered,
  isFlyingRef,
}) => {
  const { camera } = useThree()

  const handleNavigate = () => {
    if (document.pointerLockElement) {
      document.exitPointerLock()
    }
    isFlyingRef.current = true
    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 1.35,
      ease: 'power3.inOut',
    })

    const dummyCamera = camera.clone()
    dummyCamera.position.set(...targetPos)
    dummyCamera.lookAt(...lookAtPos)
    const targetEuler = new THREE.Euler().setFromQuaternion(dummyCamera.quaternion, 'YXZ')

    gsap.to(camera.rotation, {
      x: targetEuler.x,
      y: targetEuler.y,
      z: 0,
      duration: 1.35,
      ease: 'power3.inOut',
      onComplete: () => {
        isFlyingRef.current = false
        onShelfArrived(label)
      },
    })
  }

  if (!hasEntered || activeCategory) return null

  return (
    <mesh position={position} rotation={rotation}>
      <Html transform distanceFactor={3.2}>
        <button
          onClick={handleNavigate}
          className="group flex items-center gap-2 bg-[#D4020B]/95 backdrop-blur-md text-white px-5 py-2.5 font-bold uppercase tracking-widest text-xs rounded-full shadow-[0_0_25px_rgba(212,2,11,0.75)] hover:bg-white hover:text-[#D4020B] transition-all border border-white/30 cursor-pointer whitespace-nowrap"
        >
          <span className="w-2 h-2 rounded-full bg-white group-hover:bg-[#D4020B] animate-ping" />
          <span>{label}</span>
        </button>
      </Html>
    </mesh>
  )
}

// --- MAIN COMPONENT ---
const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [hasEntered, setHasEntered] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isPointerLocked, setIsPointerLocked] = useState(false)
  const isFlyingRef = useRef(false)
  const canvasWrapperRef = useRef(null)

  // Order & Artwork Method States ('upload' | 'hire' | 'studio')
  const [quantity, setQuantity] = useState(100)
  const [artworkMode, setArtworkMode] = useState('upload')
  const [uploadedFile, setUploadedFile] = useState(null)
  const [designerNotes, setDesignerNotes] = useState('')
  const { addToCart } = useCart()
  const [bagAnimProduct, setBagAnimProduct] = useState(null)
  const [bagBtnState, setBagBtnState] = useState('idle')
  const [contactAnim, setContactAnim] = useState(null)
  const [customProductNumber, setCustomProductNumber] = useState('')
  const [liveProductsMap, setLiveProductsMap] = useState({})
  const [swipeToastMsg, setSwipeToastMsg] = useState('')
  const [studioApproved, setStudioApproved] = useState(false)
  const [isStudioOpen, setIsStudioOpen] = useState(false)
  const [showCheckoutAnimation, setShowCheckoutAnimation] = useState(false)
  const [toastMessage, setToastMessage] = useState(false)

  // Fetch live Admin-uploaded products
  useEffect(() => {
    api.get('/products')
      .then((res) => {
        const grouped = {}
        ;(res?.products || []).forEach((prod) => {
          const cat = prod.category || 'Business & Stationery'
          if (!grouped[cat]) grouped[cat] = []
          grouped[cat].push({
            id: prod.slug || prod._id,
            _id: prod._id,
            productNumber: prod.productNumber,
            name: prod.name,
            unitPriceRupees: Number(prod.unitPriceRupees) || 0,
            minQty: Number(prod.minQty) || 1,
            price: `₹${Number(prod.unitPriceRupees || 0).toFixed(2)} / pc`,
            desc: prod.desc || 'Custom print product.',
            inStock: prod.inStock !== false,
            image: prod.image || assets.hero,
          })
        })
        setLiveProductsMap(grouped)
      })
      .catch(() => setLiveProductsMap({}))
  }, [])

  // Sync URL query params (?category=..., ?product=..., ?search=..., ?studio=open)
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    const productParam = searchParams.get('product')
    const searchParam = searchParams.get('search')
    const studioParam = searchParams.get('studio')

    if (studioParam === 'open') {
      setHasEntered(true)
      setIsStudioOpen(true)
    }

    if (searchParam) {
      const q = searchParam.toLowerCase()
      for (const [catName, items] of Object.entries(liveProductsMap)) {
        const matchedProd = items.find(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.desc || '').toLowerCase().includes(q) ||
            (p.productNumber || '').toLowerCase().includes(q)
        )
        if (matchedProd) {
          setHasEntered(true)
          setActiveCategory(catName)
          setSelectedProduct(matchedProd)
          return
        }
        if (catName.toLowerCase().includes(q)) {
          setHasEntered(true)
          setActiveCategory(catName)
          setSelectedProduct(null)
          return
        }
      }
      setHasEntered(true)
      const firstCat = Object.keys(liveProductsMap)[0] || 'Business & Stationery'
      setActiveCategory(firstCat)
      setSelectedProduct(null)
      return
    }

    if (categoryParam) {
      setHasEntered(true)
      setActiveCategory(categoryParam)
      const list = liveProductsMap[categoryParam] || []
      if (productParam) {
        const found = list.find((p) => p.id === productParam || p.id.startsWith(productParam))
        setSelectedProduct(found || null)
      } else {
        setSelectedProduct(null)
      }
    }
  }, [searchParams, liveProductsMap])

  useEffect(() => {
    if (showHelp) {
      const timer = setTimeout(() => setShowHelp(false), 7500)
      return () => clearTimeout(timer)
    }
  }, [showHelp])

  const handleEnterStore = () => {
    setHasEntered(true)
    setTimeout(() => {
      setShowHelp(true)
    }, 1400)
  }

  const handleResetCamera = () => {
    setActiveCategory(null)
    setSelectedProduct(null); if (activeCategory) setSearchParams({ category: activeCategory }); else setSearchParams({})
    setIsStudioOpen(false)
    setSearchParams({})
  }

  const toggleFreeLook = () => {
    const canvas = canvasWrapperRef.current?.querySelector('canvas')
    if (!canvas) return
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock()
    } else {
      canvas.requestPointerLock?.()
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) setUploadedFile(file)
  }

  useEffect(() => {
    const q = (searchParams.get('q') || '').trim().toLowerCase()
    if (!q) return
    for (const [cat, list] of Object.entries(liveProductsMap)) {
      const match = list.find(
        (item) => item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.id.includes(q)
      )
      if (match) {
        setSelectedCategory(cat)
        setSelectedProduct(match)
        break
      }
    }
  }, [searchParams])

  const handleRequestQuote = () => {
    setShowCheckoutAnimation(true)
    setTimeout(() => {
      setShowCheckoutAnimation(false)
      setToastMessage(true)

      const phone = '919179107299'
      let designStatus = ''
      if (artworkMode === 'upload') {
        designStatus = `Upload Own Design (${uploadedFile ? uploadedFile.name : 'Will share file on WhatsApp'})`
      } else if (artworkMode === 'hire') {
        designStatus = `Hire print it red Designer${designerNotes.trim() ? ` — Brief: ${designerNotes.trim()}` : ''}`
      } else {
        designStatus = 'Created in print it red 3D Studio'
      }

      const message = encodeURIComponent(
        `Hello print it red, I would like to request a quote:\n\n` +
          `*Product:* ${selectedProduct.name}\n` +
          `*Quantity:* ${quantity} pcs\n` +
          `*Artwork Option:* ${designStatus}\n\n` +
          `Please share pricing and timeline.`
      )

      setTimeout(() => {
        window.open(`https://wa.me/${phone}?text=${message}`, '_blank')
        setToastMessage(false)
      }, 1500)
    }, 2000)
  }

  return (
    <div
      ref={canvasWrapperRef}
      className="relative w-full h-screen bg-black overflow-hidden pt-20 md:pt-28 select-none"
    >
      {/* 3D Canvas */}
      <Canvas shadows camera={{ position: [0, -0.4, 6.2], fov: 55 }} className="z-10">
        <fog attach="fog" args={['#09090b', 6, 22]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[0, 6, 2]} intensity={1.1} castShadow />

        {/* Warm Gallery Spotlights Aimed at Left & Right Display Bays */}
        <spotLight position={[-4.5, 3.8, -3.2]} angle={0.45} penumbra={0.8} intensity={2.2} color="#fff7ed" />
        <spotLight position={[-4.5, 3.8, 0]} angle={0.45} penumbra={0.8} intensity={2.2} color="#fff7ed" />
        <spotLight position={[-4.5, 3.8, 3.2]} angle={0.45} penumbra={0.8} intensity={2.2} color="#fff7ed" />
        <spotLight position={[4.5, 3.8, -2.0]} angle={0.45} penumbra={0.8} intensity={2.2} color="#fff7ed" />
        <spotLight position={[4.5, 3.8, 2.0]} angle={0.45} penumbra={0.8} intensity={2.2} color="#fff7ed" />

        <Suspense fallback={null}>
          <Room />
          <FirstPersonController
            hasEntered={hasEntered}
            activeCategory={activeCategory}
            isFlyingRef={isFlyingRef}
            onPointerLockChange={setIsPointerLocked}
          />

          <CategoryMarker
            label="Business & Stationery"
            position={[-7.35, 1.35, -3.2]}
            rotation={[0, Math.PI / 2, 0]}
            targetPos={[-4.2, -0.4, -3.2]}
            lookAtPos={[-7.8, -0.4, -3.2]}
            onShelfArrived={setActiveCategory}
            activeCategory={activeCategory}
            hasEntered={hasEntered}
            isFlyingRef={isFlyingRef}
          />
          <CategoryMarker
            label="Marketing & Signage"
            position={[-7.35, 1.35, 0]}
            rotation={[0, Math.PI / 2, 0]}
            targetPos={[-4.2, -0.4, 0]}
            lookAtPos={[-7.8, -0.4, 0]}
            onShelfArrived={setActiveCategory}
            activeCategory={activeCategory}
            hasEntered={hasEntered}
            isFlyingRef={isFlyingRef}
          />
          <CategoryMarker
            label="Signage & Branding"
            position={[-7.35, 1.35, 3.2]}
            rotation={[0, Math.PI / 2, 0]}
            targetPos={[-4.2, -0.4, 3.2]}
            lookAtPos={[-7.8, -0.4, 3.2]}
            onShelfArrived={setActiveCategory}
            activeCategory={activeCategory}
            hasEntered={hasEntered}
            isFlyingRef={isFlyingRef}
          />
          <CategoryMarker
            label="Rigid & Packaging"
            position={[7.35, 1.35, -2.0]}
            rotation={[0, -Math.PI / 2, 0]}
            targetPos={[4.2, -0.4, -2.0]}
            lookAtPos={[7.8, -0.4, -2.0]}
            onShelfArrived={setActiveCategory}
            activeCategory={activeCategory}
            hasEntered={hasEntered}
            isFlyingRef={isFlyingRef}
          />
          <CategoryMarker
            label="Cards & Invitations"
            position={[7.35, 1.35, 2.0]}
            rotation={[0, -Math.PI / 2, 0]}
            targetPos={[4.2, -0.4, 2.0]}
            lookAtPos={[7.8, -0.4, 2.0]}
            onShelfArrived={setActiveCategory}
            activeCategory={activeCategory}
            hasEntered={hasEntered}
            isFlyingRef={isFlyingRef}
          />

          <Environment preset="city" />
        </Suspense>
      </Canvas>

      {/* HUD CONTROLS BAR (WASD + MOUSE LOOK) */}
      {hasEntered && !activeCategory && (
        <div className="absolute bottom-5 left-6 z-30 flex flex-wrap items-center gap-3 pointer-events-auto">
          <div className="bg-black/80 backdrop-blur-md border border-white/15 text-white px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-2xl">
            <div className="flex items-center gap-1 text-[11px] font-mono">
              <kbd className="px-2 py-0.5 bg-white/15 rounded border border-white/20 font-bold">W</kbd>
              <kbd className="px-2 py-0.5 bg-white/15 rounded border border-white/20 font-bold">A</kbd>
              <kbd className="px-2 py-0.5 bg-white/15 rounded border border-white/20 font-bold">S</kbd>
              <kbd className="px-2 py-0.5 bg-white/15 rounded border border-white/20 font-bold">D</kbd>
              <span className="text-neutral-300 ml-1">Walk</span>
            </div>
            <span className="text-white/20">|</span>
            <span className="text-[11px] font-mono text-neutral-300">
              {isPointerLocked ? 'Move Mouse to Look (ESC to unlock)' : 'Drag Mouse to Look'}
            </span>
          </div>

          <button
            onClick={toggleFreeLook}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border backdrop-blur-md transition-all cursor-pointer shadow-xl ${
              isPointerLocked
                ? 'bg-[#D4020B] border-[#D4020B] text-white'
                : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
            }`}
          >
            {isPointerLocked ? 'Free-Look Active (ESC)' : 'Lock Mouse (FPS Walk)'}
          </button>
        </div>
      )}

      {/* ENTRY SCREEN OVERLAY */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-50 bg-black/65 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-auto px-4"
          >
            <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-lg text-center">
              Virtual 3D Store
            </h1>
            <p className="text-neutral-300 text-sm md:text-base uppercase tracking-widest mb-8 text-center max-w-md">
              Walk inside our digital showroom with WASD & Mouse to explore printing & packaging displays.
            </p>
            <button
              onClick={handleEnterStore}
              className="bg-[#D4020B] text-white px-8 py-4 font-bold uppercase tracking-widest text-sm rounded shadow-2xl hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              Enter Store
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HELP PROMPT */}
      <AnimatePresence>
        {showHelp && !activeCategory && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute top-28 left-1/2 -translate-x-1/2 z-40 bg-white/95 backdrop-blur shadow-2xl text-black px-6 py-3 rounded-full flex items-center gap-3 pointer-events-auto border border-neutral-200"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#D4020B] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Use W A S D to walk around, drag mouse to look, and click any red shelf tag.
            </span>
            <button onClick={() => setShowHelp(false)} className="text-neutral-400 hover:text-black font-bold ml-1">
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Camera Button */}
      <button
        onClick={handleResetCamera}
        className={`absolute top-24 left-6 z-40 px-5 py-2.5 bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded shadow-2xl hover:bg-white hover:text-black transition-all duration-300 cursor-pointer border border-red-500 ${
          activeCategory ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        ⟲ Back to Showroom
      </button>

      {/* 2D Overlay: Sub-Products Grid */}
      <AnimatePresence>
        {activeCategory && !selectedProduct && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute inset-x-0 bottom-0 top-20 bg-black/90 backdrop-blur-md z-30 p-6 md:p-12 overflow-y-auto flex flex-col items-center pointer-events-auto"
          >
            <div className="max-w-6xl w-full pt-12">
              <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-2 border-b border-red-600 pb-2">
                {activeCategory}
              </h2>
              <p className="text-neutral-400 text-xs uppercase tracking-widest mb-8">
                Select a product to view specifications & pricing
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pb-20">
                {(!liveProductsMap[activeCategory] || liveProductsMap[activeCategory].length === 0) ? (<div className='col-span-full py-12 text-center text-neutral-400 text-sm'>No products published in this category yet. Upload products from the Admin Panel.</div>) : liveProductsMap[activeCategory].map((prod, idx) => (
                  <motion.div
                    key={prod.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => {
                      setSelectedProduct(prod)
                      setSearchParams({ category: activeCategory, product: prod.id })
                    }}
                    className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden cursor-pointer hover:border-[#D4020B] transition-all group shadow-xl flex flex-col pointer-events-auto"
                  >
                    <div className="h-48 w-full bg-neutral-800 overflow-hidden relative">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-grow justify-between">
                      <div>
                        <h3 className="text-white font-bold text-lg group-hover:text-[#D4020B] transition-colors">
                          {prod.name}
                        </h3>
                        <p className="text-neutral-400 text-xs mt-1">{prod.desc}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-neutral-800 flex justify-between items-center">
                        <span className="text-[#D4020B] font-black text-sm">{prod.price}</span>
                        <span className="text-xs uppercase tracking-widest text-white font-bold underline">
                          Explore →
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2D Overlay: Product Detail Page */}
      <AnimatePresence>
        {selectedProduct && !showCheckoutAnimation && !toastMessage && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="absolute inset-0 bg-white text-black z-40 pt-24 md:pt-28 overflow-y-auto px-6 md:px-16 pb-12 pointer-events-auto"
          >
            <div className="max-w-6xl mx-auto">
              <button
                onClick={() => { setSelectedProduct(null); if (activeCategory) setSearchParams({ category: activeCategory }); else setSearchParams({}); }}
                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-[#D4020B] mb-8 cursor-pointer pointer-events-auto transition-colors"
              >
                ← Back to {activeCategory}
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="bg-neutral-100 rounded-2xl h-[500px] overflow-hidden flex items-center justify-center p-8 border border-neutral-200">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-full object-contain drop-shadow-xl"
                  />
                </div>

                <div className="flex flex-col justify-center">
                  <h1 className="text-4xl font-black uppercase tracking-tight">{selectedProduct.name}</h1>
                  <p className="text-2xl font-black text-[#D4020B] mt-2">{selectedProduct.price}</p>
                  <p className="text-neutral-600 text-sm mt-4 leading-relaxed">{selectedProduct.desc}</p>

                  {/* QUANTITY SELECTOR */}
                  <div className="mt-8 border-t border-neutral-200 pt-6">
                    <label className="block text-xs uppercase font-bold tracking-widest mb-3 text-neutral-500">
                      Select Quantity
                    </label>
                    <div className="flex items-center gap-4 bg-neutral-100 w-fit p-1.5 rounded-xl border border-neutral-200">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(50, quantity - 50))}
                        className="w-10 h-10 bg-white rounded-lg shadow hover:bg-[#D4020B] hover:text-white transition-colors font-bold text-lg cursor-pointer"
                      >
                        -
                      </button>
                      <motion.span
                        key={quantity}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="w-16 text-center font-black text-xl"
                      >
                        {quantity}
                      </motion.span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 50)}
                        className="w-10 h-10 bg-white rounded-lg shadow hover:bg-[#D4020B] hover:text-white transition-colors font-bold text-lg cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* 3 ARTWORK OPTIONS: UPLOAD / HIRE OUR DESIGNER / DESIGN IN OUR STUDIO */}
                  <div className="mt-8 border-t border-neutral-200 pt-6">
                    <label className="block text-xs uppercase font-bold tracking-widest mb-4 text-neutral-500">
                      Choose Artwork Method
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
                      <button
                        type="button"
                        onClick={() => setArtworkMode('upload')}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          artworkMode === 'upload'
                            ? 'bg-black text-white border-black shadow-lg'
                            : 'bg-neutral-100 text-neutral-700 border-neutral-200 hover:border-black'
                        }`}
                      >
                        <div className="text-xs font-black uppercase tracking-wider">1. Upload Design</div>
                        <div className="text-[11px] opacity-75 mt-0.5">.CDR, .PDF, .AI ready</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setArtworkMode('hire')}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          artworkMode === 'hire'
                            ? 'bg-black text-white border-black shadow-lg'
                            : 'bg-neutral-100 text-neutral-700 border-neutral-200 hover:border-black'
                        }`}
                      >
                        <div className="text-xs font-black uppercase tracking-wider">2. Hire Our Designer</div>
                        <div className="text-[11px] opacity-75 mt-0.5">Custom layout by experts</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setArtworkMode('studio')
                          setIsStudioOpen(true)
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                          artworkMode === 'studio'
                            ? 'bg-[#D4020B] text-white border-[#D4020B] shadow-lg shadow-[#D4020B]/30'
                            : 'bg-red-50 text-[#D4020B] border-red-200 hover:bg-[#D4020B] hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-black uppercase tracking-wider">3. Make in Studio</div>
                        <div className="text-[11px] opacity-90 mt-0.5">Live 3D + Safe Print Tool</div>
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {artworkMode === 'upload' && (
                        <motion.div
                          key="upload"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <UploadCircleButton
                            uploadedFileName={uploadedFile?.name}
                            onFileSelected={(file) => {
                              setUploadedFile(file)
                              setSwipeToastMsg(`Artwork "${file.name}" uploaded successfully`)
                            }}
                          />
                          {uploadedFile && (
                            <div className="mt-4 p-4 bg-neutral-100 border border-neutral-200 rounded-lg flex items-center gap-3">
                              <div className="w-8 h-8 bg-[#D4020B] text-white rounded flex items-center justify-center text-[10px] font-bold">
                                FILE
                              </div>
                              <span className="text-sm font-bold truncate text-black">{uploadedFile.name}</span>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {artworkMode === 'hire' && (
                        <motion.div
                          key="hire"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-5 bg-neutral-100 border border-neutral-200 rounded-xl flex flex-col gap-3"
                        >
                          <div>
                            <p className="text-sm font-black text-black">
                              Work 1-on-1 With Our In-House Graphic Designers
                            </p>
                            <p className="text-xs text-neutral-600 leading-relaxed mt-1">
                              Share your logo, text, or rough idea—our team sets up exact bleed, foil plates, and die-lines before printing.
                            </p>
                          </div>
                          <textarea
                            rows={2}
                            value={designerNotes}
                            onChange={(e) => setDesignerNotes(e.target.value)}
                            placeholder="Optional: Mention brand colors, text to include, or style preference..."
                            className="w-full p-3 rounded-lg bg-white border border-neutral-300 text-xs text-black placeholder:text-neutral-400 focus:outline-none focus:border-[#D4020B]"
                          />
                        </motion.div>
                      )}

                      {artworkMode === 'studio' && (
                        <motion.div
                          key="studio"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-5 bg-neutral-950 text-white rounded-xl flex items-center justify-between gap-4 border border-neutral-800"
                        >
                          <div>
                            <p className="text-sm font-black text-white">Interactive 3D Print Studio Ready</p>
                            <p className="text-xs text-neutral-400 mt-0.5">
                              Design with live bleed & safe area guides while previewing your 3D product in real time.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsStudioOpen(true)}
                            className="px-4 py-2.5 rounded-lg bg-[#D4020B] hover:bg-[#b00108] text-white text-xs font-bold uppercase tracking-wider shrink-0 cursor-pointer"
                          >
                            Open Studio →
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="mt-8 p-4 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-neutral-600">
                        ₹{(Number(selectedProduct.unitPriceRupees) || 0).toFixed(2)} × {Math.max(1, Number(quantity) || 1)} pcs
                      </span>
                      <span className="text-lg font-black text-[#D4020B]">
                        Total: ₹{((Number(selectedProduct.unitPriceRupees) || 0) * Math.max(1, Number(quantity) || 1)).toFixed(2)}
                      </span>
                    </div>
                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (artworkMode === 'upload' && !uploadedFile) {
                            setSwipeToastMsg('Please upload your print file, approve in PIR Studio, or select Hire Designer first.')
                            return
                          }
                          if (artworkMode === 'studio' && !studioApproved) {
                            setSwipeToastMsg('Please open PIR Studio and click Approve & Attach Design first.')
                            return
                          }
                          const unitRupees = Number(selectedProduct.unitPriceRupees) || 0
                          const qty = Math.max(1, Number(quantity) || selectedProduct.minQty || 1)
                          const unitPriceInPaise = Math.max(1, Math.round(unitRupees * 100))
                          const subtotalInPaise = Math.round(unitPriceInPaise * qty)
                          addToCart({
                            productSlug: selectedProduct.id,
                            productNumber: customProductNumber || selectedProduct.productNumber || selectedProduct.id.toUpperCase(),
                            title: selectedProduct.name,
                            quantity: qty,
                            unitPriceInPaise,
                            subtotalInPaise,
                            artworkMode: artworkMode === 'hire' ? 'HIRE_DESIGNER' : artworkMode === 'studio' ? 'STUDIO_APPROVED' : 'UPLOAD',
                            artworkFileName: uploadedFile?.name || '',
                            designerNotes: designerNotes || '',
                            specs: { size: 'Standard', gsm: 350, lamination: 'Matte', shapeCut: false },
                          })
                          setBagBtnState('adding')
                          setBagAnimProduct(selectedProduct.name)
                          setTimeout(() => setBagBtnState('added'), 550)
                          setTimeout(() => { setBagAnimProduct(null); setBagBtnState('idle') }, 1800)
                        }}
                        disabled={selectedProduct.inStock === false}
                        className={`transition-all duration-300 font-bold uppercase tracking-widest shadow-xl cursor-pointer pointer-events-auto flex items-center justify-center mx-auto disabled:opacity-40 disabled:cursor-not-allowed ${
                          bagBtnState === 'adding'
                            ? 'w-14 h-14 rounded-full bg-black text-white border-2 border-[#D4020B]'
                            : bagBtnState === 'added'
                            ? 'w-full py-4 rounded bg-emerald-600 text-white'
                            : 'w-full py-4 rounded bg-[#D4020B] text-white hover:bg-black'
                        }`}
                      >
                        {selectedProduct.inStock === false ? 'Out of Stock' : bagBtnState === 'adding' ? '...' : bagBtnState === 'added' ? 'Added to Bag ✓' : 'Add to Print Bag'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setContactAnim('whatsapp')
                          setTimeout(() => {
                            setContactAnim(null)
                            handleRequestQuote()
                          }, 1400)
                        }}
                        className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest rounded shadow-xl hover:bg-[#D4020B] transition-colors cursor-pointer pointer-events-auto"
                      >
                        Order via WhatsApp
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setContactAnim('call')
                          setTimeout(() => {
                            setContactAnim(null)
                            window.location.href = 'tel:+919179107299'
                          }, 1400)
                        }}
                        className="flex-1 py-3 bg-neutral-100 text-black border border-neutral-300 font-bold text-xs uppercase tracking-widest rounded hover:bg-[#D4020B] hover:text-white hover:border-[#D4020B] transition-colors cursor-pointer pointer-events-auto"
                      >
                        Call Print Desk (+91 91791 07299)
                      </button>
                      <SlingButton
                        ariaLabel="Sling to Send Quote"
                        padColor="#D4020B"
                        iconColor="#ffffff"
                        accentColor="#D4020B"
                        wellColor="#18181b"
                        bandColor="#52525b"
                        size={46}
                        onSend={() => {
                          setSwipeToastMsg('Quote request launched!')
                          handleRequestQuote()
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-SCREEN INTERACTIVE CANVA-STYLE DESIGN STUDIO */}
      <AnimatePresence>
        {isStudioOpen && selectedProduct && (
          <DesignStudio
            product={selectedProduct}
            quantity={quantity}
            onClose={() => setIsStudioOpen(false)}
            onApproveDesign={() => {
              setStudioApproved(true)
              setArtworkMode('studio')
              setSwipeToastMsg('PIR Studio design approved & attached!')
            }}
          />
        )}
      </AnimatePresence>

      {/* Red Carry Bag Animation Drop */}
      <AnimatePresence>
        {showCheckoutAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/90 backdrop-blur-sm z-[60] flex items-center justify-center pointer-events-auto"
          >
            <motion.div
              initial={{ y: -500, scale: 0.5, rotate: -10 }}
              animate={{ y: 0, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 15 }}
              className="w-64 h-80 bg-[#D4020B] rounded-b-3xl shadow-2xl flex flex-col items-center justify-center p-6 border-4 border-[#b00108] relative"
            >
              <div className="absolute -top-10 w-24 h-12 border-4 border-[#b00108] rounded-t-full"></div>
              <span className="text-white font-black text-4xl tracking-tighter uppercase font-serif">P</span>
              <span className="text-white/90 text-xs tracking-widest uppercase mt-3 font-bold">print it red</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <HandToBagAnimation isOpen={Boolean(bagAnimProduct)} productName={bagAnimProduct} />
      <ContactActionOverlay activeAction={contactAnim} />
      <SwipeToast
        open={Boolean(swipeToastMsg)}
        title="Action Completed"
        description={swipeToastMsg}
        onClose={() => setSwipeToastMsg('')}
      />
      {/* Dynamic Island Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ y: -100, scale: 0.5, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -100, scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="absolute top-10 left-1/2 -translate-x-1/2 z-[70] bg-black text-white px-6 py-4 rounded-full flex items-center gap-4 shadow-2xl pointer-events-none border border-neutral-800"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#D4020B] animate-pulse" />
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase tracking-widest text-white">Quote Requested</span>
              <span className="text-[10px] text-neutral-400 mt-0.5">Redirecting to WhatsApp...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Products