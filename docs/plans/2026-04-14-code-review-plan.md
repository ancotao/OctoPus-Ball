# 章鱼波波前端代码审查与修改计划

> **日期：** 2026-04-14  
> **分析范围：** `src/` React + Vite 前端原型  
> **依据：** PRD `2026-04-03-octopus-ball-prd-design.md` + 架构设计 `2026-04-14-octopus-ball-architecture.md`

---

## 一、问题总览

经对 `src/` 代码库全量扫描，发现以下 **5 类问题**，共 **15 项**，按严重程度排序：

| 优先级 | 类别 | 问题数 |
|--------|------|--------|
| 🔴 Critical | 架构级缺陷（影响业务正确性） | 4 |
| 🟠 High | 服务层与状态管理 Bug | 5 |
| 🟡 Medium | 页面功能存根/缺失 | 4 |
| 🟢 Low | 类型系统与构建 | 2 |

---

## 二、问题详细说明

### 🔴 Critical — 架构级缺陷

---

#### C1：全局无 `storeId` 上下文（最高优先级）

**现状：** 整个 `src/` 代码库中——
- `UserProfile`、`Booking`、`VenueZone`、`PartnerRequest` 等核心类型均无 `storeId` 字段
- `AppContext` state 无 `currentStoreId`
- 所有 Service 函数签名无 `storeId` 参数
- 无门店选择/切换 UI

**架构文档要求：** 「门店上下文是第一等公民；所有列表、写入、核销默认按 `storeId` 过滤或归属」（架构文档 §1.1、§8.4）

**影响：** 整个数据流与后端 API 约定不兼容；将来对接真实后端时需要大量返工。

---

#### C2：状态管理双头问题（服务层绕过 AppContext）

**现状：** 两套互相独立的"状态源"：

| 位置 | 内容 | 谁读它 |
|------|------|--------|
| `AppContext` → `state.user` | React state，驱动渲染 | 所有页面组件 |
| `mock-user.ts` → `mockUser`（模块级变量） | 被 Service 直接 mutate | `wallet-service.ts`、`point-service.ts` |

```ts
// wallet-service.ts 直接 mutate 模块变量
mockUser.balance += amount + bonus;   // ← AppContext 里的 state.user.balance 永远不更新

// point-service.ts 同理
mockUser.battlePoints += points;      // ← UI 不会重渲
mockUser.rank = calculateRank(...);
```

**结果：** `recharge()`、`addPoints()` 调用后，页面余额/战力数字不变，体验完全错误。

---

#### C3：取消预约惩罚规则与 PRD 不符

**现状（`booking-service.ts`）：**

```
≥ 24h → 全额退，扣 0 pts
≥ 2h  → 退 50%，扣 10 pts
< 2h  → 不退，  扣 30 pts
```

**PRD 6.3 要求：**

```
≥ 24h     → 全额退，扣 5 pts
12–24h    → 退 75%，扣 15 pts
2–12h     → 退 50%，扣 30 pts
< 2h      → 不退，  扣 50 pts
爽约      → 不退，  扣 100 pts
```

两处错误：① 缺少 12–24h 档位；② 各档扣分值全部错误。

---

#### C4：Admin 后台各模块内容为空存根

**现状：** `Admin.tsx` 有完整侧边导航（8个模块），但点击任意模块均无内容渲染——`section` state 切换后只有空白。PRD §8.2 要求这 8 个模块各有具体内容。

---

### 🟠 High — 服务层与状态管理 Bug

---

#### H1：`PartnerPage` 绕过服务层，直接消费 mock 数据

```tsx
// member-routes.tsx 第 146 行
<Route path="/partner" element={<PartnerPage partners={mockPartners} />} />
```

`partner-service.ts` 已存在，但完全未被调用。`mockPartners` 硬编码进路由，搭子发布/报名操作的结果不会写回列表。

---

#### H2：`VenueMap` 绕过服务层，教练数据硬编码

```tsx
// member-routes.tsx 第 116 行
<VenueMap coaches={mockCoaches} ... />
```

`coach-service.ts` 的 `getCoaches()` 已实现，未被调用。

---

#### H3：`CoachProfileRoute` 内联 mock 查找，不走服务层

```tsx
// member-routes.tsx 第 27 行
const [coach] = [coachId ? mockCoaches.find((item) => item.id === coachId) : undefined];
```

应使用 `getCoachById(coachId)` 异步查询。

---

#### H4：`main.tsx` 初始化 `AppProvider` 用 `mockGuestUser`，但所有服务操作的是 `mockUser`

```ts
// main.tsx
<AppProvider initialUser={mockGuestUser} ...>

// wallet-service.ts（操作另一个对象）
import { mockUser } from '../data/mock-user';
mockUser.balance += ...;
```

两个对象完全独立。充值等操作改了 `mockUser` 但 AppContext 里是 `mockGuestUser`，等于改了无人读的数据。

---

#### H5：`Checkin.tsx` 核销逻辑几乎全部是存根

- 二维码：用 Material Icon 占位，无真实 QR 生成（如 `qrcode` / `qrcode.react`）
- 无 `storeId` 验证（架构文档 §8.2 核销流程必须校验门店）
- 计时器纯本地 `useState`，页面刷新即丢失，无 `LessonSession` 关联
- 「结束课程→确认→战力发放」只是 `setStatus('finished')` + 静态文字，未调用任何 service

---

### 🟡 Medium — 页面功能缺失

---

#### M1：`MemberCardType` 类型缺少 `'游客'`

```ts
// types.ts 第 147 行
export type MemberCardType = '计时' | '月卡' | '年卡' | '体验卡';
// ↑ 缺少 '游客'

// mock-user.ts 第 9 行
cardType: '游客',  // ← TypeScript 不报错？因为 mockGuestUser 写法类型断言绕过了
```

`Home.tsx` 通过 `user.cardType === '游客'` 做分支判断，若类型不包含该值，在严格模式下会产生歧义。

---

#### M2：缺少三个已定义 PageId 对应的路由与页面组件

`page-config.ts` 定义了这些 `PageId`，但 `member-routes.tsx` 中没有对应路由：

| PageId | 路由 | 页面组件 | 现状 |
|--------|------|----------|------|
| `course-history` | `/course-history` | `CourseHistory.tsx` | 完全缺失 |
| `my-reviews` | `/my-reviews` | `MyReviews.tsx` | 完全缺失 |
| `settings` | `/settings` | `Settings.tsx` | 完全缺失 |

---

#### M3：`Booking` 类型缺少 `storeId` 字段

与 C1 相关但独立：即使将来补充了 store 上下文，现有 `Booking` 类型也无法承载「门店归属」信息，需单独加字段。

---

#### M4：`Coach` 类型缺少 `storeId` 字段

教练归属门店在预约/核销链路中需要校验，当前类型无此字段。

---

### 🟢 Low — 类型与构建

---

#### L1：构建产物单包超 500KB（代码分割缺失）

```
dist/assets/index-g7syA9b3.js  517.94 kB  (gzip: 158.23 kB)
```

所有页面、组件、数据均打进同一 chunk，首屏加载不必要内容。

**对应架构文档 §11.1：** 小程序冷启动 ≤ 2s；React 原型的启动性能应同等对待。

---

#### L2：`CoachSchedule` 中排班时段随机生成，不可测试

```ts
// coach-service.ts 第 82 行
const rand = Math.random();
const status = rand < 0.5 ? 'available' : ...
```

每次调用结果不同，无法基于固定场景编写测试或演示确定性 UI 状态。

---

## 三、修改计划

按依赖顺序排列，优先修复阻塞后续开发的基础层。

---

### Phase 1：基础层修复（Critical 前置）

> 目标：修好状态管理根基，其他所有任务都依赖这一层。

#### Task 1.1 — 修复 MemberCardType，补充「游客」

**文件：** `src/types.ts`

```ts
export type MemberCardType = '游客' | '体验卡' | '计时' | '月卡' | '年卡';
```

---

#### Task 1.2 — 统一状态源：消除 mockUser 直接 mutate

**目标：** 所有服务操作通过 AppContext dispatch 更新 React state，不再 mutate 模块变量。

**文件：** `src/store/app-context.tsx`

新增 Action：
```ts
type AppAction =
  | { type: 'TOGGLE_COACH_MODE' }
  | { type: 'UPDATE_USER'; user: Partial<UserProfile> }
  | { type: 'SET_BOOKINGS'; bookings: Booking[] }
  | { type: 'SET_CURRENT_STORE'; storeId: string }   // ← 新增
  | { type: 'CANCEL_BOOKING'; bookingId: string }    // ← 新增
```

新增 `currentStoreId` 到 AppState：
```ts
interface AppState {
  user: UserProfile;
  activeBookings: Booking[];
  isCoachMode: boolean;
  currentStoreId: string;   // ← 新增
}
```

**文件：** `src/services/wallet-service.ts`、`src/services/point-service.ts`

改为返回新值而不是 mutate，让调用方 dispatch 到 AppContext：
```ts
// 改前
mockUser.balance += amount + bonus;

// 改后：返回 delta，由调用方 dispatch UPDATE_USER
return { balanceDelta: amount + bonus };
```

**文件：** `src/main.tsx`

统一初始用户：演示时使用 `mockUser`（已有数据）而非空的 `mockGuestUser`，方便展示完整功能：
```ts
<AppProvider initialUser={mockUser} initialBookings={...}>
```

---

#### Task 1.3 — Booking / Coach 类型补充 storeId

**文件：** `src/types.ts`

```ts
export interface Booking {
  // ...existing fields...
  storeId: string;   // ← 新增，用于门店归属与核销校验
}

export interface Coach {
  // ...existing fields...
  storeId: string;   // ← 新增
}
```

同步更新 `src/data/mock-bookings.ts`、`src/data/mock-coaches.ts`，为所有 mock 数据添加 `storeId: 'store-001'`。

---

#### Task 1.4 — 添加 Store 类型与默认门店 mock

**文件：** `src/types.ts`（新增）

```ts
export type StoreStatus = 'active' | 'suspended' | 'closed';

export interface Store {
  id: string;
  brandId: string;
  name: string;
  address: string;
  status: StoreStatus;
  sports: SportType[];
}
```

**文件：** `src/data/mock-stores.ts`（新增）

```ts
export const mockStores: Store[] = [
  {
    id: 'store-001',
    brandId: 'brand-001',
    name: '章鱼波波·朝阳旗舰店',
    address: '北京市朝阳区XXX路1号',
    status: 'active',
    sports: ['网球', '羽毛球', '篮球', '乒乓球', '高尔夫', '匹克球', '台球'],
  },
];
```

---

### Phase 2：服务层正确性修复

#### Task 2.1 — 修正取消预约惩罚规则（对齐 PRD 6.3）

**文件：** `src/services/booking-service.ts`

```ts
export async function cancelBooking(bookingId: string) {
  // ...
  const hoursUntil = (bookingTime.getTime() - Date.now()) / (1000 * 60 * 60);

  // PRD 6.3 精确规则
  let refundRatio: number;
  let pointsDeducted: number;

  if (hoursUntil >= 24) {
    refundRatio = 1.0;    pointsDeducted = 5;
  } else if (hoursUntil >= 12) {
    refundRatio = 0.75;   pointsDeducted = 15;
  } else if (hoursUntil >= 2) {
    refundRatio = 0.5;    pointsDeducted = 30;
  } else {
    refundRatio = 0;      pointsDeducted = 50;
  }

  const refundAmount = Math.round(booking.venueFee * refundRatio);
  return { refundAmount, pointsDeducted };
}
```

---

#### Task 2.2 — 服务层函数改造：接受 AppContext dispatch 参数

对 `wallet-service.ts`、`point-service.ts` 改造，让写操作能触发 React 重渲染。

两种方案，推荐方案 B（最小改动）：

**方案 B（推荐）：** 服务返回新值，调用方在 UI 层 dispatch

```ts
// wallet-service.ts
export async function recharge(amount: number, bonus: number) {
  // 不再 mutate mockUser
  return { delta: amount + bonus };
}

// 调用方（RechargePage）
const { delta } = await recharge(amount, bonus);
dispatch({ type: 'UPDATE_USER', user: { balance: state.user.balance + delta } });
```

---

#### Task 2.3 — 路由层：用服务层替换内联 mock 引用

**文件：** `src/routes/member-routes.tsx`

1. `PartnerPage`：改为在 `PartnerRoute` 组件内用 `useEffect` 调 `partner-service.getPartners()`
2. `VenueMapRoute`：改为 `useEffect` 调 `venue-service` 或 `coach-service.getCoaches()`
3. `CoachProfileRoute`：改为 `useEffect` 调 `getCoachById(coachId)` + loading/error 状态

---

### Phase 3：核销页修复（Checkin 完善）

#### Task 3.1 — 添加 QR 码生成库

```bash
npm install qrcode.react
```

将教练端二维码区域改为真实 QR 码，内容包含演示用结构化字符串：
```json
{"storeId":"store-001","coachId":"coach-xxx","nonce":"xxxx","exp":1713100000}
```

---

#### Task 3.2 — 核销状态与服务联通

**文件：** `src/pages/Checkin.tsx`

按 PRD 5.9 + 架构文档 §8.2 完善流程：

1. 教练端：「生成签到码」→ QR 码展示（60s 倒计时刷新指示）→「结束课程」→ 二次确认
2. 会员端：扫码成功动画 →「课程进行中」计时展示 → 收到结束推送 → 确认弹窗 + 评价 → 战力飘金币动画
3. 调用 `point-service.addPoints()` 并 dispatch 到 AppContext，确保余额/段位实时更新

---

### Phase 4：补全缺失页面与路由

#### Task 4.1 — 新增 CourseHistory 页面

**文件：** `src/pages/CourseHistory.tsx`（新建）

展示课程记录列表：课程时长、教练、球种、战力获得、评价入口。从 `booking-service.ts` 数据过滤 `completed` 状态订单渲染。

**路由：** `member-routes.tsx` 新增 `<Route path="/course-history" element={<CourseHistoryRoute />} />`

---

#### Task 4.2 — 新增 MyReviews 页面

**文件：** `src/pages/MyReviews.tsx`（新建）

用户发出的教练评价列表，含星级、内容、图片、课程信息。

---

#### Task 4.3 — 新增 Settings 页面（最小版）

**文件：** `src/pages/Settings.tsx`（新建）

基础设置：通知偏好、切换演示用户（游客↔正式会员）。

---

### Phase 5：Admin 后台模块内容实现

#### Task 5.1 — 实现 Admin 各 Section 组件

**文件：** `src/pages/Admin.tsx`

为 8 个 section 各实现最小可演示内容：

| Section | 最小内容 |
|---------|---------|
| `dashboard` | 今日数据卡片（在馆人数/营收/新增会员/教练活跃） |
| `coaches` | 待审核列表 + 已入驻列表，可操作「通过/拒绝」 |
| `members` | 会员搜索 + 列表，支持查看详情 |
| `venue` | 场馆热力图（复用 VenueZone mock 数据渲染） |
| `orders` | 预约单列表（状态过滤、按时间排序） |
| `finance` | 收入概览卡片 + 模拟趋势图 |
| `content` | 待审核动态列表，通过/删除操作 |
| `settings` | 场租价格表、充值档位配置展示 |

---

### Phase 6：构建优化

#### Task 6.1 — Vite 代码分割配置

**文件：** `vite.config.ts`

```ts
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom', 'react-router-dom'],
        motion: ['motion/react'],
        lucide: ['lucide-react'],
        honor: ['./src/pages/HonorWall'],   // Three.js 重页面单独分包
      },
    },
  },
},
```

---

#### Task 6.2 — CoachSchedule mock 改为确定性数据

**文件：** `src/services/coach-service.ts`

移除 `Math.random()`，改为基于 `coachId` + 日期哈希的确定性状态，确保测试可重复、UI 演示稳定。

---

## 四、任务优先级汇总与建议执行顺序

```
Phase 1（必须先做，其他依赖它）
  └─ Task 1.1  MemberCardType 加 '游客'
  └─ Task 1.2  统一状态源（最重要）
  └─ Task 1.3  Booking/Coach 加 storeId
  └─ Task 1.4  Store 类型与 mock

Phase 2（Phase 1 完成后）
  └─ Task 2.1  cancelBooking 规则修正（独立，可先做）
  └─ Task 2.2  服务层 dispatch 联通
  └─ Task 2.3  路由层用服务层替换 mock

Phase 3（Phase 2 完成后）
  └─ Task 3.1  QR 码库
  └─ Task 3.2  核销流程联通

Phase 4（独立，任何时候可做）
  └─ Task 4.1  CourseHistory 页面
  └─ Task 4.2  MyReviews 页面
  └─ Task 4.3  Settings 页面

Phase 5（Phase 1–2 完成后）
  └─ Task 5.1  Admin 各模块内容

Phase 6（最后，不阻塞功能）
  └─ Task 6.1  Vite 代码分割
  └─ Task 6.2  排班 mock 确定性
```

---

## 五、不在本计划范围内（后续再议）

- 真实 API 对接（目前全量 mock）
- 微信小程序 `miniapp/` 目录与本 React 原型的代码复用策略
- Three.js 荣誉墙 3D 实现（当前为 CSS 动画占位）
- 订阅消息 / 微信支付真实接入
- 内容安全异步审核闭环

---

**文件路径：** `docs/plans/2026-04-14-code-review-plan.md`
