## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["React App"] --> B["3D 场景 (R3F)"]
        A --> C["UI 覆盖层"]
        B --> D["书架模型"]
        B --> E["书籍模型"]
        B --> F["灯光与后处理"]
        C --> G["配置面板"]
        C --> H["完成反馈"]
    end
    subgraph "状态层"
        I["Zustand Store"] --> J["书籍状态数据"]
        I --> K["交互状态"]
        I --> L["配置数据"]
    end
    A --> I
    E --> I
    G --> I
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **3D 渲染**：three + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **初始化工具**：vite-init (react-ts 模板)
- **后端**：无（纯前端应用）
- **数据库**：无（状态全部在内存中管理）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主场景页面，包含3D书架和所有交互 |

## 4. 核心数据模型

### 书籍状态

```typescript
type BookOrientation = 'upright' | 'lying' | 'stacked'

interface BookData {
  id: string
  slotIndex: number
  shelfIndex: number
  orientation: BookOrientation
  height: number
  width: number
  depth: number
  color: string
  title: string
  zIndex: number
}

interface ShelfConfig {
  bookCount: number
  bookColors: string[]
  shelfCount: number
  slotsPerShelf: number
}
```

### 状态管理

```typescript
interface BookshelfStore {
  books: BookData[]
  draggingBookId: string | null
  isCompleted: boolean
  config: ShelfConfig
  shuffleBooks: () => void
  resetBooks: () => void
  moveBook: (bookId: string, slotIndex: number, shelfIndex: number) => void
  standUpBook: (bookId: string) => void
  setDragging: (bookId: string | null) => void
  checkCompletion: () => void
  updateConfig: (config: Partial<ShelfConfig>) => void
}
```

## 5. 3D 场景架构

### 书架结构
- 书架为木质长方体组合：两侧板 + 多层搁板 + 背板
- 每层搁板划分为等宽槽位（slots），每个槽位可放一本书
- 书籍在槽位中的位置由 (shelfIndex, slotIndex) 决定

### 书籍状态与渲染
- **竖放 (upright)**：书籍沿Y轴竖直放置，书脊朝向相机（Z轴正方向）
- **横放 (lying)**：书籍绕Z轴旋转90°，躺在搁板上
- **堆叠 (stacked)**：多本书水平叠放，yOffset递增

### 交互实现
- 使用 @react-three/drei 的 `useDrag` 或自定义 raycaster 拖拽
- 悬停检测：onPointerOver / onPointerOut
- 拖拽：onPointerDown 开始 → onPointerMove 跟随 → onPointerUp 释放吸附
- 点击横放书：触发竖起动画（旋转补间）
- 吸附逻辑：释放时检测最近空槽位，自动插入

### 完成判定
- 所有书籍 orientation === 'upright'
- 所有书籍在不同槽位（无重叠）
- 书籍高度大致有序（相邻书籍高度差不超过阈值）
