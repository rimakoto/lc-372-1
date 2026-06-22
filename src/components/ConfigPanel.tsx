import { useState } from 'react'
import { Shuffle, RotateCcw, BookOpen, Settings } from 'lucide-react'
import { useBookshelfStore, COLOR_SCHEMES, BOOK_COLORS } from '@/store/useBookshelfStore'

const COLOR_PRESETS = Object.entries(COLOR_SCHEMES).map(([name, colors]) => ({ name, colors }))

export default function ConfigPanel() {
  const config = useBookshelfStore((s) => s.config)
  const shuffleBooks = useBookshelfStore((s) => s.shuffleBooks)
  const updateConfig = useBookshelfStore((s) => s.updateConfig)
  const isCompleted = useBookshelfStore((s) => s.isCompleted)
  const showCelebration = useBookshelfStore((s) => s.showCelebration)
  const dismissCelebration = useBookshelfStore((s) => s.dismissCelebration)
  const [isExpanded, setIsExpanded] = useState(false)
  const [bookCount, setBookCount] = useState(config.bookCount)

  const handleBookCountChange = (val: number) => {
    setBookCount(val)
    updateConfig({ bookCount: val })
  }

  return (
    <>
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center">
          <div className="pointer-events-auto animate-celebration">
            <div className="bg-gradient-to-r from-amber-900/90 via-yellow-800/90 to-amber-900/90 backdrop-blur-md px-12 py-6 rounded-2xl border-2 border-yellow-500/50 shadow-2xl shadow-yellow-500/20">
              <h2 className="text-3xl font-bold text-yellow-200 text-center tracking-wider"
                style={{ fontFamily: 'Georgia, "Noto Serif SC", serif' }}>
                📚 整理完成！
              </h2>
              <p className="text-amber-300/80 text-center mt-2 text-sm"
                style={{ fontFamily: 'Georgia, "Noto Serif SC", serif' }}>
                书架已整齐排列，书脊朝外
              </p>
              <button
                onClick={dismissCelebration}
                className="mt-4 w-full bg-yellow-700/60 hover:bg-yellow-600/70 text-yellow-100 px-6 py-2 rounded-lg text-sm transition-all duration-300 border border-yellow-500/30"
              >
                继续欣赏
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-50">
        {isExpanded && (
          <div className="mb-3 bg-gradient-to-br from-stone-900/95 to-amber-950/95 backdrop-blur-lg rounded-xl border border-amber-700/30 shadow-2xl p-5 w-72 animate-slideUp">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={18} className="text-amber-400" />
              <h3 className="text-amber-200 font-semibold text-sm tracking-wide"
                style={{ fontFamily: 'Georgia, "Noto Serif SC", serif' }}>
                书架设置
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-amber-300/70 text-xs block mb-2">
                  书籍数量: {bookCount}
                </label>
                <input
                  type="range"
                  min="6"
                  max="20"
                  value={bookCount}
                  onChange={(e) => handleBookCountChange(Number(e.target.value))}
                  className="w-full h-1.5 bg-amber-900/50 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-amber-500/40 text-[10px] mt-1">
                  <span>6</span>
                  <span>20</span>
                </div>
              </div>

              <div>
                <label className="text-amber-300/70 text-xs block mb-2">配色方案</label>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => updateConfig({
                        bookCount: config.bookCount,
                        colorScheme: preset.name,
                        bookColors: preset.colors,
                      })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs ${
                        config.colorScheme === preset.name
                          ? 'bg-amber-700/50 border-amber-500/50 text-amber-100'
                          : 'bg-amber-900/30 hover:bg-amber-800/40 border-amber-700/20 text-amber-200/80'
                      }`}
                    >
                      <div className="flex gap-0.5">
                        {preset.colors.slice(0, 3).map((c, i) => (
                          <div
                            key={i}
                            className="w-2.5 h-2.5 rounded-full border border-amber-600/30"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={shuffleBooks}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-amber-800/40 hover:bg-amber-700/50 text-amber-200 px-3 py-2 rounded-lg text-xs transition-all border border-amber-700/20"
                >
                  <Shuffle size={14} />
                  打乱
                </button>
                <button
                  onClick={() => {
                    setBookCount(12)
                    updateConfig({
                      bookCount: 12,
                      colorScheme: '经典',
                      bookColors: BOOK_COLORS,
                    })
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-amber-800/40 hover:bg-amber-700/50 text-amber-200 px-3 py-2 rounded-lg text-xs transition-all border border-amber-700/20"
                >
                  <RotateCcw size={14} />
                  重置
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 justify-end">
          {isCompleted && !showCelebration && (
            <button
              onClick={shuffleBooks}
              className="bg-gradient-to-r from-amber-700/80 to-yellow-700/80 hover:from-amber-600/90 hover:to-yellow-600/90 text-amber-100 px-4 py-2.5 rounded-xl text-sm shadow-lg transition-all border border-amber-500/30 backdrop-blur-sm flex items-center gap-2"
              style={{ fontFamily: 'Georgia, "Noto Serif SC", serif' }}
            >
              <Shuffle size={15} />
              再来一次
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="bg-gradient-to-br from-stone-800/90 to-amber-950/90 hover:from-stone-700/95 hover:to-amber-900/95 text-amber-300 p-3 rounded-xl shadow-lg transition-all border border-amber-700/20 backdrop-blur-sm"
          >
            <Settings size={20} className={`transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>

      <div className="fixed top-6 left-6 z-50">
        <div className="bg-gradient-to-br from-stone-900/80 to-amber-950/80 backdrop-blur-md rounded-xl border border-amber-700/20 px-5 py-3 shadow-xl">
          <h1
            className="text-amber-200 text-lg font-bold tracking-wider"
            style={{ fontFamily: 'Georgia, "Noto Serif SC", serif' }}
          >
            📖 书架整理
          </h1>
          <p className="text-amber-400/50 text-[11px] mt-0.5">
            拖拽书籍整理 · 点击横书竖起
          </p>
        </div>
      </div>
    </>
  )
}
