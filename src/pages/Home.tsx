import Scene from '@/components/Scene'
import ConfigPanel from '@/components/ConfigPanel'

export default function Home() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#1a1410]">
      <Scene />
      <ConfigPanel />
    </div>
  )
}
