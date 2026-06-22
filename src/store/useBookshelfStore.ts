import { create } from 'zustand'

export type BookOrientation = 'upright' | 'lying' | 'stacked'

export interface BookData {
  id: string
  slotIndex: number
  shelfIndex: number
  orientation: BookOrientation
  height: number
  thickness: number
  depth: number
  color: string
  title: string
  stackOffset: number
}

export interface ShelfConfig {
  bookCount: number
  shelfCount: number
  slotsPerShelf: number
  colorScheme: string
  bookColors: string[]
}

export const SHELF_Y_POSITIONS = [0.05, 1.05, 2.05]
export const SHELF_BOARD_THICKNESS = 0.05
export const SLOT_WIDTH = 0.46
export const INNER_LEFT_X = -1.68

export const BOOK_COLORS = [
  '#8B1A1A', '#1B4332', '#1B3A5C', '#6B4226',
  '#4A1B6B', '#8B6914', '#2F4F4F', '#800020',
  '#355E3B', '#2C3E50', '#5D3A1A', '#1C1C3C',
  '#722F37', '#3B5323', '#4E3629',
]

export const COLOR_SCHEMES: Record<string, string[]> = {
  '经典': BOOK_COLORS,
  '暖色': ['#8B1A1A', '#A0522D', '#6B4226', '#CD853F', '#D2691E', '#B8860B', '#8B6914', '#DAA520', '#BC8F8F', '#F4A460', '#8B4513', '#A0522D'],
  '冷色': ['#1B4332', '#1B3A5C', '#2F4F4F', '#2C3E50', '#1C1C3C', '#355E3B', '#006D77', '#2D6A4F', '#1B4965', '#3D405B', '#4A4E69', '#264653'],
  '缤纷': ['#8B1A1A', '#1B4332', '#4A1B6B', '#B8860B', '#006D77', '#800020', '#2D6A4F', '#6B4226', '#1B3A5C', '#8B6914', '#5D3A1A', '#4E3629'],
}

const BOOK_TITLES = [
  '红楼梦', '西游记', '水浒传', '三国演义',
  '诗经', '论语', '道德经', '史记',
  '山海经', '聊斋志异', '牡丹亭', '长生殿',
  '太平广记', '古文观止', '唐诗三百首',
]

export function getSlotX(slotIndex: number): number {
  return INNER_LEFT_X + (slotIndex + 0.5) * SLOT_WIDTH
}

export function getBookPosition(
  shelfIndex: number,
  slotIndex: number,
  bookHeight: number,
  bookThickness: number,
  bookDepth: number,
  orientation: BookOrientation,
  stackOffset: number
): [number, number, number] {
  const x = getSlotX(slotIndex)
  const shelfY = SHELF_Y_POSITIONS[shelfIndex]
  let y: number
  if (orientation === 'upright') {
    y = shelfY + SHELF_BOARD_THICKNESS / 2 + bookHeight / 2
  } else if (orientation === 'lying') {
    y = shelfY + SHELF_BOARD_THICKNESS / 2 + bookThickness / 2
  } else {
    y = shelfY + SHELF_BOARD_THICKNESS / 2 + stackOffset + bookDepth / 2
  }
  return [x, y, 0]
}

export function getBookRotation(orientation: BookOrientation): [number, number, number] {
  if (orientation === 'lying') {
    return [0, 0, -Math.PI / 2]
  }
  if (orientation === 'stacked') {
    return [Math.PI / 2, 0, 0]
  }
  return [0, 0, 0]
}

function generateRandomBooks(config: ShelfConfig): BookData[] {
  const books: BookData[] = []
  const usedSlots = new Set<string>()
  const orientations: BookOrientation[] = ['upright', 'lying', 'stacked']
  const colors = config.bookColors.length > 0 ? config.bookColors : BOOK_COLORS

  for (let i = 0; i < config.bookCount; i++) {
    let shelfIndex: number
    let slotIndex: number
    let slotKey: string
    let attempts = 0
    do {
      shelfIndex = Math.floor(Math.random() * config.shelfCount)
      slotIndex = Math.floor(Math.random() * config.slotsPerShelf)
      slotKey = `${shelfIndex}-${slotIndex}`
      attempts++
    } while (usedSlots.has(slotKey) && attempts < 200)

    if (usedSlots.has(slotKey)) continue
    usedSlots.add(slotKey)

    let orientation: BookOrientation
    const r = Math.random()
    if (r < 0.4) {
      orientation = 'upright'
    } else if (r < 0.75) {
      orientation = 'lying'
    } else {
      orientation = 'stacked'
    }

    const height = 0.5 + Math.random() * 0.38
    const thickness = 0.04 + Math.random() * 0.08
    const depth = 0.14 + Math.random() * 0.06

    books.push({
      id: `book-${i}`,
      slotIndex,
      shelfIndex,
      orientation,
      height,
      thickness,
      depth,
      color: colors[i % colors.length],
      title: BOOK_TITLES[i % BOOK_TITLES.length],
      stackOffset: orientation === 'stacked' ? Math.random() * 0.15 : 0,
    })
  }

  return books
}

function getOccupiedSlots(books: BookData[], excludeId?: string): Set<string> {
  const occupied = new Set<string>()
  for (const book of books) {
    if (book.id === excludeId) continue
    occupied.add(`${book.shelfIndex}-${book.slotIndex}`)
  }
  return occupied
}

function findNearestEmptySlot(
  x: number,
  y: number,
  occupiedSlots: Set<string>,
  shelfCount: number,
  slotsPerShelf: number
): { shelfIndex: number; slotIndex: number } | null {
  let bestDist = Infinity
  let bestSlot: { shelfIndex: number; slotIndex: number } | null = null

  for (let s = 0; s < shelfCount; s++) {
    const shelfY = SHELF_Y_POSITIONS[s] + 0.4
    for (let sl = 0; sl < slotsPerShelf; sl++) {
      const key = `${s}-${sl}`
      if (occupiedSlots.has(key)) continue
      const slotX = getSlotX(sl)
      const dx = x - slotX
      const dy = y - shelfY
      const dist = dx * dx + dy * dy
      if (dist < bestDist) {
        bestDist = dist
        bestSlot = { shelfIndex: s, slotIndex: sl }
      }
    }
  }

  if (bestSlot && bestDist < 1.5) return bestSlot
  return null
}

function checkAllOrganized(books: BookData[], shelfCount: number, slotsPerShelf: number): boolean {
  const allUpright = books.every((b) => b.orientation === 'upright')
  if (!allUpright) return false

  const occupiedSlots = new Set<string>()
  for (const book of books) {
    const key = `${book.shelfIndex}-${book.slotIndex}`
    if (occupiedSlots.has(key)) return false
    occupiedSlots.add(key)
  }

  for (let s = 0; s < shelfCount; s++) {
    const shelfBooks = books
      .filter((b) => b.shelfIndex === s)
      .sort((a, b) => a.slotIndex - b.slotIndex)
    for (let i = 1; i < shelfBooks.length; i++) {
      if (shelfBooks[i].height < shelfBooks[i - 1].height - 0.2) return false
    }
  }

  return true
}

interface BookshelfStore {
  books: BookData[]
  draggingBookId: string | null
  dragPosition: { x: number; y: number } | null
  dragStartScreenPos: { x: number; y: number } | null
  originalSlot: { shelfIndex: number; slotIndex: number; orientation: BookOrientation } | null
  isCompleted: boolean
  showCelebration: boolean
  hoveredBookId: string | null
  config: ShelfConfig

  generateBooks: () => void
  shuffleBooks: () => void
  startDrag: (bookId: string, screenX: number, screenY: number) => void
  updateDragPosition: (x: number, y: number) => void
  endDrag: (screenX: number, screenY: number) => void
  cancelDrag: () => void
  standUpBook: (bookId: string) => void
  setHoveredBookId: (id: string | null) => void
  dismissCelebration: () => void
  updateConfig: (config: Partial<ShelfConfig>) => void
}

const DEFAULT_CONFIG: ShelfConfig = {
  bookCount: 12,
  shelfCount: 3,
  slotsPerShelf: 8,
  colorScheme: '经典',
  bookColors: BOOK_COLORS,
}

export const useBookshelfStore = create<BookshelfStore>((set, get) => ({
  books: [],
  draggingBookId: null,
  dragPosition: null,
  dragStartScreenPos: null,
  originalSlot: null,
  isCompleted: false,
  showCelebration: false,
  hoveredBookId: null,
  config: DEFAULT_CONFIG,

  generateBooks: () => {
    const { config } = get()
    const books = generateRandomBooks(config)
    set({
      books,
      isCompleted: false,
      showCelebration: false,
      draggingBookId: null,
      dragPosition: null,
    })
  },

  shuffleBooks: () => {
    const { config } = get()
    const books = generateRandomBooks(config)
    set({
      books,
      isCompleted: false,
      showCelebration: false,
      draggingBookId: null,
      dragPosition: null,
    })
  },

  startDrag: (bookId, screenX, screenY) => {
    const book = get().books.find((b) => b.id === bookId)
    if (!book) return
    set({
      draggingBookId: bookId,
      dragStartScreenPos: { x: screenX, y: screenY },
      originalSlot: {
        shelfIndex: book.shelfIndex,
        slotIndex: book.slotIndex,
        orientation: book.orientation,
      },
      isCompleted: false,
      showCelebration: false,
    })
  },

  updateDragPosition: (x, y) => {
    set({ dragPosition: { x, y } })
  },

  endDrag: (screenX, screenY) => {
    const { draggingBookId, dragStartScreenPos, originalSlot, books, config } = get()
    if (!draggingBookId || !dragStartScreenPos || !originalSlot) {
      set({ draggingBookId: null, dragPosition: null, dragStartScreenPos: null, originalSlot: null })
      return
    }

    const dx = screenX - dragStartScreenPos.x
    const dy = screenY - dragStartScreenPos.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < 8) {
      const book = books.find((b) => b.id === draggingBookId)
      if (book && (book.orientation === 'lying' || book.orientation === 'stacked')) {
        const updatedBooks = books.map((b) =>
          b.id === draggingBookId ? { ...b, orientation: 'upright' as BookOrientation, stackOffset: 0 } : b
        )
        const completed = checkAllOrganized(updatedBooks, config.shelfCount, config.slotsPerShelf)
        set({
          books: updatedBooks,
          draggingBookId: null,
          dragPosition: null,
          dragStartScreenPos: null,
          originalSlot: null,
          isCompleted: completed,
          showCelebration: completed,
        })
        return
      }
    }

    const dragPos = get().dragPosition
    if (dragPos) {
      const occupiedSlots = getOccupiedSlots(books, draggingBookId)
      const nearestSlot = findNearestEmptySlot(
        dragPos.x,
        dragPos.y,
        occupiedSlots,
        config.shelfCount,
        config.slotsPerShelf
      )

      if (nearestSlot) {
        const updatedBooks = books.map((b) =>
          b.id === draggingBookId
            ? {
                ...b,
                shelfIndex: nearestSlot.shelfIndex,
                slotIndex: nearestSlot.slotIndex,
                orientation: 'upright' as BookOrientation,
                stackOffset: 0,
              }
            : b
        )
        const completed = checkAllOrganized(updatedBooks, config.shelfCount, config.slotsPerShelf)
        set({
          books: updatedBooks,
          draggingBookId: null,
          dragPosition: null,
          dragStartScreenPos: null,
          originalSlot: null,
          isCompleted: completed,
          showCelebration: completed,
        })
        return
      }
    }

    const updatedBooks = books.map((b) =>
      b.id === draggingBookId
        ? {
            ...b,
            shelfIndex: originalSlot.shelfIndex,
            slotIndex: originalSlot.slotIndex,
            orientation: originalSlot.orientation,
          }
        : b
    )
    set({
      books: updatedBooks,
      draggingBookId: null,
      dragPosition: null,
      dragStartScreenPos: null,
      originalSlot: null,
    })
  },

  cancelDrag: () => {
    const { draggingBookId, originalSlot, books } = get()
    if (!draggingBookId || !originalSlot) {
      set({ draggingBookId: null, dragPosition: null, dragStartScreenPos: null, originalSlot: null })
      return
    }
    const updatedBooks = books.map((b) =>
      b.id === draggingBookId
        ? {
            ...b,
            shelfIndex: originalSlot.shelfIndex,
            slotIndex: originalSlot.slotIndex,
            orientation: originalSlot.orientation,
          }
        : b
    )
    set({
      books: updatedBooks,
      draggingBookId: null,
      dragPosition: null,
      dragStartScreenPos: null,
      originalSlot: null,
    })
  },

  standUpBook: (bookId) => {
    const { books, config } = get()
    const updatedBooks = books.map((b) =>
      b.id === bookId ? { ...b, orientation: 'upright' as BookOrientation, stackOffset: 0 } : b
    )
    const completed = checkAllOrganized(updatedBooks, config.shelfCount, config.slotsPerShelf)
    set({
      books: updatedBooks,
      isCompleted: completed,
      showCelebration: completed,
    })
  },

  setHoveredBookId: (id) => set({ hoveredBookId: id }),

  dismissCelebration: () => set({ showCelebration: false }),

  updateConfig: (newConfig) => {
    const config = { ...get().config, ...newConfig }
    const books = generateRandomBooks(config)
    set({
      config,
      books,
      isCompleted: false,
      showCelebration: false,
      draggingBookId: null,
      dragPosition: null,
    })
  },
}))
