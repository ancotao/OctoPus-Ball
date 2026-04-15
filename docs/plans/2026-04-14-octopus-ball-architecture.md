# 章鱼波波 (OctoPus Ball) — 系统架构设计

> **版本：** V1.0  
> **日期：** 2026-04-14  
> **依据：** `docs/plans/2026-04-03-octopus-ball-prd-design.md`  
> **状态：** 基线草案（与 PRD 同步演进）

---

## 目录

1. [架构目标与原则](#1-架构目标与原则)
2. [系统上下文（C4 L1）](#2-系统上下文c4-l1)
3. [容器视图（C4 L2）](#3-容器视图c4-l2)
4. [终端架构设计](#4-终端架构设计)
5. [BFF 与接口架构](#5-bff-与接口架构)
6. [领域划分与核心服务](#6-领域划分与核心服务)
7. [核心数据模型](#7-核心数据模型)
8. [关键业务链路](#8-关键业务链路)
9. [状态机与事件](#9-状态机与事件)
10. [权限架构](#10-权限架构)
11. [非功能架构](#11-非功能架构)
12. [部署架构](#12-部署架构)
13. [版本与能力分期](#13-版本与能力分期)
14. [工程配套清单](#14-工程配套清单)

---

## 1. 架构目标与原则

### 1.1 核心设计目标

| 目标 | 说明 | PRD 来源 |
|------|------|----------|
| **门店上下文第一等公民** | 所有列表、写入、核销默认按 `storeId` 过滤或归属；跨店请求强校验 | PRD 1.4、9.5 |
| **品牌级会员、门店级经营** | 钱包与月/年卡权益全品牌通用；每笔扣费/退款/核销必写发生门店 `storeId` | PRD 7.6 |
| **单账号多角色动态切换** | 同一用户可同时持有会员、教练、后台管理身份，前端模式切换，后端权限分层 | PRD §2 |
| **状态机服务端权威** | 预约单、课程/核销会话的状态迁移仅在服务端校验，客户端只提交意图 | PRD 4.1.1–4.1.2 |
| **幂等 + 可审计** | 支付回调、核销确认、战力发放、退款等必须带幂等键 + 账务流水；后台敏感操作留痕 | PRD 8.3 |
| **V1 单体可起步、连锁可扩展** | 代码按领域拆模块，V1 物理单进程；数据模型从一开始含 `brandId/storeId/franchiseeId` 三层 | PRD §10 |

### 1.2 客户端形态说明

| 资产 | 正式定位 | 备注 |
|------|----------|------|
| `miniapp/` 微信小程序 | **生产目标**，会员端 + 教练端 + 轻管理 | uni-app / Taro 技术栈 |
| `src/` React + Vite 原型 | 高保真演示 / 管理后台 Web | 类型与领域名词向 OpenAPI 对齐后可减少迁移成本 |
| 管理后台 Web | **生产目标**，门店/总部/加盟商后台 | 复用 `src/` 设计令牌与组件体系 |

---

## 2. 系统上下文（C4 L1）

```mermaid
flowchart LR
  subgraph users["用户侧"]
    M["会员 / 教练 / 游客\n微信小程序"]
    A["后台运营账号\nWeb Browser"]
  end

  subgraph platform["章鱼波波平台"]
    GW["API 网关"]
    APP["应用服务集群"]
  end

  subgraph wx["微信生态"]
    WXMP["微信平台\n登录 / 手机号 / 订阅消息 / 小程序码"]
    WXPay["微信支付\n统一下单 / 退款 / 回调"]
    WXSec["内容安全 API\nmsgSecCheck / imgSecCheck"]
  end

  subgraph infra["基础设施"]
    OSS["对象存储\n图片 / 视频 / 证书 / 海报"]
    SMS["短信（可选）"]
    MAP["地图定位（可选）"]
  end

  subgraph access["门禁硬件层"]
    GATE["门禁设备\n刷脸 / 扫码终端"]
  end

  M -->|HTTPS| GW
  A -->|HTTPS| GW
  GW --> APP
  APP -->|code2Session / getPhoneNumber| WXMP
  APP -->|统一下单 / 退款| WXPay
  WXPay -->|支付回调| APP
  APP -->|内容检测| WXSec
  APP -->|上传 / 读取| OSS
  APP -.->|短信验证码| SMS
  APP -.->|定位推荐门店| MAP
  GATE -->|进/离场事件回调 HTTPS| GW
  APP -->|开门指令| GATE
```

**关键边界原则：**
- 所有业务流量经自建 API，微信能力通过服务端 SDK 调用，不在客户端直接持有敏感密钥。
- 短视频 / 图片落 OSS，数据库仅存元数据与审核状态。
- 微信支付回调必须服务端验签 + 幂等处理（`paymentId` 为幂等键）。

---

## 3. 容器视图（C4 L2）

```mermaid
flowchart TB
  subgraph clients["客户端"]
    MP["微信小程序\n会员端 / 教练端 / 轻管理"]
    WEB["管理后台 Web\n门店 / 总部 / 加盟商"]
  end

  subgraph edge["接入层"]
    GW["API 网关\nTLS / 限流 / 鉴权预检"]
  end

  subgraph bff["BFF 层"]
    BFF_C["MiniApp BFF\n首页聚合 / 门店上下文 / 预约编排"]
    BFF_B["Admin Web BFF\n报表 / 导出 / 权限过滤"]
    BFF_HQ["HQ/Franchise BFF\n多店汇总 / 合同预警 / 策略下发"]
  end

  subgraph domain["领域服务层（模块化单体）"]
    direction LR
    US["用户与身份"]
    SS["门店与品牌"]
    MS["会员卡钱包"]
    CS["教练"]
    BS["预约订单"]
    LS["核销上课"]
    PS["搭子社交"]
    MoS["动态内容"]
    HS["荣誉战力"]
    FS["财务结算"]
    NS["通知消息"]
    FRS["加盟商"]
    AUS["审计"]
  end

  subgraph data["数据层"]
    PG[("PostgreSQL\n主库")]
    RD[("Redis\n缓存 / 分布式锁 / Nonce")]
    MQ["消息队列\n通知 / 异步战力 / 埋点"]
    ES["Elasticsearch\n可选，搜索"]
  end

  MP --> GW --> BFF_C --> domain
  WEB --> GW --> BFF_B --> domain
  WEB --> GW --> BFF_HQ --> domain
  domain --> PG
  domain --> RD
  domain -.异步.-> MQ
  MQ -.-> NS
  MQ -.-> HS
```

### BFF 划分理由

| BFF | 服务端 | 核心职责 |
|-----|--------|----------|
| **MiniApp BFF** | 会员/教练/轻管理小程序 | 首页热力 + 预约悬浮窗聚合；门店上下文透传；核销码校验编排；字段裁剪适配小程序包体积 |
| **Admin Web BFF** | 单店后台（管理员/前台/财务） | 复杂表格筛选；导出任务调度；详情页聚合；角色数据范围过滤 |
| **HQ/Franchise BFF** | 总部/加盟商后台 | 多店汇总；合同到期预警；跨店报表；策略模板下发；审计查询 |

> **V1 实施策略：** 三个 BFF 可物理合并为一个 API 进程，按包名分 `bff.member` / `bff.admin` / `bff.hq` 隔离，发布节奏解耦后再拆进程。

---

## 4. 终端架构设计

### 4.1 小程序应用结构（分包方案）

```
章鱼波波小程序
├── 主包（≤2MB）—— 5个一级 Tab + 启动骨架
│   ├── 首页（Home）
│   ├── 教练（Coach）
│   ├── 搭子（Partner）
│   ├── 动态（Moments）
│   └── 我的（Profile）
│
├── 分包1：教练相关
│   ├── 场馆地图（VenueMap）
│   ├── 教练主页 + 预约日历（CoachProfile）
│   └── 教练申请（CoachApply）
│
├── 分包2：社交 / 动态
│   ├── 搭子详情
│   └── 动态发布 / 详情
│
├── 分包3：荣誉 / 海报
│   ├── 3D荣誉墙（HonorWall，Three.js WebGL）
│   └── 运动海报生成（Poster）
│
├── 分包4：会员事务
│   ├── 充值（Recharge）
│   ├── 预约/课程记录（BookingHistory）
│   └── 副卡管理（SubCard）
│
├── 分包5：核销
│   └── 扫码核销打卡（Checkin）
│
└── 分包6：轻管理（后台账号可见）
    ├── 今日经营概览
    ├── 会员快查 / 代客充值 / 副卡激活
    ├── 今日订单
    └── 巡店简报（加盟商/总部）
```

### 4.2 小程序角色切换策略

- 所有身份共用同一 `openid` / `unionid` 账号体系
- **默认进入会员模式**，"我的"页根据服务端返回的 `identities` 字段动态显示入口：
  - 有教练身份（审核通过）→ 显示「切换到教练工作台」
  - 有后台管理权限 → 显示「管理入口」
- 模式切换仅影响菜单与接口调用，鉴权 token 不变，后端按 `role` + 数据域二次过滤

### 4.3 Web 管理后台

| 模块 | 适用角色 | 主要能力 |
|------|----------|----------|
| **门店后台** | 超级管理员 / 门店管理员 / 前台 / 财务 | 数据看板、教练审核、会员管理、订单、热力、内容审核、财务报表、本店配置 |
| **总部/加盟商后台** | 品牌总部运营 / 加盟商负责人 / 区域督导 | 多店经营看板、加盟商档案、门店主数据、合同管理、策略下发、多店对账、审计导出 |

---

## 5. BFF 与接口架构

### 5.1 通用请求约定

所有请求头必须携带：

| Header | 含义 | 必填 |
|--------|------|------|
| `Authorization` | JWT / Session Token | 是 |
| `X-Store-Id` | 当前门店上下文 | C 端必填；后台按角色默认 |
| `X-Client-Type` | `miniapp` / `web` | 是 |
| `X-Idempotency-Key` | 幂等键（支付/写操作） | 涉及资金/核销必填 |

### 5.2 错误码约定（关键业务）

| 错误码 | 含义 | 场景 |
|--------|------|------|
| `STORE_MISMATCH` | 请求 storeId 与业务对象 storeId 不一致 | 跨店核销、跨店扫码 |
| `QR_EXPIRED` | 核销码已过期 | 扫码超过 TTL |
| `QR_CONSUMED` | 核销码已使用（防截图复用） | nonce 已消费 |
| `BOOKING_NOT_CANCELABLE` | 当前状态不允许取消 | 上课中取消 |
| `QUOTA_EXCEEDED` | 副卡月度额度已用完 | 副卡消费 |
| `WALLET_INSUFFICIENT` | 余额不足 | 进场/充值扣费 |
| `ACCESS_DENIED_FROZEN` | 会员卡已冻结 | 门禁进场拒绝 |
| `ACCESS_DENIED_CROSS_STORE` | 跨店门禁扫码 | 门禁进场拒绝 |
| `ACCESS_TIMEOUT` | 开门指令超时（>1.5s）| 门禁响应超时 |
| `GATE_DEVICE_OFFLINE` | 门禁设备离线 | 门禁回调不可达 |

---

## 6. 领域划分与核心服务

### 6.1 限界上下文一览

| 限界上下文 | 聚合根（代表） | PRD 对应 |
|------------|----------------|----------|
| **门店与加盟** | `Brand` / `Franchisee` / `Store` | PRD 1.4、主线 7、§8.3 |
| **身份与账号** | `User` / `GuestSession` / `UserRole` | 主线 1、§2 权限 |
| **教练与资质** | `Coach` / `CoachSchedule` | 教练 Tab、入驻审核、排班 |
| **预约与履约** | `Booking` / `CancelRecord` | 主线 2、4.1.1、6.3 |
| **进场与核销** | `VenueSession` / `LessonSession` / `QrNonce` | 主线 3、4.1.2、5.9、5.11 |
| **门禁适配器** | `AccessEvent` / `GateDevice` | §5.11、9.6 |
| **计费与钱包** | `WalletAccount` / `LedgerEntry` / `MembershipCard` | §7、副卡 7.5 |
| **副卡** | `SubCard` / `SubCardQuota` | 主线 6 |
| **搭子社交** | `PartnerDemand` / `PartnerMatch` | §5.3 |
| **动态内容** | `MomentPost` / `ModerationTask` | §5.4、9.2 |
| **游戏化** | `CombatLedger` / `RankTier` / `Achievement` | §6 |
| **通知** | `NotifyTask` / `SubscribeTemplate` | §4.2 |
| **后台治理** | `AuditLog` / `ExportJob` / `PolicyPack` | §8.2–8.3 |

### 6.2 跨域协作规则

- `Booking` 确认 → 领域事件 `BookingConfirmed` → `Notification` 触发订阅消息（失败写补偿表，异步重试）
- `LessonSession` 完成 → 事件 `LessonCompleted` → `CombatLedger` 入账（幂等键：`lessonId`）
- 所有扣费 → `LedgerEntry` 必须写 `{ storeId, userId, bizType, refId, amount }`，只追加不修改

### 6.3 游客会话与转化策略

```
首次进入小程序
    └─→ 服务端创建 GuestSession（deviceId / anonymousId）
        └─→ 用户点击「注册/开卡/预约/充值」等高意图节点
            └─→ 微信授权 code → code2Session → 获得 openid/unionid
                └─→ 若 unionid 已有 User 记录 → 直接合并会话
                    否则 → 新建 User → 体验卡赠送 → 清除游客会话
```

**合并键优先级：** `unionid` > `手机号` > `openid`（同品牌小程序）

---

## 7. 核心数据模型

### 7.1 多组织三层模型

```
Brand（品牌）
  └── Franchisee（加盟商）        ← 合同主体 / 对账维度
        └── Store（门店）         ← 数据归属 / 权限隔离
              ├── Coach
              ├── BookingOrder
              ├── LessonSession
              └── LedgerEntry     ← 每笔流水写 storeId
```

**所有核心交易表必备字段：**

```
id, brand_id, store_id, franchisee_id,
created_by, created_at, updated_by, updated_at, is_deleted
```

### 7.2 关键实体关系

```
User ──1:N──→ UserRole
User ──1:1──→ MemberAccount
User ──1:0..1──→ CoachProfile
User ──1:N──→ SubCard（主卡拥有方）
SubCard ──N:1──→ User（持卡人）

Brand ──1:N──→ Franchisee ──1:N──→ Store
Store ──1:N──→ CoachSchedule
Store ──1:N──→ BookingOrder
Store ──1:N──→ LedgerEntry

BookingOrder ──1:0..1──→ LessonSession
LessonSession ──1:0..1──→ LessonReview
LessonSession ──N:1──→ CombatLedger（战力入账）
```

### 7.3 VenueSession（进场会话）与计费时间模型

`VenueSession` 是本次进场的完整生命周期记录，是计费时间决策的**数据权威来源**。

```
VenueSession {
  id                  // 唯一 ID
  userId              // 进场用户
  storeId             // 归属门店（进场时校验，不可修改）
  bookingId?          // 关联预约单（散客进场为空）
  lessonSessionId?    // 关联课程核销（有上课才有）

  // ── 门禁时间（由门禁适配器写入，可为空） ──
  accessAt?           // 门禁进场时间（刷脸/扫码通过门禁时）
  exitAt?             // 门禁离场时间

  // ── 预约计划时间（预约进场时从 Booking 拷贝） ──
  scheduledStartAt?   // 预约开始时间
  scheduledEndAt?     // 预约结束时间

  // ── 课程时间（有上课时从 LessonSession 同步） ──
  lessonStartedAt?    // 教练点击「开始上课」时间

  // ── 计费决策字段（由结算服务计算并写入） ──
  billingStartAt      // = MIN(accessAt, lessonStartedAt, scheduledStartAt)
  billingEndAt        // = MAX(scheduledEndAt, exitAt) 或超时强制结算时间
  billingMinutes      // 实际计费分钟数（向上取整）
  billingAmount       // 应扣金额（月/年卡为0）
  status              // active | settled | force_settled | void
}
```

**计费时间决策算法：**

```
// 计费开始：取三者最早（NULL 视为 +∞ 不参与 MIN）
billingStartAt = MIN(
  accessAt        ?? +∞,
  lessonStartedAt ?? +∞,
  scheduledStartAt   // 必有（无预约散客以 accessAt 为唯一起点）
)

// 计费结束：取两者最晚（NULL 视为 -∞ 不参与 MAX）
billingEndAt = MAX(
  scheduledEndAt     ?? -∞,
  exitAt             ?? -∞
)
// 若两者均为空（无预约且无门禁）→ 以教练「结束课程」时间为 billingEndAt
// 若超时 60min 仍未结算 → 系统强制以当时服务器时间作为 billingEndAt（force_settled）
```

**门禁适配器（AccessEvent）：**

```
AccessEvent {
  id
  deviceId      // 门禁设备标识
  storeId       // 归属门店
  userId        // 识别到的用户（刷脸匹配或扫码解析）
  direction     // IN | OUT
  method        // FACE | QR_CODE | CARD
  eventAt       // 设备本地时间（参考）
  receivedAt    // 服务端收到回调时的服务器时间（计费权威时间）
  rawPayload    // 原始设备回调 JSON（审计用）
  idempotencyKey // (deviceId, direction, eventAt) 去重键
}
```



令牌为短期签名 JWT 或 HMAC 令牌，载荷：

```json
{
  "storeId": "store_001",
  "coachId": "coach_007",
  "lessonSessionId": "ls_xyz",
  "nonce": "随机一次性串",
  "exp": 1713100000,
  "sig": "HMAC-SHA256签名"
}
```

**安全机制：**
- TTL = 60 秒，客户端轮询刷新
- `nonce` 写入 Redis，消费后删除（防截图复用）
- 服务端校验 `storeId` 与请求头 `X-Store-Id` 一致性，不一致 → `STORE_MISMATCH`

### 7.4 账务分录类型枚举

| `biz_type` | 说明 |
|------------|------|
| `RECHARGE` | 用户充值 |
| `RECHARGE_BONUS` | 充值赠送金额 |
| `VENUE_FEE` | 场租扣费 |
| `VENUE_FEE_REFUND` | 场租退款 |
| `MEMBERSHIP_BUY` | 购买月/年卡 |
| `MEMBERSHIP_REFUND` | 月/年卡退款 |
| `SUB_CARD_CONSUME` | 副卡消费（主卡扣款） |
| `ADMIN_ADJUST` | 后台手动调账（需审计） |

---

## 8. 关键业务链路

### 8.1 预约创建

```mermaid
sequenceDiagram
  participant C as 会员小程序
  participant BFF as MiniApp BFF
  participant BS as 预约订单服务
  participant MS as 会员卡钱包服务
  participant NS as 通知服务
  participant WX as 微信支付

  C->>BFF: POST /bookings {storeId, coachId, slotId}
  BFF->>BS: 校验门店上下文 + 锁排班库存（Redis SETNX）
  BS->>MS: 试算场租（月/年卡免场租？）
  alt 需预付
    MS-->>BFF: 返回待支付金额
    BFF->>C: 返回支付参数
    C->>WX: 调起微信支付
    WX->>BS: 支付回调（幂等键 paymentId）
    BS->>MS: 写 LedgerEntry {storeId, VENUE_FEE}
  end
  BS-->>BFF: Booking 创建成功
  BFF->>NS: 发事件 BookingConfirmed
  NS->>WX: 发送订阅消息（预约成功）
  BFF-->>C: 返回预约单
```

### 8.2 扫码上课 → 下课确认

```mermaid
sequenceDiagram
  participant T as 教练端
  participant M as 会员端
  participant LS as 核销上课服务
  participant HS as 荣誉战力服务
  participant NS as 通知服务

  T->>LS: 请求生成核销码
  LS->>LS: 签发令牌（storeId + nonce, TTL=60s）写 Redis
  LS-->>T: 返回动态二维码

  M->>LS: 扫码 {token}
  LS->>LS: 校验签名 + storeId 一致 + nonce 未消费
  LS->>LS: 消费 nonce（Redis DEL）
  LS->>LS: 创建 LessonSession → 状态：上课中
  LS-->>M: 返回「课程开始！」+ 计时器

  T->>LS: 点击「结束课程」
  LS->>LS: LessonSession → 待确认结束
  LS->>NS: 推送课程结束通知给学员
  M->>LS: 确认结束 + 提交/跳过评价
  LS->>LS: LessonSession → 已完成，归档
  LS->>HS: 事件 LessonCompleted（幂等键 lessonId）
  HS->>HS: 写 CombatLedger +20 战力
```

### 8.3 副卡消费

```
副卡发起进场/消费
  → 核验副卡状态（未冻结）
  → 核验本月已用额度 < 月度上限（Redis 计数，月初重置）
  → 核验主卡钱包余额 ≥ 消费金额
  → 原子扣减主卡余额（乐观锁 / Redis Lua）
  → 写 LedgerEntry {storeId, bizType=SUB_CARD_CONSUME, actorId=副卡userId, ownerId=主卡userId}
  → 累加副卡本月已消费额度
  → 发通知事件 → 主卡收到消费提醒
```

### 8.5 门禁进场与离场结算

```mermaid
sequenceDiagram
  participant G as 门禁设备
  participant GA as 门禁适配器
  participant VS as 进场服务
  participant MS as 会员卡钱包服务
  participant BS as 结算服务
  participant NS as 通知服务

  G->>GA: 进场事件回调 {deviceId, userId, direction=IN, eventAt}
  GA->>GA: 幂等检查 (deviceId, IN, eventAt)
  GA->>GA: 写 AccessEvent {receivedAt=now()}
  GA->>VS: 触发进场流程 {userId, storeId, accessAt=receivedAt}

  VS->>MS: 权益校验（卡状态/余额/跨店）
  alt 权益通过
    MS-->>VS: 通过，计时卡冻结余额
    VS->>VS: 创建/更新 VenueSession {accessAt}
    VS->>VS: 重算 billingStartAt = MIN(accessAt, lessonStartedAt, scheduledStartAt)
    VS->>G: 开门指令
    VS->>NS: 推送「已进场」通知
  else 权益不足
    VS->>G: 拒绝开门
    VS->>NS: 推送拒绝原因
  end

  Note over G,NS: --- 用户运动中 ---

  G->>GA: 离场事件回调 {deviceId, userId, direction=OUT, eventAt}
  GA->>GA: 幂等检查 + 写 AccessEvent {receivedAt=now()}
  GA->>VS: 触发离场流程 {userId, storeId, exitAt=receivedAt}
  VS->>VS: 更新 VenueSession {exitAt}
  VS->>VS: 计算 billingEndAt = MAX(scheduledEndAt, exitAt)
  VS->>BS: 触发结算 {billingStartAt, billingEndAt}
  BS->>BS: billingMinutes = CEIL((billingEndAt - billingStartAt) / 60)
  BS->>MS: 扣费（月/年卡跳过）写 LedgerEntry
  BS->>NS: 推送消费通知（含时长与金额）
```

**超时强制结算（无门禁离场信号）：**

```
定时任务每 5 分钟扫描：
  VenueSession WHERE status=active AND scheduledEndAt < now() - 15min
  → 发推送「您似乎还在场馆，请及时离场」

  VenueSession WHERE status=active AND scheduledEndAt < now() - 60min
  → billingEndAt = now()，status = force_settled
  → 扣费 + 推送「已超时自动结算」
```

### 8.4 跨店使用与拦截

```
用户切换门店
  → 持久化 UserStorePreference {userId, storeId}
  → 服务端校验目标门店状态（暂停/解约不可选）
  → 教练列表 / 热力 / 搭子 / 动态 / 预约列表按新 storeId 刷新

用户在新门店发起核销
  → 后端强校验：request.storeId == lessonSession.storeId
  → 不一致 → 返回 STORE_MISMATCH + 一键切店入口
```

---

## 9. 状态机与事件

### 9.1 预约单状态机（对应 PRD 4.1.1）

```mermaid
stateDiagram-v2
  [*] --> 待履约 : 预约创建成功
  待履约 --> 进行中 : 扫码进场 / 上课开始
  待履约 --> 已取消 : 用户主动取消 / 门店停业取消
  进行中 --> 已完成 : 课程归档完成
  进行中 --> 已完成 : 门店强制结束（后台）
  待履约 --> 爽约 : 到点未到 / 未核销（定时任务）
  已完成 --> [*]
  已取消 --> [*]
  爽约 --> [*]
```

**取消战力惩罚规则（PRD 6.3）：**

| 取消时机 | 场租退费 | 战力惩罚 |
|----------|----------|----------|
| 开课前 24h 以上 | 全额退还 | -5 |
| 开课前 12–24h | 退 75% | -15 |
| 开课前 2–12h | 退 50% | -30 |
| 开课前 2h 内 | 不退 | -50 |
| 爽约（未到场） | 不退 | -100 + 标记 1 次爽约记录 |

> 架构要点：取消操作通过 Saga / 补偿事务完成「退款 + 战力扣减 + 排班释放」，任意步骤失败可重试；战力最低不扣至负数（`MAX(0, current - penalty)`）。

### 9.2 课程/核销状态机（对应 PRD 4.1.2）

```mermaid
stateDiagram-v2
  [*] --> 待核销 : 教练生成核销码
  待核销 --> 上课中 : 会员扫码成功
  上课中 --> 待确认结束 : 教练点击结束课程
  待确认结束 --> 已完成 : 会员确认 / 跳过评价
  待核销 --> [*] : 码过期（TTL）
  已完成 --> [*]
```

### 9.3 门店状态对小程序影响（对应 PRD 4.1.3）

| 门店状态 | 小程序表现 | 新预约 / 核销 |
|----------|------------|--------------|
| **在营** | 正常展示 | 允许 |
| **暂停营业** | 显示「暂停营业」横幅 | 禁止（仅查看历史） |
| **解约/下线** | 不在列表（历史订单只读） | 全部禁止 |

### 9.4 订阅消息触发清单（对应 PRD 4.2）

| 事件 | 触发时机 | 目标用户 | 兜底入口 |
|------|----------|----------|----------|
| 预约成功 | 预约单创建后 | 预约人 | 我的预约列表 |
| 开课提醒 | 开课前 2h / 1h | 预约人 | 预约详情 |
| 取消/退款结果 | 取消 + 退款完成 | 预约人 | 订单记录 |
| 消费通知 | 扣费成功 | 消费人 + 副卡→主卡 | 钱包记录 |
| 课程结束待确认 | 教练点击结束 | 学员 | 核销页 |

---

## 10. 权限架构

### 10.1 两层权限模型（RBAC + 数据域）

**第一层：角色（功能权限）**

| 角色标识 | 说明 |
|----------|------|
| `member` | 普通会员 |
| `sub_member` | 副卡用户（部分能力受限） |
| `coach` | 已审核教练 |
| `front_desk` | 前台工作人员 |
| `store_finance` | 门店财务 |
| `store_admin` | 门店管理员 |
| `franchise_manager` | 加盟商负责人 |
| `hq_operator` | 品牌总部运营 |
| `super_admin` | 超级管理员 |

**第二层：数据域（可见范围）**

| 域标识 | 可见范围 |
|--------|----------|
| `SELF` | 本人 |
| `STORE` | 本店 |
| `MULTI_STORE` | 授权多店列表 |
| `FRANCHISEE` | 加盟商名下全部门店 |
| `BRAND` | 全品牌 |

**组合示例：**

| 角色 | 数据域 | 典型操作范围 |
|------|--------|-------------|
| `store_admin` | `STORE` | 本店会员、订单、教练、财务 |
| `franchise_manager` | `FRANCHISEE` | 名下所有门店汇总查看 |
| `hq_operator` | `BRAND` | 全品牌数据 + 策略下发 |
| `super_admin` | `BRAND` | 全部操作 + 角色管理 |

---

## 11. 非功能架构

### 11.1 性能目标与对应策略（对应 PRD 9.1）

| PRD 指标 | 具体要求 | 架构对策 |
|----------|----------|----------|
| 小程序冷启动 | ≤ 2s | 主包 ≤ 2MB 强制分包；首屏接口聚合为 1 个请求；图片 CDN |
| 页面切换响应 | ≤ 300ms | BFF 读模型缓存（Redis）；静态资源预加载 |
| 场馆热力刷新 | ≤ 30s | 进场/离场事件 → Redis 计数；定时刷新（30s）or 轻量推送；按 `storeId` 分区 |
| 并发支持 | 单店 ≥ 500 在线 | 无状态 API 水平扩展；Redis 锁保护库存与核销；连接池与慢查治理 |

### 11.2 安全设计

- **接口鉴权：** 小程序 `code2Session` → JWT；管理端账号密码 / 企业 SSO（可选）
- **数据范围强制：** 服务端所有列表查询注入 `storeId` / `brandId` 过滤条件，前端传值仅作提示，权威来自 token 中的 `scope`
- **传输与存储：** 全链路 HTTPS；手机号等敏感字段加密存储；日志脱敏
- **内容安全：** 图文/视频提交后异步调微信内容安全 API → 待审状态 → 结果回调更新 `ModerationTask`；违规内容自动隐藏 + 后台人工复核队列
- **支付安全：** 服务端签名；回调验签；`paymentId` 幂等表防重复入账
- **未成年保护：** 副卡用户（标记未成年）发动态需主卡确认（PRD 9.2）

### 11.3 审计设计（对应 PRD 8.3）

以下操作必须写入 `AuditLog {operator, action, targetType, targetId, before, after, ip, ts}`：

- 会员充值 / 手动调账 / 冻结封禁
- 副卡绑定 / 解绑 / 额度修改
- 教练审核通过 / 拒绝 / 强制下线
- 门店状态变更 / 加盟商合同状态变更
- 退款 / 作废 / 纠错（课程误结束）
- 跨店数据导出
- 总部策略下发 / 配置覆盖

### 11.4 数据埋点（对应 PRD 9.4）

| 事件 | 用途 |
|------|------|
| 页面 PV / UV | 各页面访问热度 |
| 教练卡片曝光 → 点击 → 预约转化漏斗 | 教练排序优化 |
| 搭子发布 → 结对成功率 | 社交健康度 |
| 充值触发路径（哪个入口） | 转化率优化 |
| 海报生成 → 分享率 | 裂变传播效果 |

---

## 12. 部署架构

### 12.1 V1 推荐形态（模块化单体）

```
[微信小程序]       [Web管理后台]
      │                  │
      └──────→ [Nginx / API Gateway（限流/SSL）]
                         │
               ┌─────────┴──────────┐
               │  应用服务集群（×2+） │
               │   模块化单体进程    │
               └─────────┬──────────┘
                          │
       ┌──────────────────┼──────────────────┐
       │                  │                  │
   [PostgreSQL]        [Redis]          [对象存储 OSS]
   主 + 只读副本      缓存/锁/Nonce      图片/视频/证书
       │
   [消息队列 MQ]
   通知/战力/埋点异步任务
```

### 12.2 模块拆包建议（即使单体也按领域分包）

```
bff/
  member-bff/
  admin-bff/
  hq-bff/
domain/
  user-domain/
  store-domain/
  member-domain/
  coach-domain/
  booking-domain/
  lesson-domain/
  social-domain/
  content-domain/
  honor-domain/
  franchise-domain/
  finance-domain/
  notify-domain/
  audit-domain/
infra/
  wx-client/        ← 微信 SDK 封装
  payment-client/   ← 微信支付封装
  oss-client/
  mq-client/
```

### 12.3 商户号扩展点

预留 `store.mch_id` 字段；V1 可用品牌主商户统一收款，未来支持「一店一商户」分账模式时无需改核心表结构。

### 12.4 推荐技术选型

| 层 | 推荐选型 | 备注 |
|----|----------|------|
| 小程序 | uni-app / Taro + TypeScript + Pinia | 现有 `miniapp/` 可切 Taro |
| 管理后台 Web | React + Ant Design Pro（或 Vue3 + Element Plus） | 现有 `src/` React 原型可复用 |
| 后端 | Java Spring Boot（企业级首选）或 Node.js NestJS | 后台复杂报表多推荐 Java |
| 数据库 | PostgreSQL 16 | 支持 JSONB、行级安全等 |
| 缓存 | Redis 7 | 分布式锁、Nonce、热力计数 |
| 消息队列 | RocketMQ / RabbitMQ | 通知补偿、战力异步入账 |
| 对象存储 | 腾讯云 COS / 阿里云 OSS | 配合 CDN |
| 荣誉墙 3D | Three.js + WebGL（低端机降级 2D） | 分包3 懒加载 |

---

## 13. 版本与能力分期

与 PRD §10 对齐，按「**数据模型何时建**」与「**前端能力何时开放**」两个维度拆分：

| 版本 | 数据模型 / API | 前端能力 | 预估周期 |
|------|---------------|----------|----------|
| **V1.0** | `brandId / storeId / franchiseeId` 三层模型；`VenueSession` 完整字段（含门禁预留字段）；`billingStartAt/billingEndAt` 决策逻辑（无门禁路径） | 扫码进场（无门禁）完整闭环；会员端 + 教练端；门店单店后台 | 14–16 周 |
| **V1.1** | 分时定价；教练排行榜读模型 | 分时定价 UI；推送策略优化；数据分析增强 | +4 周 |
| **V2.0** | **门禁适配器层**（`AccessEvent` + `GateDevice`）；计费时间决策切换为有门禁路径；人脸数据合规流程 | 刷脸/扫码门禁进场；超时自动结算；门禁设备管理后台；智能搭子匹配；AI 运动建议 | +8 周 |
| **V2.5** | 加盟商全生命周期；多店对账分账；策略下发完整模型 | 总部后台完整能力（合同/策略/督导）；加盟商全流程；品牌汇总看板 | +6 周 |
| **V3.0** | 赛事、直播、商城扩展 | 馆内联赛；直播；运动装备电商 | 待定 |

> **关键说明：** V1.0 的数据模型必须包含多店/加盟字段（`storeId / franchiseeId / brandId`），否则 V2.5 升级需大规模数据迁移；V2.5 的**总部后台能力**是前端功能上线，不需要数据库结构调整。

---

## 14. 工程配套清单

| 交付物 | 要点 |
|--------|------|
| **OpenAPI 3.1** | C 端 / 管理端 / HQ 端分 tag；错误码枚举含 `STORE_MISMATCH`、`QR_EXPIRED`、`QUOTA_EXCEEDED` 等 |
| **领域事件字典** | 事件名、版本、载荷结构、生产者、消费者列表 |
| **数据字典** | 账务分录类型、预约状态枚举、门店状态与小程序表现映射 |
| **幂等键规范** | 支付 → `paymentId`；核销 → `nonce`；战力 → `lessonId`；退款 → `refundId` |
| **威胁建模简报** | 核销截图复用、支付回调重放、跨店越权、后台导出越权 4 类必查 |
| **SLA 与监控大盘** | P99 接口延迟、核销成功率、支付回调成功率、消息发送成功率 |

---

**修订记录**

| 日期 | 版本 | 变更摘要 |
|------|------|----------|
| 2026-04-14 | V1.0 | 初稿 |
| 2026-04-14 | V1.1 | 全面重写：补充 Mermaid 图、状态机、订阅消息清单、幂等策略、游客转化、取消补偿、审计、埋点、版本分期对齐 PRD §10 |
