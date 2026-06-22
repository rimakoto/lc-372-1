import { useEffect, useRef, useCallback } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useBookshelfStore } from '@/store/useBookshelfStore'
import Book3D, { SlotIndicators } from '@/components/Book3D'
import BookshelfFrame from '@/components/BookshelfFrame'
import CelebrationEffect from '@/components/CelebrationEffect'

function DragHandler() {
  const { camera, gl } = useThree()
  const draggingBookId = useBookshelfStore((s) => s.draggingBookId)
  const updateDragPosition = useBookshelfStore((s) => s.updateDragPosition)
  const endDrag = useBookshelfStore((s) => s.endDrag)
  const raycaster = useRef(new THREE.Raycaster())
  const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.8))
  const mouse = useRef(new THREE.Vector2())

  useEffect(() => {
    if (!draggingBookId) return

    const handlePointerMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect()
      mouse.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.current.setFromCamera(mouse.current, camera)
      const target = new THREE.Vector3()
      if (raycaster.current.ray.intersectPlane(plane.current, target)) {
        const clampedX = Math.max(-1.8, Math.min(1.8, target.x))
        const clampedY = Math.max(0.1, Math.min(3.0, target.y))
        updateDragPosition(clampedX, clampedY)
      }
    }

    const handlePointerUp = (e: PointerEvent) => {
      endDrag(e.clientX, e.clientY)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        useBookshelfStore.getState().cancelDrag()
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [draggingBookId, camera, gl, updateDragPosition, endDrag])

  return null
}

function SceneContent() {
  const books = useBookshelfStore((s) => s.books)
  const isCompleted = useBookshelfStore((s) => s.isCompleted)
  const draggingBookId = useBookshelfStore((s) => s.draggingBookId)

  return (
    <>
      <ambientLight intensity={0.35} color="#FFF5E6" />
      <pointLight position={[0, 3.5, 2]} intensity={1.2} color="#FFD99A" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-2, 2, 1.5]} intensity={0.3} color="#FFE4B5" />
      <pointLight position={[2, 2, 1.5]} intensity={0.3} color="#FFE4B5" />

      <mesh position={[0, 1.5, -0.6]} receiveShadow>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color="#F5E6D3" roughness={0.95} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color="#3E2723" roughness={0.9} />
      </mesh>

      <BookshelfFrame />

      {books.map((book) => (
        <Book3D key={book.id} book={book} />
      ))}

      <SlotIndicators />
      <DragHandler />
      <CelebrationEffect />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.8}
          luminanceSmoothing={0.5}
          intensity={isCompleted ? 1.0 : 0.3}
        />
      </EffectComposer>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={3}
        maxDistance={7}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        minAzimuthAngle={-Math.PI / 8}
        maxAzimuthAngle={Math.PI / 8}
        target={[0, 1.5, 0]}
        enabled={!draggingBookId}
      />
    </>
  )
}

export default function Scene() {
  const generateBooks = useBookshelfStore((s) => s.generateBooks)

  useEffect(() => {
    generateBooks()
  }, [generateBooks])

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1.8, 4.5], fov: 45 }}
      style={{ width: '100vw', height: '100vh', background: '#1a1410' }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
    >
      <SceneContent />
    </Canvas>
  )
}
