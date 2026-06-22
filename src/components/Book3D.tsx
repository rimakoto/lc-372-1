import { useRef, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  useBookshelfStore,
  getBookPosition,
  getBookRotation,
  SHELF_Y_POSITIONS,
  SHELF_BOARD_THICKNESS,
  SLOT_WIDTH,
} from '@/store/useBookshelfStore'
import type { BookData, BookOrientation } from '@/store/useBookshelfStore'

function lightenColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16)
  const r = Math.min(255, ((num >> 16) & 0xff) + amount)
  const g = Math.min(255, ((num >> 8) & 0xff) + amount)
  const b = Math.min(255, (num & 0xff) + amount)
  return `rgb(${r},${g},${b})`
}

export default function Book3D({ book }: { book: BookData }) {
  const meshRef = useRef<THREE.Group>(null)
  const targetPosRef = useRef<THREE.Vector3>(new THREE.Vector3())
  const targetRotRef = useRef<THREE.Euler>(new THREE.Euler())
  const [hovered, setHovered] = useState(false)

  const draggingBookId = useBookshelfStore((s) => s.draggingBookId)
  const dragPosition = useBookshelfStore((s) => s.dragPosition)
  const startDrag = useBookshelfStore((s) => s.startDrag)
  const setHoveredBookId = useBookshelfStore((s) => s.setHoveredBookId)

  const isDragging = draggingBookId === book.id
  const isAnyDragging = draggingBookId !== null

  const slotPos = getBookPosition(
    book.shelfIndex,
    book.slotIndex,
    book.height,
    book.thickness,
    book.depth,
    book.orientation,
    book.stackOffset
  )

  const slotRot = getBookRotation(book.orientation)

  useFrame(() => {
    if (!meshRef.current) return

    if (isDragging && dragPosition) {
      targetPosRef.current.set(dragPosition.x, dragPosition.y, 0.8)
      targetRotRef.current.set(0, 0, 0)
    } else {
      targetPosRef.current.set(...slotPos)
      targetRotRef.current.set(...slotRot)
    }

    meshRef.current.position.lerp(targetPosRef.current, isDragging ? 0.4 : 0.12)

    meshRef.current.rotation.x += (targetRotRef.current.x - meshRef.current.rotation.x) * 0.12
    meshRef.current.rotation.y += (targetRotRef.current.y - meshRef.current.rotation.y) * 0.12
    meshRef.current.rotation.z += (targetRotRef.current.z - meshRef.current.rotation.z) * 0.12
  })

  const handlePointerDown = useCallback(
    (e: any) => {
      e.stopPropagation()
      startDrag(book.id, e.nativeEvent?.clientX ?? e.clientX, e.nativeEvent?.clientY ?? e.clientY)
    },
    [book.id, startDrag]
  )

  const handlePointerOver = useCallback(() => {
    setHovered(true)
    setHoveredBookId(book.id)
  }, [book.id, setHoveredBookId])

  const handlePointerOut = useCallback(() => {
    setHovered(false)
    setHoveredBookId(null)
  }, [setHoveredBookId])

  const showHighlight = hovered && !isAnyDragging
  const bookColor = showHighlight ? lightenColor(book.color, 40) : book.color

  return (
    <group ref={meshRef} position={slotPos} rotation={slotRot}>
      <mesh
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[book.thickness, book.height, book.depth]} />
        <meshStandardMaterial
          color={bookColor}
          roughness={0.7}
          metalness={0.05}
          emissive={showHighlight ? book.color : '#000000'}
          emissiveIntensity={showHighlight ? 0.15 : 0}
        />
      </mesh>

      <mesh position={[0, 0, book.depth / 2 + 0.001]}>
        <planeGeometry args={[book.thickness * 0.8, book.height * 0.7]} />
        <meshStandardMaterial
          color="#F5F0E8"
          roughness={0.9}
          transparent
          opacity={0.85}
        />
      </mesh>
    </group>
  )
}

export function SlotIndicators() {
  const draggingBookId = useBookshelfStore((s) => s.draggingBookId)
  const books = useBookshelfStore((s) => s.books)
  const config = useBookshelfStore((s) => s.config)

  if (!draggingBookId) return null

  const occupiedSlots = new Set<string>()
  for (const book of books) {
    if (book.id === draggingBookId) continue
    occupiedSlots.add(`${book.shelfIndex}-${book.slotIndex}`)
  }

  const indicators: JSX.Element[] = []
  for (let s = 0; s < config.shelfCount; s++) {
    for (let sl = 0; sl < config.slotsPerShelf; sl++) {
      if (occupiedSlots.has(`${s}-${sl}`)) continue
      const shelfY = SHELF_Y_POSITIONS[s] + SHELF_BOARD_THICKNESS / 2 + 0.35
      indicators.push(
        <mesh key={`slot-${s}-${sl}`} position={[getSlotX(sl), shelfY, 0]}>
          <boxGeometry args={[SLOT_WIDTH * 0.8, 0.02, 0.3]} />
          <meshStandardMaterial
            color="#FFD700"
            transparent
            opacity={0.25}
            emissive="#FFD700"
            emissiveIntensity={0.5}
          />
        </mesh>
      )
    }
  }

  return <group>{indicators}</group>
}

function getSlotX(slotIndex: number): number {
  return -1.68 + (slotIndex + 0.5) * 0.46
}
