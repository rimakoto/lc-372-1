import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Sparkles } from '@react-three/drei'
import { useBookshelfStore } from '@/store/useBookshelfStore'

function GoldenParticles() {
  const ref = useRef<THREE.Points>(null)

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.05
    }
  })

  return (
    <Sparkles
      ref={ref}
      count={80}
      scale={[5, 4, 2]}
      position={[0, 1.5, 0.5]}
      size={3}
      speed={0.4}
      opacity={0.8}
      color="#FFD700"
    />
  )
}

function WarmGlow() {
  const ref = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime
      ref.current.intensity = 2.5 + Math.sin(t * 2) * 0.5
    }
  })

  return <pointLight ref={ref} position={[0, 1.5, 1.5]} color="#FFD700" intensity={2.5} distance={5} />
}

export default function CelebrationEffect() {
  const showCelebration = useBookshelfStore((s) => s.showCelebration)

  if (!showCelebration) return null

  return (
    <group>
      <GoldenParticles />
      <WarmGlow />
      <Sparkles
        count={40}
        scale={[3, 3, 1]}
        position={[0, 1.5, 1]}
        size={2}
        speed={0.6}
        opacity={0.6}
        color="#FFA500"
      />
    </group>
  )
}
