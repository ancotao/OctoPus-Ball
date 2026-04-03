# 章鱼波波 (OctoPus Ball) V1.0 实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 基于现有 React 原型，构建完整的章鱼波波 V1.0 前端应用（10个页面 + 管理后台），对齐 PRD 全部功能规格。

**Architecture:** 当前原型已有 10 个页面的 UI 骨架。实施策略为"自底向上"：先重构数据层和类型系统，再逐页面升级至 PRD 规格，最后补齐业务逻辑（钱包/预约/战力）和管理后台。保持现有 React + Vite + Tailwind v4 + Motion 技术栈，代码组织向 Taro 迁移友好的方向演进。

**Tech Stack:** React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Framer Motion (motion) + Lucide React

**PRD 文档:** `docs/plans/2026-04-03-octopus-ball-prd-design.md`

---

## 现有代码分析摘要

**已有资产（可复用）：**
- 10 个页面组件骨架：Home, Coach, Partner, Moments, Member, VenueMap, CoachProfile, HonorWall, Checkin, Poster
- 3 个通用组件：Header, BottomNav, Modal
- 完整的颜色体系（`@theme` 设计令牌）：primary `#006a34`、surface `#f4f6ff` 等
- 动画模式：`AnimatePresence` 页面切换、`motion.div` 弹窗、marquee 公告
- 导航机制：`useState` + history 栈

**需要改进：**
- `@theme` 缺少 `on-background`、`outline-variant` 令牌（多处引用但未定义）
- `types.ts` 有无效的 lucide-react import
- 所有 Mock 数据硬编码在 `App.tsx`，需抽离
- 多处用 `alert()` 做占位交互
- `HonorWall` 用 `any` 类型
- `VenueMap` 的 `PageId` import 未使用

**UI 风格规范（所有新代码须遵循）：**
- 主色调：`bg-primary`（深绿 #006a34）、`primary-container`（亮绿 #6dfe9c）
- 背景：`bg-surface`（#f4f6ff）、玻璃拟态 `.glass-panel`
- 圆角：大圆角 `rounded-2xl` ~ `rounded-3xl`
- 卡片：白底 `bg-white/90` 或 `bg-surface-container-lowest`，柔和阴影
- 字体：标题 `font-headline`（Lexend）、正文 `font-body`（Plus Jakarta Sans）
- 动画：`motion.div` + `AnimatePresence`，弹簧式弹窗，淡入淡出切换
- 图标：统一使用 `lucide-react`
- 布局：`h-screen` 满屏，顶栏固定 + 主区滚动 + 底栏固定

---

## Phase 0: 基础架构重构

### Task 0.1: 修复设计令牌缺失

**Files:**
- Modify: `src/index.css`

**Step 1: 补全 @theme 中缺失的颜色令牌**

在 `src/index.css` 的 `@theme` 块中添加缺失的令牌：

```css
--color-on-background: #1a1c1e;
--color-outline-variant: #c2c8d4;
```

**Step 2: 验证构建**

Run: `npm run lint`
Expected: 无 TypeScript 错误

**Step 3: Commit**

```bash
git add src/index.css
git commit -m "fix: 补全 @theme 缺失的 on-background 和 outline-variant 令牌"
```

---

### Task 0.2: 重构类型系统

**Files:**
- Modify: `src/types.ts`

**Step 1: 清理无效 import 并扩展类型定义**

重写 `src/types.ts`，移除无效的 lucide-react import，扩展类型以覆盖 PRD 全部数据模型：

```typescript
// ===== 页面导航 =====
export type PageId =
  | 'home'
  | 'coach'
  | 'partner'
  | 'moments'
  | 'member'
  | 'venue-map'
  | 'coach-profile'
  | 'honor-wall'
  | 'checkin'
  | 'poster'
  | 'recharge'
  | 'sub-card'
  | 'booking-history'
  | 'course-history'
  | 'my-reviews'
  | 'settings'
  | 'coach-apply';

// ===== 球种 =====
export type SportType = '网球' | '羽毛球' | '篮球' | '乒乓球' | '高尔夫' | '匹克球' | '台球';

export const SPORT_TYPES: SportType[] = ['网球', '羽毛球', '篮球', '乒乓球', '高尔夫', '匹克球', '台球'];

// ===== 教练相关 =====
export type CoachBadge = 'rookie' | 'senior' | 'ace' | 'master' | 'king';

export interface Coach {
  id: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  sports: SportType[];
  badge: CoachBadge;
  price: number;
  rating: number;
  reviewsCount: number;
  totalHours: number;
  studentCount: number;
  satisfaction: string;
  experience: string;
  tags: string[];
  certificates: string[];
  videoUrls: string[];
  isOnSite: boolean;
  currentZone?: string;
}

export interface CoachScheduleSlot {
  id: string;
  coachId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: 'available' | 'booked' | 'unavailable';
  bookedByUserId?: string;
  maxStudents: number;
  currentStudents: number;
}

// ===== 会员相关 =====
export type MemberCardType = '计时' | '月卡' | '年卡' | '体验卡';

export type MemberRank = '波波萌新' | '运动健将' | '竞技精英' | '场馆主宰' | '波波传奇';

export const RANK_TIERS: { rank: MemberRank; tier: string; minPoints: number; color: string }[] = [
  { rank: '波波萌新', tier: '青铜', minPoints: 0, color: '#9CA3AF' },
  { rank: '运动健将', tier: '黄金', minPoints: 300, color: '#F59E0B' },
  { rank: '竞技精英', tier: '钻石', minPoints: 800, color: '#3B82F6' },
  { rank: '场馆主宰', tier: '星耀', minPoints: 2000, color: '#8B5CF6' },
  { rank: '波波传奇', tier: '王者', minPoints: 5000, color: '#EF4444' },
];

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  cardType: MemberCardType;
  cardExpiry?: string;
  balance: number;
  battlePoints: number;
  rank: MemberRank;
  learningHours: number;
  totalHours: number;
  coachCount: number;
  badgeCount: number;
  isCoach: boolean;
  subCards: SubCard[];
  noShowCount: number;
  joinDate: string;
}

export interface SubCard {
  id: string;
  holderId: string;
  holderName: string;
  holderAvatar: string;
  monthlyLimit: number;
  monthlyUsed: number;
  status: 'active' | 'frozen';
  isMinor: boolean;
  activatedAt: string;
}

// ===== 钱包 =====
export interface RechargeOption {
  id: string;
  amount: number;
  bonus: number;
  label: string;
}

export const RECHARGE_OPTIONS: RechargeOption[] = [
  { id: 'r1', amount: 100, bonus: 0, label: '100元' },
  { id: 'r2', amount: 300, bonus: 30, label: '300元 送30' },
  { id: 'r3', amount: 500, bonus: 80, label: '500元 送80' },
  { id: 'r4', amount: 1000, bonus: 200, label: '1000元 送200' },
];

// ===== 预约 =====
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';

export interface Booking {
  id: string;
  userId: string;
  coachId: string;
  coachName: string;
  coachAvatar: string;
  sport: SportType;
  date: string;
  startTime: string;
  endTime: string;
  zone: string;
  status: BookingStatus;
  venueFee: number;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
}

// ===== 课程 =====
export type CourseStatus = 'idle' | 'checked_in' | 'in_class' | 'ended' | 'reviewed';

export interface CourseSession {
  id: string;
  bookingId: string;
  coachId: string;
  studentId: string;
  sport: SportType;
  startedAt: string;
  endedAt?: string;
  durationMinutes?: number;
  pointsEarned?: number;
  status: CourseStatus;
}

// ===== 评价 =====
export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  coachId: string;
  courseSessionId: string;
  rating: number; // 1-5
  content: string;
  images: string[];
  createdAt: string;
}

// ===== 动态 =====
export type MomentType = 'checkin' | 'levelup' | 'tips' | 'achievement' | 'daily';

export interface Moment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRank: MemberRank;
  content: string;
  images: string[];
  videoUrl?: string;
  type: MomentType;
  tags: string[];
  likes: number;
  commentCount: number;
  isLiked: boolean;
  location?: string;
  createdAt: string;
}

export interface MomentComment {
  id: string;
  momentId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

// ===== 搭子 =====
export type PartnerRequestStatus = 'open' | 'full' | 'expired' | 'completed';

export interface PartnerRequest {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRank: MemberRank;
  sport: SportType;
  date: string;
  startTime: string;
  endTime: string;
  maxPeople: number;
  currentPeople: number;
  description: string;
  status: PartnerRequestStatus;
  respondents: { userId: string; userName: string; userAvatar: string; confirmed: boolean }[];
  createdAt: string;
}

// ===== 场馆区域 =====
export interface VenueZone {
  id: string;
  name: string;
  sport: SportType;
  capacity: number;
  currentCount: number;
  pricePerHour: number;
  peakPricePerHour: number;
  status: 'free' | 'moderate' | 'busy';
  coaches: Pick<Coach, 'id' | 'name' | 'avatar' | 'badge' | 'rating'>[];
  position: { x: number; y: number; width: number; height: number };
}

// ===== 战力积分记录 =====
export type PointAction =
  | 'course_complete'
  | 'course_praised'
  | 'weekly_streak'
  | 'new_sport'
  | 'moment_liked'
  | 'partner_complete'
  | 'invite_user'
  | 'tech_certification'
  | 'cancel_booking'
  | 'no_show'
  | 'content_violation'
  | 'bad_review';

export interface PointRecord {
  id: string;
  userId: string;
  action: PointAction;
  points: number; // positive = earn, negative = deduct
  description: string;
  createdAt: string;
}

// ===== 成就勋章 =====
export interface Achievement {
  id: string;
  name: string;
  icon: string;
  description: string;
  condition: string;
  unlocked: boolean;
  unlockedAt?: string;
}

// ===== 通知 =====
export type NotificationType = 'booking' | 'course' | 'payment' | 'system' | 'social';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}
```

**Step 2: 验证构建**

Run: `npm run lint`
Expected: PASS（其他文件中引用旧类型的地方预期会报错，后续 Task 修复）

**Step 3: Commit**

```bash
git add src/types.ts
git commit -m "refactor: 重构类型系统，对齐 PRD 全部数据模型"
```

---

### Task 0.3: 抽离 Mock 数据层

**Files:**
- Create: `src/data/mock-coaches.ts`
- Create: `src/data/mock-moments.ts`
- Create: `src/data/mock-partners.ts`
- Create: `src/data/mock-user.ts`
- Create: `src/data/mock-venue.ts`
- Create: `src/data/mock-bookings.ts`
- Create: `src/data/index.ts`
- Modify: `src/App.tsx`（移除内联 Mock）

**Step 1: 创建 `src/data/` 目录并编写各 Mock 文件**

每个文件导出对应类型的模拟数据，数据量扩充至覆盖7大球种的合理规模：
- `mock-coaches.ts`：≥ 14 名教练（每球种至少2人），使用新 `Coach` 类型
- `mock-moments.ts`：≥ 8 条动态，含图文和成就类型
- `mock-partners.ts`：≥ 5 条搭子需求
- `mock-user.ts`：完整的 `UserProfile`，含副卡数据
- `mock-venue.ts`：7 个 `VenueZone`，对应7大球种区域
- `mock-bookings.ts`：≥ 3 条预约记录（不同状态）
- `index.ts`：统一导出

**Step 2: 修改 App.tsx，移除内联 Mock，改为 import**

将 `App.tsx` 中的 `COACHES`、`MOMENTS`、`PARTNERS`、`USER` 常量替换为从 `src/data/` 导入。

**Step 3: 验证页面正常渲染**

Run: `npm run dev`
手动验证 5 个 Tab 页面均正常显示。

**Step 4: Commit**

```bash
git add src/data/ src/App.tsx
git commit -m "refactor: 抽离 Mock 数据至 src/data/，扩充覆盖7球种"
```

---

### Task 0.4: 创建服务层接口

**Files:**
- Create: `src/services/coach-service.ts`
- Create: `src/services/booking-service.ts`
- Create: `src/services/user-service.ts`
- Create: `src/services/venue-service.ts`
- Create: `src/services/moment-service.ts`
- Create: `src/services/partner-service.ts`
- Create: `src/services/wallet-service.ts`
- Create: `src/services/point-service.ts`
- Create: `src/services/index.ts`

**Step 1: 创建各 service 文件**

每个 service 定义异步函数接口，V1.0 内部实现为读写 Mock 数据（后续替换为真实 API）：

示例 `coach-service.ts`：
```typescript
import type { Coach, CoachScheduleSlot, SportType, CoachBadge } from '../types';
import { mockCoaches } from '../data';

export async function getCoaches(filters?: {
  sport?: SportType;
  badge?: CoachBadge;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'rating' | 'price_asc' | 'price_desc' | 'hours';
}): Promise<Coach[]> {
  let result = [...mockCoaches];
  if (filters?.sport) result = result.filter(c => c.sports.includes(filters.sport!));
  if (filters?.badge) result = result.filter(c => c.badge === filters.badge);
  if (filters?.search) result = result.filter(c => c.name.includes(filters.search!));
  if (filters?.minPrice) result = result.filter(c => c.price >= filters.minPrice!);
  if (filters?.maxPrice) result = result.filter(c => c.price <= filters.maxPrice!);
  if (filters?.sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
  if (filters?.sortBy === 'price_asc') result.sort((a, b) => a.price - b.price);
  if (filters?.sortBy === 'price_desc') result.sort((a, b) => b.price - a.price);
  return result;
}

export async function getCoachById(id: string): Promise<Coach | undefined> {
  return mockCoaches.find(c => c.id === id);
}

export async function getCoachSchedule(coachId: string, weekOffset?: number): Promise<CoachScheduleSlot[]> {
  // 生成模拟排班数据
  // ...
}
```

其他 service 同理，覆盖 PRD 中定义的所有业务操作。

**Step 2: Commit**

```bash
git add src/services/
git commit -m "feat: 创建服务层接口，Mock 实现覆盖全部业务操作"
```

---

### Task 0.5: 引入简易状态管理

**Files:**
- Create: `src/store/app-context.tsx`
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

**Step 1: 创建 AppContext**

使用 React Context + useReducer 管理全局状态，替代 App.tsx 中散落的 useState：

```typescript
// src/store/app-context.tsx
import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { PageId, UserProfile, Coach, Booking, Notification } from '../types';

interface AppState {
  activeTab: PageId;
  history: PageId[];
  user: UserProfile;
  selectedCoach: Coach | null;
  activeBookings: Booking[];
  notifications: Notification[];
  isCoachMode: boolean;
}

type AppAction =
  | { type: 'NAVIGATE_TO'; page: PageId }
  | { type: 'GO_BACK' }
  | { type: 'SET_TAB'; tab: PageId }
  | { type: 'SELECT_COACH'; coach: Coach }
  | { type: 'CLEAR_COACH' }
  | { type: 'TOGGLE_COACH_MODE' }
  | { type: 'UPDATE_USER'; user: Partial<UserProfile> }
  | { type: 'SET_BOOKINGS'; bookings: Booking[] };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'NAVIGATE_TO':
      return { ...state, activeTab: action.page, history: [...state.history, action.page] };
    case 'GO_BACK': {
      const newHistory = state.history.slice(0, -1);
      return { ...state, activeTab: newHistory[newHistory.length - 1] || 'home', history: newHistory };
    }
    case 'SET_TAB':
      return { ...state, activeTab: action.tab, history: [action.tab], selectedCoach: null };
    case 'SELECT_COACH':
      return { ...state, selectedCoach: action.coach };
    case 'CLEAR_COACH':
      return { ...state, selectedCoach: null };
    case 'TOGGLE_COACH_MODE':
      return { ...state, isCoachMode: !state.isCoachMode };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.user } };
    case 'SET_BOOKINGS':
      return { ...state, activeBookings: action.bookings };
    default:
      return state;
  }
}

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<AppAction> } | null>(null);

export function AppProvider({ children, initialUser }: { children: ReactNode; initialUser: UserProfile }) {
  const [state, dispatch] = useReducer(appReducer, {
    activeTab: 'home',
    history: ['home'],
    user: initialUser,
    selectedCoach: null,
    activeBookings: [],
    notifications: [],
    isCoachMode: false,
  });
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
```

**Step 2: 在 main.tsx 中包裹 AppProvider**

**Step 3: 重构 App.tsx，使用 useApp() 替代散落的 useState**

**Step 4: 验证所有页面导航正常**

Run: `npm run dev`
手动验证 Tab 切换、二级页面进入/返回均正常。

**Step 5: Commit**

```bash
git add src/store/ src/App.tsx src/main.tsx
git commit -m "refactor: 引入 AppContext 状态管理，替代 App.tsx 散落的 useState"
```

---

### Task 0.6: 创建通用 UI 组件库

**Files:**
- Create: `src/components/Toast.tsx`
- Create: `src/components/Badge.tsx`
- Create: `src/components/SportTag.tsx`
- Create: `src/components/RankBadge.tsx`
- Create: `src/components/CoachCard.tsx`
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/LoadingSpinner.tsx`
- Create: `src/components/ConfirmDialog.tsx`
- Modify: `src/components/Modal.tsx`（增强功能）

**Step 1: 逐个创建组件**

每个组件遵循现有 UI 风格：
- `Toast`：替代所有 `alert()` 调用，底部弹出消息条
- `Badge`：教练勋章图标组件（根据 CoachBadge 显示不同样式）
- `SportTag`：球种标签胶囊（绿底白字）
- `RankBadge`：会员段位标签（颜色根据段位变化）
- `CoachCard`：教练瀑布流卡片（统一提取，Home/Coach/VenueMap 复用）
- `EmptyState`：空状态占位图
- `LoadingSpinner`：加载动画
- `ConfirmDialog`：二次确认弹窗（替代 `confirm()`）

**Step 2: 验证构建**

Run: `npm run lint`

**Step 3: Commit**

```bash
git add src/components/
git commit -m "feat: 创建通用 UI 组件库（Toast/Badge/SportTag/RankBadge/CoachCard 等）"
```

---

## Phase 1: 一级 Tab 页面升级

### Task 1.1: 首页 (Home) 升级

**Files:**
- Modify: `src/pages/Home.tsx`

**对标 PRD 5.1，需要补齐/升级：**

1. **公告跑马灯**：已有 marquee 基础，需从 Mock 数据动态渲染荣誉动态文案
2. **场馆实况区**：将硬编码热力数据替换为 `VenueZone[]` 驱动，颜色根据 `status` 变化（绿/黄/红）
3. **区域点击**：点击区域弹出 Modal，显示该区在岗教练列表（使用 `CoachCard` 组件），点击教练跳转 `coach-profile`
4. **快捷入口**：补充"充值"、"扫码进场"、"月卡购买"3个圆形图标按钮
5. **我的预约悬浮窗**：从 `activeBookings` 获取最近预约，显示倒计时；无预约时显示引导文案
6. **替换 alert()**：所有 `alert` 替换为 `Toast` 或 `ConfirmDialog`

**Step 1: 按上述要求重写 Home.tsx**

保持现有的布局结构和动画风格，内部数据改为从 Context/service 获取。

**Step 2: 验证**

Run: `npm run dev`
验证：公告滚动、热力图点击、教练弹窗、快捷入口、预约悬浮窗。

**Step 3: Commit**

```bash
git add src/pages/Home.tsx
git commit -m "feat: 首页升级 - 动态数据/区域教练弹窗/快捷入口/预约悬浮窗"
```

---

### Task 1.2: 教练页 (Coach) 升级

**Files:**
- Modify: `src/pages/Coach.tsx`

**对标 PRD 5.2，需要补齐/升级：**

1. **球种筛选**：扩展为 7 种球类完整标签（当前可能只有部分）
2. **段位筛选**：新增下拉选择教练段位（新晋助教 ~ 荣耀章鱼王）
3. **价格区间筛选**：新增价格区间下拉
4. **排序方式**：顶部 Tab 增加"综合推荐/好评优先/价格低→高/课时量"切换
5. **教练卡片**：使用统一 `CoachCard` 组件，展示勋章图标
6. **数据源**：调用 `coachService.getCoaches(filters)` 替代内联 filter

**Step 1: 按上述要求重写 Coach.tsx**

**Step 2: 验证**

Run: `npm run dev`
验证：7 球种筛选、段位筛选、价格筛选、排序切换、卡片点击跳转。

**Step 3: Commit**

```bash
git add src/pages/Coach.tsx
git commit -m "feat: 教练页升级 - 完整7球种/段位/价格筛选 + 多维排序"
```

---

### Task 1.3: 搭子页 (Partner) 升级

**Files:**
- Modify: `src/pages/Partner.tsx`

**对标 PRD 5.3，需要补齐/升级：**

1. **发布表单**：完善发布 Modal，包含球种选择、日期时间选择器、人数、描述
2. **需求大厅**：卡片使用新 `PartnerRequest` 类型，展示段位标签 (`RankBadge`)
3. **筛选**：球种标签 + 时间快捷筛选（今天/明天/本周）
4. **报名流程**：点击"我要参加" → 模拟确认 → 状态更新为已报名
5. **结对成功**：卡片变为"已满员"样式，显示结对成员

**Step 1: 重写 Partner.tsx**

**Step 2: 验证**

**Step 3: Commit**

```bash
git add src/pages/Partner.tsx
git commit -m "feat: 搭子页升级 - 完整发布流程/报名/结对/时间筛选"
```

---

### Task 1.4: 动态页 (Moments) 升级

**Files:**
- Modify: `src/pages/Moments.tsx`

**对标 PRD 5.4，需要补齐/升级：**

1. **内容类型扩展**：支持 `achievement` 和 `daily` 类型，成就卡片特殊样式
2. **评论功能**：点击评论图标展开评论区（底部半屏 Modal）
3. **视频占位**：`videoUrl` 存在时显示视频播放占位卡片（真实播放待小程序端实现）
4. **发布增强**：发布 Modal 支持选择话题标签（预设标签横滑选择）
5. **海报入口**：顶部 Banner 引导跳转海报页

**Step 1: 重写 Moments.tsx**

**Step 2: 验证**

**Step 3: Commit**

```bash
git add src/pages/Moments.tsx
git commit -m "feat: 动态页升级 - 评论/视频占位/话题标签/成就卡片"
```

---

### Task 1.5: 会员页 (Member) 升级

**Files:**
- Modify: `src/pages/Member.tsx`

**对标 PRD 5.5，需要补齐/升级：**

1. **会员卡片**：使用 `UserProfile` 完整数据，展示余额、段位（`RankBadge`）、卡类型
2. **数据面板**：从2格扩展为4格（学习时长、运动时长、教练数、勋章数）
3. **功能列表**：补全所有入口（我的预约、课程记录、副卡管理、我的评价、荣誉墙、购买月/年卡、设置）
4. **副卡管理入口**：点击进入副卡管理页面（新页面，Task 2.6 实现）
5. **教练模式切换**：`isCoach` 为 true 时显示切换按钮
6. **充值 Modal**：使用 `RECHARGE_OPTIONS` 常量，展示赠送金额

**Step 1: 重写 Member.tsx**

**Step 2: 验证**

**Step 3: Commit**

```bash
git add src/pages/Member.tsx
git commit -m "feat: 会员页升级 - 4格面板/完整功能列表/副卡入口/充值档位"
```

---

## Phase 2: 二级页面升级

### Task 2.1: 场馆地图页 (VenueMap) 升级

**Files:**
- Modify: `src/pages/VenueMap.tsx`

**对标 PRD 5.6，需要补齐/升级：**

1. **全景地图**：用 `VenueZone[]` 数据驱动，7个区域可视化（彩色块+球种图标+人数气泡）
2. **区域颜色**：根据 `status`（free=绿, moderate=黄, busy=红）动态着色
3. **底部弹窗**：点击区域弹出半屏面板，展示该区在岗教练（CoachCard），可直接预约
4. **实时标识**：顶部显示"实时"脉冲动画 + 总人数
5. **移除未使用的 PageId import**

**Step 1: 重写 VenueMap.tsx**

**Step 2: Commit**

```bash
git add src/pages/VenueMap.tsx
git commit -m "feat: 场馆地图升级 - 7区域数据驱动/热力颜色/在岗教练弹窗"
```

---

### Task 2.2: 教练详情页 (CoachProfile) 升级

**Files:**
- Modify: `src/pages/CoachProfile.tsx`

**对标 PRD 5.7，需要补齐/升级：**

1. **教练勋章**：根据 `badge` 展示对应等级图标和动效
2. **资质展示**：证书图片轮播（横滑卡片）
3. **教学视频**：`videoUrls` 横滑轮播（视频缩略图占位）
4. **排班日历**：可视化周历视图，使用 `CoachScheduleSlot` 数据
   - 绿色块 = available，灰色 = unavailable，蓝色 = booked
   - 点击绿色块弹出预约确认面板
5. **预约确认面板**：展示日期、时段、场地、费用 → "确认预约"按钮 → Toast 提示
6. **评价 Tab**：使用 `Review[]` 数据渲染真实评价列表
7. **替换所有 alert/confirm**

**Step 1: 重写 CoachProfile.tsx**

**Step 2: Commit**

```bash
git add src/pages/CoachProfile.tsx
git commit -m "feat: 教练详情升级 - 排班日历/预约确认/资质轮播/评价列表"
```

---

### Task 2.3: 荣誉墙页 (HonorWall) 升级

**Files:**
- Modify: `src/pages/HonorWall.tsx`

**对标 PRD 5.8，需要补齐/升级：**

1. **3D 章鱼勋章**：保持现有 CSS 3D 旋转效果，升级外观根据用户实际段位变化
2. **晋级轨迹树**：使用 `RANK_TIERS` 常量渲染，已达成节点点亮+发光
3. **特权明细**：点击段位节点弹出特权详情卡片（Modal）
4. **进度提示**：根据用户当前 `battlePoints` 计算距下一段位差距
5. **特殊成就**：渲染彩蛋勋章列表，已解锁的高亮
6. **分享按钮**："分享荣誉墙"（Toast 提示）
7. **修复 `selectedPerk: any`** → 使用正确类型
8. **移除未使用的 `onBack` prop**

**Step 1: 重写 HonorWall.tsx**

**Step 2: Commit**

```bash
git add src/pages/HonorWall.tsx
git commit -m "feat: 荣誉墙升级 - 动态段位/轨迹树/特权明细/成就勋章"
```

---

### Task 2.4: 签到核销页 (Checkin) 升级

**Files:**
- Modify: `src/pages/Checkin.tsx`

**对标 PRD 5.9，需要补齐/升级：**

**教练端视图：**
1. 核销码生成按钮 → 生成模拟二维码（显示动态码 UI）
2. 课程进行中状态：学员信息、实时计时器（`useEffect` + `setInterval`）
3. "结束课程"二次确认（`ConfirmDialog`）
4. 今日概览面板：驻馆时长、完成课时数、预约数、预计收入

**会员端视图：**
1. 扫码上课按钮 → 模拟扫码成功动画
2. 课程进行中计时
3. 下课确认面板 → 战力积分奖励动画（金币飘落效果）
4. 评价弹窗（星级+文字+照片选择）

**Step 1: 重写 Checkin.tsx**

**Step 2: Commit**

```bash
git add src/pages/Checkin.tsx
git commit -m "feat: 核销页升级 - 教练码/实时计时/评价弹窗/积分动画"
```

---

### Task 2.5: 海报页 (Poster) 升级

**Files:**
- Modify: `src/pages/Poster.tsx`

**对标 PRD 5.10，需要补齐/升级：**

1. **数据汇总**：从 `UserProfile` 提取真实数据（时长、段位、教练数等）
2. **海报模板**：实现 3 款不同风格模板（运动风/极简风/暗黑风），横滑切换
3. **自定义开关**：可选显示/隐藏数据项（Toggle 控件）
4. **小程序码占位**：底部显示二维码占位图
5. **操作按钮**："保存至相册"+"分享"双按钮 → Toast 提示

**Step 1: 重写 Poster.tsx**

**Step 2: Commit**

```bash
git add src/pages/Poster.tsx
git commit -m "feat: 海报页升级 - 3款模板/数据汇总/自定义开关"
```

---

### Task 2.6: 新增副卡管理页

**Files:**
- Create: `src/pages/SubCardManage.tsx`
- Modify: `src/types.ts`（PageId 添加 'sub-card'）
- Modify: `src/App.tsx`（添加路由）

**对标 PRD 主线5 副卡赠送功能：**

1. **副卡列表**：展示已赠出的副卡（持有人头像、姓名、本月消费/额度、状态）
2. **调整额度**：点击卡片弹出额度调整 Modal（数字输入）
3. **冻结/解冻**：滑动操作或长按菜单
4. **赠送入口**：底部"赠送新副卡"按钮（最多3张限制提示）
5. **赠送流程**：弹出赠送 Modal → 选择"微信分享"或"到店关联" → Toast

**Step 1: 创建 SubCardManage.tsx**

**Step 2: 注册到 App.tsx 路由**

**Step 3: Commit**

```bash
git add src/pages/SubCardManage.tsx src/App.tsx src/types.ts
git commit -m "feat: 新增副卡管理页 - 列表/额度调整/冻结/赠送"
```

---

### Task 2.7: 新增充值页

**Files:**
- Create: `src/pages/Recharge.tsx`
- Modify: `src/App.tsx`

**对标 PRD 7.2 钱包充值体系：**

1. **当前余额展示**：顶部大字显示钱包余额
2. **充值档位**：4 个预设档位卡片 + 自定义金额输入
3. **赠送提示**：每个档位显示赠送金额（高亮）
4. **确认支付**：底部"立即充值"按钮 → 确认弹窗 → Toast "充值成功"
5. **充值记录**：底部可展开的近期充值记录列表

**Step 1: 创建 Recharge.tsx**

**Step 2: 注册到 App.tsx 路由**

**Step 3: Commit**

```bash
git add src/pages/Recharge.tsx src/App.tsx
git commit -m "feat: 新增充值页 - 4档位 + 自定义金额 + 赠送提示"
```

---

## Phase 3: 业务逻辑完善

### Task 3.1: 预约闭环

**Files:**
- Modify: `src/services/booking-service.ts`
- Modify: `src/pages/CoachProfile.tsx`
- Modify: `src/pages/Home.tsx`
- Create: `src/pages/BookingHistory.tsx`

**实现：**
1. `bookingService.createBooking()` → 创建预约单、从 Mock 钱包扣费
2. `bookingService.cancelBooking()` → 根据取消时机计算退费比例和战力惩罚
3. 教练详情页点击排班日历 → 调用 createBooking → 预约成功 Toast + 悬浮窗更新
4. 首页"我的预约"悬浮窗：从 `activeBookings` 计算倒计时
5. 新增"预约记录"页面：列表展示所有预约（可筛选状态）

**Commit:**

```bash
git commit -m "feat: 预约闭环 - 创建/取消预约 + 战力惩罚 + 预约记录页"
```

---

### Task 3.2: 课程核销闭环

**Files:**
- Modify: `src/services/booking-service.ts`
- Modify: `src/services/point-service.ts`
- Modify: `src/pages/Checkin.tsx`

**实现：**
1. 教练"生成核销码" → 创建 `CourseSession`（status: checked_in）
2. 会员"扫码上课" → 开始计时（status: in_class）
3. 教练"结束课程" → 停止计时，计算时长（status: ended）
4. 会员"确认+评价" → 发放战力积分（status: reviewed）
5. `pointService.addPoints()` → 创建 PointRecord，更新 UserProfile.battlePoints
6. 积分动画：金币飘落效果（Framer Motion）

**Commit:**

```bash
git commit -m "feat: 课程核销闭环 - 扫码/计时/结课/评价/积分发放"
```

---

### Task 3.3: 战力积分与段位计算

**Files:**
- Modify: `src/services/point-service.ts`
- Modify: `src/store/app-context.tsx`

**实现：**
1. `pointService.calculateRank(points)` → 根据 `RANK_TIERS` 返回当前段位
2. 积分变动时自动重新计算段位，如有变化触发全局通知
3. 段位降级检测逻辑（月末结算模拟）
4. 积分明细查询 `pointService.getPointHistory(userId)`

**Commit:**

```bash
git commit -m "feat: 战力积分引擎 - 段位计算/升降级/积分明细"
```

---

### Task 3.4: 搭子结对闭环

**Files:**
- Modify: `src/services/partner-service.ts`
- Modify: `src/pages/Partner.tsx`

**实现：**
1. `partnerService.publish()` → 创建搭子需求（限制同时最多3条）
2. `partnerService.respond()` → 报名响应
3. `partnerService.confirm()` → 发布者确认 → 状态变为结对
4. 结对后卡片 UI 变化：显示"已满员"+ 成员列表 + "一起约教练"跳转按钮
5. 需求过期自动处理

**Commit:**

```bash
git commit -m "feat: 搭子结对闭环 - 发布/报名/确认/过期处理"
```

---

### Task 3.5: 动态发布与互动

**Files:**
- Modify: `src/services/moment-service.ts`
- Modify: `src/pages/Moments.tsx`

**实现：**
1. `momentService.publish()` → 创建动态（图文/话题标签）
2. `momentService.like()` / `unlike()` → 点赞/取消
3. `momentService.comment()` → 发表评论
4. `momentService.getComments(momentId)` → 获取评论列表
5. 系统自动生成成就动态（段位升级、获得勋章）

**Commit:**

```bash
git commit -m "feat: 动态互动 - 发布/点赞/评论/系统成就动态"
```

---

## Phase 4: 管理后台

### Task 4.1: 后台项目搭建

**Files:**
- Create: `src/admin/AdminApp.tsx`
- Create: `src/admin/AdminLayout.tsx`
- Create: `src/admin/components/Sidebar.tsx`
- Create: `src/admin/components/AdminHeader.tsx`
- Create: `src/admin/pages/Dashboard.tsx`
- Modify: `src/App.tsx`（添加管理后台入口切换）

**实现：**
后台采用同一 React 项目内的独立模块（通过路由区分），不另建项目。
- 左侧侧边栏导航（8个模块）
- 顶部 AdminHeader 显示当前角色和退出
- AdminLayout 包裹所有后台页面
- Dashboard 首页：4个核心指标卡片 + 趋势图占位 + 教练排行 + 预警提示

**UI 风格：** 延续绿白主色调，但采用桌面端宽屏布局（左侧侧边栏 + 右侧内容区）。

**Commit:**

```bash
git commit -m "feat: 管理后台框架 - AdminLayout/Sidebar/Dashboard"
```

---

### Task 4.2: 教练管理模块

**Files:**
- Create: `src/admin/pages/CoachManage.tsx`

**实现：**
1. 待审核列表：卡片展示申请材料 → 通过/拒绝按钮
2. 已入驻列表：表格形式（姓名、球种、等级、好评率、状态）
3. 操作：上架/下架、查看详情弹窗

**Commit:**

```bash
git commit -m "feat: 后台教练管理 - 审核/列表/上下架"
```

---

### Task 4.3: 会员管理模块

**Files:**
- Create: `src/admin/pages/MemberManage.tsx`

**实现：**
1. 会员列表：搜索 + 筛选（卡类型/段位）
2. 会员详情弹窗：基本信息、余额、副卡、预约记录
3. 操作：代客充值、冻结账号

**Commit:**

```bash
git commit -m "feat: 后台会员管理 - 搜索/详情/充值/冻结"
```

---

### Task 4.4: 场馆热力监控

**Files:**
- Create: `src/admin/pages/VenueMonitor.tsx`

**实现：**
1. 实时场馆俯视图（复用 VenueZone 数据，桌面端大尺寸展示）
2. 各区域人数/容量/教练分布
3. 历史热力时间轴（Mock 数据）

**Commit:**

```bash
git commit -m "feat: 后台场馆热力监控 - 实时俯视图/教练分布"
```

---

### Task 4.5: 订单管理与财务报表

**Files:**
- Create: `src/admin/pages/OrderManage.tsx`
- Create: `src/admin/pages/FinanceReport.tsx`

**实现：**
1. 订单管理：预约单+消费单列表，状态筛选，详情查看
2. 财务报表：收入总览卡片、月度趋势图（简单柱状图/折线图用 CSS 实现或引入轻量图表库）
3. 导出按钮（Mock Toast）

**Commit:**

```bash
git commit -m "feat: 后台订单管理 + 财务报表"
```

---

### Task 4.6: 内容审核与系统设置

**Files:**
- Create: `src/admin/pages/ContentReview.tsx`
- Create: `src/admin/pages/SystemSettings.tsx`

**实现：**
1. 内容审核：待审列表 + 通过/删除/警告操作
2. 系统设置：场馆信息表单、场租价格配置（7球种各自定价）、充值档位配置、角色账号管理

**Commit:**

```bash
git commit -m "feat: 后台内容审核 + 系统设置"
```

---

## Phase 5: 收尾打磨

### Task 5.1: 全局 UI 一致性检查

**Files:**
- 所有 `src/pages/*.tsx` 和 `src/components/*.tsx`

**检查项：**
1. 所有 `alert()` / `confirm()` 已替换为 Toast / ConfirmDialog
2. 所有颜色使用 `@theme` 中定义的语义色（无 hardcoded hex）
3. 所有页面 `h-screen` 满屏布局
4. 动画风格统一（入场淡入、弹窗弹簧、列表交错）
5. 空状态用 `EmptyState` 组件
6. 加载状态用 `LoadingSpinner`

**Commit:**

```bash
git commit -m "polish: 全局 UI 一致性检查与修复"
```

---

### Task 5.2: TypeScript 严格检查

**Files:**
- 所有 `.tsx` / `.ts` 文件

**Step 1: 修复所有 TypeScript 错误**

Run: `npm run lint`
逐一修复报错。

**Step 2: 消除 `any` 类型**

全局搜索 `: any`，替换为正确类型。

**Commit:**

```bash
git commit -m "fix: 修复全部 TypeScript 错误，消除 any 类型"
```

---

### Task 5.3: 响应式与性能优化

**Files:**
- 相关页面文件

**实现：**
1. 图片使用 `loading="lazy"`
2. 长列表（教练、动态）考虑虚拟滚动（如数据量大可引入 `@tanstack/react-virtual`）
3. 组件拆分：大页面提取子组件，减少不必要的重渲染
4. `useMemo` / `useCallback` 优化高频计算

**Commit:**

```bash
git commit -m "perf: 图片懒加载/组件拆分/memo 优化"
```

---

## 实施顺序总结

| Phase | 任务数 | 预估工时 | 前置依赖 |
|-------|--------|----------|----------|
| **Phase 0** 基础架构 | 6 个 Task | 3-4 天 | 无 |
| **Phase 1** 一级Tab升级 | 5 个 Task | 4-5 天 | Phase 0 |
| **Phase 2** 二级页面升级 | 7 个 Task | 5-6 天 | Phase 0 |
| **Phase 3** 业务逻辑 | 5 个 Task | 4-5 天 | Phase 1 + 2 |
| **Phase 4** 管理后台 | 6 个 Task | 5-6 天 | Phase 0 |
| **Phase 5** 收尾打磨 | 3 个 Task | 2-3 天 | 全部 |

**总计:** 32 个 Task，约 23-29 个工作日

> **注意：** Phase 1 和 Phase 2 可并行推进；Phase 4（管理后台）与 Phase 1-3（小程序端）可并行推进。
