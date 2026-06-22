import * as THREE from 'three'
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { SHELF_Y_POSITIONS } from '@/store/useBookshelfStore'

function WoodPanel({
  position,
  size,
  color = '#8B6914',
  rotation = [0, 0, 0] as [number, number, number],
}: {
  position: [number, number, number]
  size: [number, number, number]
  color?: string
  rotation?: [number, number, number]
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0.02} />
    </mesh>
  )
}

export default function BookshelfFrame() {
  const sideColor = '#7A5C2E'
  const shelfColor = '#8B6914'
  const backColor = '#6B4226'
  const topColor = '#6B4A2E'

  return (
    <group>
      <WoodPanel position={[-2.04, 1.5, 0]} size={[0.08, 3.1, 0.62]} color={sideColor} />
      <WoodPanel position={[2.04, 1.5, 0]} size={[0.08, 3.1, 0.62]} color={sideColor} />

      <WoodPanel position={[0, 0.025, 0]} size={[4.16, 0.05, 0.62]} color={shelfColor} />
      <WoodPanel position={[0, 1.025, 0]} size={[4.0, 0.05, 0.62]} color={shelfColor} />
      <WoodPanel position={[0, 2.025, 0]} size={[4.0, 0.05, 0.62]} color={shelfColor} />
      <WoodPanel position={[0, 3.025, 0]} size={[4.16, 0.05, 0.62]} color={topColor} />

      <WoodPanel position={[0, 1.5, -0.31]} size={[4.16, 3.1, 0.02]} color={backColor} />

      <WoodPanel position={[-2.04, -0.05, 0.25]} size={[0.08, 0.1, 0.12]} color={sideColor} />
      <WoodPanel position={[2.04, -0.05, 0.25]} size={[0.08, 0.1, 0.12]} color={sideColor} />
      <WoodPanel position={[-2.04, -0.05, -0.25]} size={[0.08, 0.1, 0.12]} color={sideColor} />
      <WoodPanel position={[2.04, -0.05, -0.25]} size={[0.08, 0.1, 0.12]} color={sideColor} />

      <ShelfDecorations />
    </group>
  )
}

function ShelfDecorations() {
  const lineColor = '#6B4226'
  const lines: JSX.Element[] = []

  for (let i = 0; i < 3; i++) {
    const shelfY = SHELF_Y_POSITIONS[i]
    lines.push(
      <mesh key={`front-${i}`} position={[0, shelfY + 0.05, 0.31]}>
        <boxGeometry args={[4.0, 0.012, 0.015]} />
        <meshStandardMaterial color={lineColor} roughness={0.8} />
      </mesh>
    )
  }

  return <group>{lines}</group>
}
