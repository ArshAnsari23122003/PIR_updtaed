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

// Placeholder procedural texture (swap with useTexture(img) once your images are ready)
function usePrintTexture(title, subtitle, bgColor, accentColor) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, 1024, 1024)

    ctx.strokeStyle = accentColor
    ctx.lineWidth = 18
    ctx.strokeRect(48, 48, 928, 928)

    ctx.fillStyle = accentColor
    ctx.font = 'bold 64px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(title.toUpperCase(), 512, 480)

    ctx.fillStyle = '#ffffff'
    ctx.font = '32px sans-serif'
    ctx.fillText(subtitle, 512, 545)

    const texture = new THREE.CanvasTexture(canvas)
    texture.anisotropy = 16
    return texture
  }, [title, subtitle, bgColor, accentColor])
}

// Mouse-following studio light so foil & Spot-UV shimmer realistically
const SpecularCursorLight = ({ activeSweep }) => {
  const lightRef = useRef()
  useFrame(({ pointer, clock }) => {
    if (!lightRef.current) return
    if (activeSweep) {
      // Automatic dramatic light sweep when Action 2 (Spot-UV / Foil Shimmer) is active
      const t = clock.getElapsedTime() * 2.5
      lightRef.current.position.set(Math.sin(t) * 4.5, 2.5, 3.5)
      lightRef.current.intensity = 3.2
    } else {
      lightRef.current.position.x = THREE.MathUtils.lerp(lightRef.current.position.x, pointer.x * 5, 0.08)
      lightRef.current.position.y = THREE.MathUtils.lerp(lightRef.current.position.y, pointer.y * 4 + 2, 0.08)
      lightRef.current.intensity = 1.6
    }
  })
  return <pointLight ref={lightRef} position={[2, 2, 4]} color="#fff5e6" distance={12} />
}

// 1. RIGID BOX: Action1 = Open Lid | Action2 = Gold/Red Foil Finish | Action3 = Exploded View
const RigidBoxModel = ({ actions }) => {
  const lidRef = useRef()
  const insertRef = useRef()
  const ribbonRef = useRef()
  const lidTex = usePrintTexture('Print It Red', 'LUXURY RIGID PACKAGING', '#141414', '#D4020B')
  const innerTex = usePrintTexture('Crafted With Junoon', 'CUSTOM FOAM & FOIL INSERT', '#D4020B', '#FFFFFF')

  const { action1: isOpen, action2: isGoldFoil, action3: isExploded } = actions

  useFrame((_, delta) => {
    if (lidRef.current) {
      const targetRot = isExploded ? 0 : isOpen ? -Math.PI * 0.62 : 0
      const targetY = isExploded ? 1.35 : 0.38
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, delta * 6)
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, delta * 6)
    }
    if (insertRef.current) {
      const targetInsertY = isExploded ? 0.78 : 0.38
      insertRef.current.position.y = THREE.MathUtils.lerp(insertRef.current.position.y, targetInsertY, delta * 6)
    }
    if (ribbonRef.current) {
      const targetRibbonY = isExploded ? 1.05 : 0.01
      ribbonRef.current.position.y = THREE.MathUtils.lerp(ribbonRef.current.position.y, targetRibbonY, delta * 6)
    }
  })

  return (
    <group position={[0, -0.35, 0]}>
      {/* Base Tray */}
      <RoundedBox args={[2.6, 0.75, 2.0]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.15} />
      </RoundedBox>

      {/* Inner Printed Bed (floats up in Exploded View) */}
      <mesh ref={insertRef} position={[0, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.42, 1.82]} />
        <meshStandardMaterial map={innerTex} roughness={0.25} metalness={isGoldFoil ? 0.45 : 0.1} />
      </mesh>

      {/* Foil Ribbon Band */}
      <mesh ref={ribbonRef} position={[0, 0.01, 0]}>
        <boxGeometry args={[2.64, 0.25, 2.04]} />
        <meshStandardMaterial
          color={isGoldFoil ? '#eab308' : '#D4020B'}
          roughness={isGoldFoil ? 0.18 : 0.3}
          metalness={isGoldFoil ? 0.85 : 0.2}
        />
      </mesh>

      {/* Hinged Lid */}
      <group ref={lidRef} position={[0, 0.38, -1.0]}>
        <RoundedBox args={[2.66, 0.16, 2.06]} radius={0.03} smoothness={4} position={[0, 0.08, 1.0]}>
          <meshPhysicalMaterial
            map={lidTex}
            roughness={isGoldFoil ? 0.2 : 0.38}
            metalness={isGoldFoil ? 0.4 : 0.1}
            clearcoat={isGoldFoil ? 0.9 : 0.2}
          />
        </RoundedBox>
      </group>
    </group>
  )
}

// 2. VISITING CARDS: Action1 = Fan Out Deck | Action2 = Spot-UV Light Sweep | Action3 = Flip Front/Back
const VisitingCardsModel = ({ actions }) => {
  const groupRef = useRef()
  const card1Ref = useRef()
  const card2Ref = useRef()
  const card3Ref = useRef()

  const cardFront = usePrintTexture('YOUR BRAND', '350 GSM VELVET + SPOT UV', '#0f0f0f', '#D4020B')
  const cardBack = usePrintTexture('PRINT IT RED', 'YOUR DESIGN. OUR JUNOON.', '#D4020B', '#FFFFFF')

  const { action1: isFanned, action2: spotUvSweep, action3: isFlipped } = actions

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetFlip = isFlipped ? Math.PI : 0
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetFlip, delta * 6)
    }
    if (card1Ref.current && card2Ref.current && card3Ref.current) {
      card1Ref.current.rotation.z = THREE.MathUtils.lerp(card1Ref.current.rotation.z, isFanned ? -0.28 : 0, delta * 6)
      card1Ref.current.position.x = THREE.MathUtils.lerp(card1Ref.current.position.x, isFanned ? 0.45 : 0, delta * 6)

      card2Ref.current.rotation.z = THREE.MathUtils.lerp(card2Ref.current.rotation.z, isFanned ? 0.04 : 0.05, delta * 6)

      card3Ref.current.rotation.z = THREE.MathUtils.lerp(card3Ref.current.rotation.z, isFanned ? 0.34 : -0.05, delta * 6)
      card3Ref.current.position.x = THREE.MathUtils.lerp(card3Ref.current.position.x, isFanned ? -0.45 : 0, delta * 6)
    }
  })

  return (
    <group ref={groupRef}>
      {/* Back Card */}
      <RoundedBox ref={card3Ref} args={[2.4, 1.4, 0.035]} radius={0.05} position={[0, 0, -0.09]}>
        <meshStandardMaterial map={cardBack} roughness={0.28} metalness={0.2} />
      </RoundedBox>

      {/* Middle Card */}
      <RoundedBox ref={card2Ref} args={[2.4, 1.4, 0.035]} radius={0.05} position={[0, 0, 0]}>
        <meshStandardMaterial map={cardBack} roughness={0.28} metalness={0.2} />
      </RoundedBox>

      {/* Hero Top Card with Spot-UV Clearcoat */}
      <RoundedBox ref={card1Ref} args={[2.4, 1.4, 0.035]} radius={0.05} position={[0, 0, 0.09]}>
        <meshPhysicalMaterial
          map={cardFront}
          roughness={spotUvSweep ? 0.12 : 0.32}
          metalness={spotUvSweep ? 0.35 : 0.15}
          clearcoat={spotUvSweep ? 1.0 : 0.4}
          clearcoatRoughness={0.06}
        />
      </RoundedBox>
    </group>
  )
}

// 3. TRI-FOLD BROCHURE: Action1 = Unfold Wings | Action2 = Gloss vs Matte Stock | Action3 = Inspect Crease Tilt
const BrochureModel = ({ actions }) => {
  const rootRef = useRef()
  const leftFlapRef = useRef()
  const rightFlapRef = useRef()
  const frontTex = usePrintTexture('Brand Catalogue', '300 GSM ART PAPER', '#111111', '#D4020B')
  const insideTex = usePrintTexture('Our Print Services', 'OFFSET • DIGITAL • PACKAGING', '#f4f4f5', '#D4020B')

  const { action1: isUnfolded, action2: isSilkGloss, action3: inspectCrease } = actions

  useFrame((_, delta) => {
    const leftTarget = isUnfolded ? 0.32 : 2.95
    const rightTarget = isUnfolded ? -0.32 : -2.95
    if (leftFlapRef.current) {
      leftFlapRef.current.rotation.y = THREE.MathUtils.lerp(leftFlapRef.current.rotation.y, leftTarget, delta * 6)
    }
    if (rightFlapRef.current) {
      rightFlapRef.current.rotation.y = THREE.MathUtils.lerp(rightFlapRef.current.rotation.y, rightTarget, delta * 6)
    }
    if (rootRef.current) {
      const targetRotX = inspectCrease ? -0.55 : 0.12
      const targetScale = inspectCrease ? 1.18 : 1.0
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, delta * 6)
      rootRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6)
    }
  })

  const paperRoughness = isSilkGloss ? 0.14 : 0.55
  const paperClearcoat = isSilkGloss ? 0.85 : 0.0

  return (
    <group ref={rootRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.15, 2.2, 0.025]} />
        <meshPhysicalMaterial map={insideTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
      </mesh>
      <group ref={leftFlapRef} position={[-0.575, 0, 0.015]}>
        <mesh position={[-0.575, 0, 0]}>
          <boxGeometry args={[1.15, 2.2, 0.025]} />
          <meshPhysicalMaterial map={frontTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
        </mesh>
      </group>
      <group ref={rightFlapRef} position={[0.575, 0, 0.015]}>
        <mesh position={[0.575, 0, 0]}>
          <boxGeometry args={[1.15, 2.2, 0.025]} />
          <meshPhysicalMaterial map={insideTex} roughness={paperRoughness} clearcoat={paperClearcoat} />
        </mesh>
      </group>
    </group>
  )
}

// 4. ROYAL INVITATION: Action1 = Slide Out Card | Action2 = Gold Foil Shimmer | Action3 = Tilt & Reveal Back
const InvitationSuiteModel = ({ actions }) => {
  const groupRef = useRef()
  const insertRef = useRef()
  const envTex = usePrintTexture('ROYAL INVITES', 'GOLD FOIL & TEXTURED BOARD', '#2a080a', '#eab308')
  const cardTex = usePrintTexture('Save The Date', 'BESPOKE LASER-CUT SUITE', '#fafaf9', '#b45309')

  const { action1: isPulledOut, action2: goldShimmer, action3: isFlipped } = actions

  useFrame((_, delta) => {
    if (insertRef.current) {
      const targetY = isPulledOut ? 1.15 : 0.1
      insertRef.current.position.y = THREE.MathUtils.lerp(insertRef.current.position.y, targetY, delta * 5)
    }
    if (groupRef.current) {
      const targetRotY = isFlipped ? Math.PI : 0
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 5)
    }
  })

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      <RoundedBox args={[1.9, 2.4, 0.12]} radius={0.03}>
        <meshStandardMaterial
          map={envTex}
          roughness={goldShimmer ? 0.2 : 0.5}
          metalness={goldShimmer ? 0.65 : 0.3}
        />
      </RoundedBox>
      <RoundedBox ref={insertRef} args={[1.74, 2.25, 0.04]} radius={0.02} position={[0, 0.1, 0.06]}>
        <meshPhysicalMaterial
          map={cardTex}
          roughness={goldShimmer ? 0.15 : 0.35}
          metalness={goldShimmer ? 0.5 : 0.15}
          clearcoat={goldShimmer ? 0.8 : 0.1}
        />
      </RoundedBox>
    </group>
  )
}

// 5. UV DTF STICKERS: Action1 = Peel Lift | Action2 = 3D Raised UV Gloss | Action3 = Size Scale (2" vs 4")
const StickersModel = ({ actions }) => {
  const groupRef = useRef()
  const stickerRef = useRef()
  const sheetTex = usePrintTexture('UV DTF STICKERS', '3D RAISED GLOSS • WATERPROOF', '#18181b', '#D4020B')

  const { action1: isPeeled, action2: highGloss, action3: largeSize } = actions

  useFrame((_, delta) => {
    if (stickerRef.current) {
      const targetZ = isPeeled ? 0.42 : 0.06
      const targetRotX = isPeeled ? Math.PI / 2 - 0.38 : Math.PI / 2
      stickerRef.current.position.z = THREE.MathUtils.lerp(stickerRef.current.position.z, targetZ, delta * 6)
      stickerRef.current.rotation.x = THREE.MathUtils.lerp(stickerRef.current.rotation.x, targetRotX, delta * 6)
    }
    if (groupRef.current) {
      const targetScale = largeSize ? 1.22 : 0.92
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6)
    }
  })

  return (
    <group ref={groupRef}>
      <RoundedBox args={[2.2, 2.2, 0.04]} radius={0.08} position={[0, 0, -0.05]}>
        <meshStandardMaterial color="#e4e4e7" roughness={0.4} />
      </RoundedBox>
      <mesh ref={stickerRef} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.92, 0.92, highGloss ? 0.09 : 0.04, 64]} />
        <meshPhysicalMaterial
          map={sheetTex}
          roughness={highGloss ? 0.06 : 0.35}
          metalness={0.15}
          clearcoat={highGloss ? 1.0 : 0.2}
          clearcoatRoughness={0.04}
        />
      </mesh>
    </group>
  )
}

const ProductStage3D = ({ activeModelKey, actions, onToggleAction1, resetSignal }) => {
  const controlsRef = useRef()

  // Reset camera smoothly when user clicks "Reset View"
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  }, [resetSignal, activeModelKey])

  const anyActionActive = actions.action1 || actions.action2 || actions.action3

  return (
    <div className="relative w-full h-full min-h-[400px] lg:min-h-[580px] cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 1.35, 4.4], fov: 42 }} dpr={[1, 2]}>
        <ambientLight intensity={0.65} />
        <spotLight position={[5, 8, 5]} angle={0.35} penumbra={1} intensity={1.8} />
        <pointLight position={[-4, 2, -4]} intensity={0.8} color="#D4020B" />
        <SpecularCursorLight activeSweep={actions.action2} />
        <Environment preset="city" />

        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.35}>
          <group onClick={onToggleAction1}>
            {activeModelKey === 'rigid-box' && <RigidBoxModel actions={actions} />}
            {activeModelKey === 'visiting-card' && <VisitingCardsModel actions={actions} />}
            {activeModelKey === 'brochure' && <BrochureModel actions={actions} />}
            {activeModelKey === 'invitation' && <InvitationSuiteModel actions={actions} />}
            {activeModelKey === 'stickers' && <StickersModel actions={actions} />}
          </group>
        </Float>

        <ContactShadows position={[0, -1.45, 0]} opacity={0.55} scale={8} blur={2.4} far={4} />

        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          minDistance={2.7}
          maxDistance={6.5}
          enablePan={false}
          autoRotate={!anyActionActive}
          autoRotateSpeed={1.3}
        />
      </Canvas>
    </div>
  )
}

export default ProductStage3D