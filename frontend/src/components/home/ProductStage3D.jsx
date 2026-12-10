import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Float,
  RoundedBox,
} from '@react-three/drei'
import * as THREE from 'three'

// High-resolution procedural texture with realistic paper grain & print typography
function useRealisticPrintTexture(title, subtitle, detail, bgColor, accentColor, textColor = '#ffffff') {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')

    // Base stock fill
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, 1024, 1024)

    // Subtle realistic paper fiber grain (non-AI matte/uncoated feel)
    for (let i = 0; i < 14000; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const alpha = Math.random() * 0.045
      ctx.fillStyle = bgColor === '#ffffff' || bgColor === '#f5f5f5'
        ? `rgba(0,0,0,${alpha})`
        : `rgba(255,255,255,${alpha})`
      ctx.fillRect(x, y, 1.5, 1.5)
    }

    // Outer hairline trim frame
    ctx.strokeStyle = accentColor
    ctx.lineWidth = 10
    ctx.strokeRect(56, 56, 912, 912)

    // Corner registration crop marks
    ctx.strokeStyle = textColor
    ctx.lineWidth = 3
    const m = 34
    const len = 24
    ;[
      [m, m, 1, 1],
      [1024 - m, m, -1, 1],
      [m, 1024 - m, 1, -1],
      [1024 - m, 1024 - m, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy + dy * len)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx + dx * len, cy)
      ctx.stroke()
    })

    // Top firm mark
    ctx.fillStyle = accentColor
    ctx.font = '700 28px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('print it red', 512, 165)

    // Center title
    ctx.fillStyle = textColor
    ctx.font = '900 68px Arial, sans-serif'
    ctx.fillText(title.toLowerCase(), 512, 480)

    // Divider rule
    ctx.fillStyle = accentColor
    ctx.fillRect(392, 515, 240, 6)

    // Subtitle & stock spec
    ctx.fillStyle = textColor
    ctx.globalAlpha = 0.85
    ctx.font = '600 30px Arial, sans-serif'
    ctx.fillText(subtitle, 512, 575)
    ctx.globalAlpha = 0.6
    ctx.font = '500 22px monospace'
    ctx.fillText(detail, 512, 625)
    ctx.globalAlpha = 1

    const texture = new THREE.CanvasTexture(canvas)
    texture.anisotropy = 16
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [title, subtitle, detail, bgColor, accentColor, textColor])
}

const SpecularCursorLight = ({ activeSweep }) => {
  const lightRef = useRef()
  useFrame(({ pointer, clock }) => {
    if (!lightRef.current) return
    if (activeSweep) {
      const t = clock.getElapsedTime() * 2.4
      lightRef.current.position.set(Math.sin(t) * 4.5, 2.8, 3.8)
      lightRef.current.intensity = 2.8
    } else {
      lightRef.current.position.x = THREE.MathUtils.lerp(lightRef.current.position.x, pointer.x * 5, 0.08)
      lightRef.current.position.y = THREE.MathUtils.lerp(lightRef.current.position.y, pointer.y * 4 + 2, 0.08)
      lightRef.current.intensity = 1.5
    }
  })
  return <pointLight ref={lightRef} position={[2, 2.5, 4]} color="#ffffff" distance={14} />
}

// 1. REALISTIC RIGID BOX (Kappa board wall thickness, inner tray cavity, hinged lid, satin ribbon)
const RigidBoxModel = ({ actions }) => {
  const lidRef = useRef()
  const insertRef = useRef()
  const ribbonRef = useRef()
  const lidTex = useRealisticPrintTexture('rigid box', '1200 GSM KAPPA BOARD', 'MATTE + SPOT UV', '#0d0d0d', '#D4020B', '#ffffff')
  const innerTex = useRealisticPrintTexture('print it red', 'VELVET DIE-CUT INSERT', 'CUSTOM FOAM CAVITY', '#D4020B', '#ffffff', '#ffffff')

  const { action1: isOpen, action2: isFoilFinish, action3: isExploded } = actions

  useFrame((_, delta) => {
    if (lidRef.current) {
      const targetRot = isExploded ? 0 : isOpen ? -Math.PI * 0.6 : 0
      const targetY = isExploded ? 1.35 : 0.38
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, delta * 6)
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, delta * 6)
    }
    if (insertRef.current) {
      const targetInsertY = isExploded ? 0.78 : 0.36
      insertRef.current.position.y = THREE.MathUtils.lerp(insertRef.current.position.y, targetInsertY, delta * 6)
    }
    if (ribbonRef.current) {
      const targetRibbonY = isExploded ? 1.05 : 0.01
      ribbonRef.current.position.y = THREE.MathUtils.lerp(ribbonRef.current.position.y, targetRibbonY, delta * 6)
    }
  })

  return (
    <group position={[0, -0.35, 0]}>
      {/* Base Rigid Tray */}
      <RoundedBox args={[2.6, 0.72, 2.0]} radius={0.025} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#121212" roughness={0.62} metalness={0.08} />
      </RoundedBox>

      {/* Inner Printed Bed */}
      <mesh ref={insertRef} position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.42, 1.82]} />
        <meshStandardMaterial map={innerTex} roughness={0.45} metalness={isFoilFinish ? 0.25 : 0.05} />
      </mesh>

      {/* Satin Ribbon Band (Red / Silver-White Foil) */}
      <mesh ref={ribbonRef} position={[0, 0.01, 0]}>
        <boxGeometry args={[2.64, 0.22, 2.04]} />
        <meshPhysicalMaterial
          color={isFoilFinish ? '#ffffff' : '#D4020B'}
          roughness={isFoilFinish ? 0.16 : 0.32}
          metalness={isFoilFinish ? 0.65 : 0.15}
          clearcoat={0.5}
        />
      </mesh>

      {/* Hinged Lid */}
      <group ref={lidRef} position={[0, 0.38, -1.0]}>
        <RoundedBox args={[2.66, 0.14, 2.06]} radius={0.02} smoothness={4} position={[0, 0.07, 1.0]} castShadow>
          <meshPhysicalMaterial
            map={lidTex}
            roughness={isFoilFinish ? 0.18 : 0.48}
            metalness={isFoilFinish ? 0.25 : 0.06}
            clearcoat={isFoilFinish ? 0.9 : 0.15}
            clearcoatRoughness={0.08}
          />
        </RoundedBox>
      </group>
    </group>
  )
}

// 2. REALISTIC VISITING CARDS (Visible paper core edge, 350 GSM velvet stock)
const VisitingCardsModel = ({ actions }) => {
  const groupRef = useRef()
  const card1Ref = useRef()
  const card2Ref = useRef()
  const card3Ref = useRef()

  const cardFront = useRealisticPrintTexture('your brand', '350 GSM VELVET MATTE', 'SPOT-UV + RED CORE', '#0a0a0a', '#D4020B', '#ffffff')
  const cardBack = useRealisticPrintTexture('print it red', 'COMMERCIAL PRESS', 'INDORE • PAN-INDIA', '#D4020B', '#ffffff', '#ffffff')

  const { action1: isFanned, action2: spotUvSweep, action3: isFlipped } = actions

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetFlip = isFlipped ? Math.PI : 0
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetFlip, delta * 6)
    }
    if (card1Ref.current && card2Ref.current && card3Ref.current) {
      card1Ref.current.rotation.z = THREE.MathUtils.lerp(card1Ref.current.rotation.z, isFanned ? -0.26 : 0, delta * 6)
      card1Ref.current.position.x = THREE.MathUtils.lerp(card1Ref.current.position.x, isFanned ? 0.45 : 0, delta * 6)
      card2Ref.current.rotation.z = THREE.MathUtils.lerp(card2Ref.current.rotation.z, isFanned ? 0.04 : 0.04, delta * 6)
      card3Ref.current.rotation.z = THREE.MathUtils.lerp(card3Ref.current.rotation.z, isFanned ? 0.32 : -0.04, delta * 6)
      card3Ref.current.position.x = THREE.MathUtils.lerp(card3Ref.current.position.x, isFanned ? -0.45 : 0, delta * 6)
    }
  })

  return (
    <group ref={groupRef}>
      <RoundedBox ref={card3Ref} args={[2.4, 1.38, 0.028]} radius={0.03} position={[0, 0, -0.075]} castShadow>
        <meshStandardMaterial map={cardBack} roughness={0.42} metalness={0.08} />
      </RoundedBox>
      <RoundedBox ref={card2Ref} args={[2.4, 1.38, 0.028]} radius={0.03} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial map={cardBack} roughness={0.42} metalness={0.08} />
      </RoundedBox>
      <RoundedBox ref={card1Ref} args={[2.4, 1.38, 0.028]} radius={0.03} position={[0, 0, 0.075]} castShadow>
        <meshPhysicalMaterial
          map={cardFront}
          roughness={spotUvSweep ? 0.14 : 0.44}
          metalness={spotUvSweep ? 0.22 : 0.06}
          clearcoat={spotUvSweep ? 1.0 : 0.25}
          clearcoatRoughness={0.05}
        />
      </RoundedBox>
    </group>
  )
}

// 3. REALISTIC TRI-FOLD BROCHURE
const BrochureModel = ({ actions }) => {
  const rootRef = useRef()
  const leftFlapRef = useRef()
  const rightFlapRef = useRef()
  const frontTex = useRealisticPrintTexture('brand lookbook', '300 GSM ART PAPER', 'TRI-FOLD CREASED', '#0f0f0f', '#D4020B', '#ffffff')
  const insideTex = useRealisticPrintTexture('print services', 'OFFSET • PACKAGING • UV', 'print it red', '#f5f5f5', '#D4020B', '#0a0a0a')

  const { action1: isUnfolded, action2: isSilkGloss, action3: inspectCrease } = actions

  useFrame((_, delta) => {
    const leftTarget = isUnfolded ? 0.3 : 2.94
    const rightTarget = isUnfolded ? -0.3 : -2.94
    if (leftFlapRef.current) {
      leftFlapRef.current.rotation.y = THREE.MathUtils.lerp(leftFlapRef.current.rotation.y, leftTarget, delta * 6)
    }
    if (rightFlapRef.current) {
      rightFlapRef.current.rotation.y = THREE.MathUtils.lerp(rightFlapRef.current.rotation.y, rightTarget, delta * 6)
    }
    if (rootRef.current) {
      const targetRotX = inspectCrease ? -0.52 : 0.1
      const targetScale = inspectCrease ? 1.16 : 1.0
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, delta * 6)
      rootRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6)
    }
  })

  const paperRoughness = isSilkGloss ? 0.18 : 0.6
  const paperClearcoat = isSilkGloss ? 0.8 : 0.0

  return (
    <group ref={rootRef}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.15, 2.2, 0.018]} />
        <meshPhysicalMaterial map={insideTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
      </mesh>
      <group ref={leftFlapRef} position={[-0.575, 0, 0.012]}>
        <mesh position={[-0.575, 0, 0]} castShadow>
          <boxGeometry args={[1.15, 2.2, 0.018]} />
          <meshPhysicalMaterial map={frontTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
        </mesh>
      </group>
      <group ref={rightFlapRef} position={[0.575, 0, 0.012]}>
        <mesh position={[0.575, 0, 0]} castShadow>
          <boxGeometry args={[1.15, 2.2, 0.018]} />
          <meshPhysicalMaterial map={insideTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
        </mesh>
      </group>
    </group>
  )
}

// 4. REALISTIC INVITATION SUITE (Red/White/Black only)
const InvitationSuiteModel = ({ actions }) => {
  const groupRef = useRef()
  const insertRef = useRef()
  const envTex = useRealisticPrintTexture('royal invites', 'TEXTURED COTTON BOARD', 'LASER-CUT POCKET', '#170406', '#D4020B', '#ffffff')
  const cardTex = useRealisticPrintTexture('save the date', 'BESPOKE INVITATION', 'print it red', '#ffffff', '#D4020B', '#0a0a0a')

  const { action1: isPulledOut, action2: foilShimmer, action3: isFlipped } = actions

  useFrame((_, delta) => {
    if (insertRef.current) {
      const targetY = isPulledOut ? 1.1 : 0.08
      insertRef.current.position.y = THREE.MathUtils.lerp(insertRef.current.position.y, targetY, delta * 5)
    }
    if (groupRef.current) {
      const targetRotY = isFlipped ? Math.PI : 0
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 5)
    }
  })

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      <RoundedBox args={[1.9, 2.4, 0.1]} radius={0.02} castShadow>
        <meshStandardMaterial
          map={envTex}
          roughness={foilShimmer ? 0.24 : 0.58}
          metalness={foilShimmer ? 0.35 : 0.1}
        />
      </RoundedBox>
      <RoundedBox ref={insertRef} args={[1.74, 2.25, 0.032]} radius={0.015} position={[0, 0.08, 0.055]} castShadow>
        <meshPhysicalMaterial
          map={cardTex}
          roughness={foilShimmer ? 0.16 : 0.48}
          metalness={foilShimmer ? 0.25 : 0.05}
          clearcoat={foilShimmer ? 0.85 : 0.1}
        />
      </RoundedBox>
    </group>
  )
}

// 5. REALISTIC UV DTF STICKERS
const StickersModel = ({ actions }) => {
  const groupRef = useRef()
  const stickerRef = useRef()
  const sheetTex = useRealisticPrintTexture('uv dtf', '3D RAISED GLOSS', 'WATERPROOF TRANSFER', '#0f0f0f', '#D4020B', '#ffffff')

  const { action1: isPeeled, action2: highGloss, action3: largeSize } = actions

  useFrame((_, delta) => {
    if (stickerRef.current) {
      const targetZ = isPeeled ? 0.42 : 0.05
      const targetRotX = isPeeled ? Math.PI / 2 - 0.38 : Math.PI / 2
      stickerRef.current.position.z = THREE.MathUtils.lerp(stickerRef.current.position.z, targetZ, delta * 6)
      stickerRef.current.rotation.x = THREE.MathUtils.lerp(stickerRef.current.rotation.x, targetRotX, delta * 6)
    }
    if (groupRef.current) {
      const targetScale = largeSize ? 1.2 : 0.94
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6)
    }
  })

  return (
    <group ref={groupRef}>
      <RoundedBox args={[2.2, 2.2, 0.035]} radius={0.06} position={[0, 0, -0.04]} castShadow>
        <meshStandardMaterial color="#f4f4f5" roughness={0.55} />
      </RoundedBox>
      <mesh ref={stickerRef} position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.92, highGloss ? 0.08 : 0.035, 64]} />
        <meshPhysicalMaterial
          map={sheetTex}
          roughness={highGloss ? 0.08 : 0.38}
          metalness={0.12}
          clearcoat={highGloss ? 1.0 : 0.2}
          clearcoatRoughness={0.04}
        />
      </mesh>
    </group>
  )
}

const ProductStage3D = ({ activeModelKey, actions, onToggleAction1, resetSignal }) => {
  const controlsRef = useRef()

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  }, [resetSignal, activeModelKey])

  const anyActionActive = actions.action1 || actions.action2 || actions.action3

  return (
    <div className="relative w-full h-full min-h-[400px] lg:min-h-[580px] cursor-grab active:cursor-grabbing">
      <Canvas shadows camera={{ position: [0, 1.35, 4.4], fov: 40 }} dpr={[1, 2]}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 7, 5]} intensity={1.9} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-5, 3, -3]} intensity={0.8} color="#ffffff" />
        <pointLight position={[-4, 2, -4]} intensity={0.7} color="#D4020B" />
        <SpecularCursorLight activeSweep={actions.action2} />
        <Environment preset="studio" />

        <Float speed={1.6} rotationIntensity={0.14} floatIntensity={0.25}>
          <group onClick={onToggleAction1}>
            {activeModelKey === 'rigid-box' && <RigidBoxModel actions={actions} />}
            {activeModelKey === 'visiting-card' && <VisitingCardsModel actions={actions} />}
            {activeModelKey === 'brochure' && <BrochureModel actions={actions} />}
            {activeModelKey === 'invitation' && <InvitationSuiteModel actions={actions} />}
            {activeModelKey === 'stickers' && <StickersModel actions={actions} />}
          </group>
        </Float>

        <ContactShadows position={[0, -1.45, 0]} opacity={0.6} scale={8} blur={2.2} far={4} />

        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          minDistance={2.7}
          maxDistance={6.5}
          enablePan={false}
          autoRotate={!anyActionActive}
          autoRotateSpeed={1.1}
        />
      </Canvas>
    </div>
  )
}

export default ProductStage3D