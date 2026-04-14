import { useState } from 'react';
import {
  LayoutDashboard, Users, UserCircle, Map,
  ClipboardList, BarChart3, ShieldCheck, Settings, LogOut,
  TrendingUp, CheckCircle2, XCircle, Clock, AlertTriangle,
} from 'lucide-react';
import { mockCoaches } from '../data/mock-coaches';
import { mockBookings } from '../data/mock-bookings';
import { mockUser } from '../data/mock-user';
import { mockVenueZones } from '../data/mock-venue';

type AdminSection =
  | 'dashboard' | 'coaches' | 'members' | 'venue'
  | 'orders' | 'finance' | 'content' | 'settings';

const NAV: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: '数据看板', icon: LayoutDashboard },
  { id: 'coaches', label: '教练管理', icon: Users },
  { id: 'members', label: '会员管理', icon: UserCircle },
  { id: 'venue', label: '场馆热力', icon: Map },
  { id: 'orders', label: '订单', icon: ClipboardList },
  { id: 'finance', label: '财务报表', icon: BarChart3 },
  { id: 'content', label: '内容审核', icon: ShieldCheck },
  { id: 'settings', label: '系统设置', icon: Settings },
];

const BADGE_LABEL: Record<string, string> = {
  rookie: '新晋助教', senior: '资深教头', ace: '王牌导师',
  master: '殿堂宗师', king: '荣耀章鱼王',
};
const BADGE_COLOR: Record<string, string> = {
  rookie: 'bg-gray-100 text-gray-600',
  senior: 'bg-amber-50 text-amber-600',
  ace: 'bg-blue-50 text-blue-600',
  master: 'bg-purple-50 text-purple-600',
  king: 'bg-rose-50 text-rose-600',
};
const STATUS_COLOR: Record<string, string> = {
  confirmed: 'bg-blue-50 text-blue-600',
  completed: 'bg-primary/10 text-primary',
  cancelled: 'bg-error/10 text-error',
  pending: 'bg-gray-100 text-gray-500',
  no_show: 'bg-orange-50 text-orange-600',
  in_progress: 'bg-amber-50 text-amber-600',
};
const STATUS_LABEL: Record<string, string> = {
  confirmed: '待履约', completed: '已完成', cancelled: '已取消',
  pending: '待确认', no_show: '爽约', in_progress: '进行中',
};

function SectionCard({ children }: { children: React.ReactNode }) {
  return <div className="bg-white rounded-2xl border border-outline/5 shadow-sm overflow-hidden">{children}</div>;
}
function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="px-4 py-3 border-b border-outline/5">
      <p className="font-black text-sm">{title}</p>
      {subtitle && <p className="text-xs text-on-surface-variant mt-0.5">{subtitle}</p>}
    </div>
  );
}

interface AdminPageProps { onExit: () => void; }

export function AdminPage({ onExit }: AdminPageProps) {
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [memberSearch, setMemberSearch] = useState('');

  return (
    <div className="flex flex-col h-full min-h-0 -mx-6 -mt-28 pt-24 pb-8 bg-surface-container-low">
      <header className="px-6 pb-4 flex items-center justify-between border-b border-outline/10">
        <h1 className="text-xl font-black font-headline">章鱼波波 · 管理后台</h1>
        <button type="button" onClick={onExit} className="flex items-center gap-2 text-sm font-black text-primary">
          <LogOut size={18} /> 退出
        </button>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* 侧边导航 */}
        <nav className="w-36 shrink-0 border-r border-outline/10 py-4 space-y-1 overflow-y-auto no-scrollbar">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-2 px-3 py-3 text-left text-xs font-black transition-colors ${
                  active ? 'bg-primary/10 text-primary border-l-4 border-primary' : 'text-on-surface-variant'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* 主内容区 */}
        <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">

          {/* ── 数据看板 ── */}
          {section === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { k: '在馆人数', v: '128', icon: Users, color: 'text-primary' },
                  { k: '今日营收', v: '¥42,800', icon: TrendingUp, color: 'text-emerald-500' },
                  { k: '新增会员', v: '12', icon: UserCircle, color: 'text-blue-500' },
                  { k: '教练在岗', v: `${mockCoaches.filter(c => c.isOnSite).length}`, icon: CheckCircle2, color: 'text-amber-500' },
                ].map((x) => {
                  const Icon = x.icon;
                  return (
                    <div key={x.k} className="bg-white rounded-2xl p-4 border border-outline/5 shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon size={14} className={x.color} />
                        <p className="text-[10px] font-bold text-on-surface-variant">{x.k}</p>
                      </div>
                      <p className="text-2xl font-black">{x.v}</p>
                    </div>
                  );
                })}
              </div>
              <SectionCard>
                <SectionTitle title="预警提示" />
                <div className="p-4 space-y-2">
                  {[
                    { icon: AlertTriangle, color: 'text-amber-500', msg: '3 位会员余额不足 ¥50，可能影响预约' },
                    { icon: Clock, color: 'text-blue-500', msg: '5 张月卡将在本月到期，可推送续卡提醒' },
                    { icon: XCircle, color: 'text-error', msg: '今日爽约 2 次，已触发战力惩罚' },
                  ].map(({ icon: Icon, color, msg }) => (
                    <div key={msg} className="flex items-start gap-3 text-xs">
                      <Icon size={14} className={`${color} flex-shrink-0 mt-0.5`} />
                      <p className="text-on-surface-variant">{msg}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard>
                <SectionTitle title="教练活跃排行 Top 5（今日）" />
                <div className="divide-y divide-outline/5">
                  {mockCoaches.slice(0, 5).map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="w-6 text-center text-xs font-black text-on-surface-variant">{i + 1}</span>
                      <img src={c.avatar} alt="" className="w-8 h-8 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black truncate">{c.name}</p>
                        <p className="text-[10px] text-on-surface-variant">{c.sports[0]}</p>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${c.isOnSite ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'}`}>
                        {c.isOnSite ? '在岗' : '离线'}
                      </span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── 教练管理 ── */}
          {section === 'coaches' && (
            <>
              <div className="flex gap-2 text-xs">
                {[
                  { label: '待审核', count: 2, color: 'bg-amber-50 text-amber-700 border-amber-200' },
                  { label: '已入驻', count: mockCoaches.length, color: 'bg-primary/10 text-primary border-primary/20' },
                ].map((s) => (
                  <div key={s.label} className={`flex-1 rounded-2xl border p-3 text-center font-black ${s.color}`}>
                    <p className="text-xl">{s.count}</p>
                    <p className="text-[10px] mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              <SectionCard>
                <SectionTitle title="待审核申请" subtitle="2 条待处理" />
                {[
                  { name: '刘宇飞', sport: '网球', submitted: '2026-04-13' },
                  { name: '陈美玲', sport: '高尔夫', submitted: '2026-04-12' },
                ].map((a) => (
                  <div key={a.name} className="flex items-center gap-3 px-4 py-3 border-b border-outline/5 last:border-0">
                    <div className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center font-black text-sm">
                      {a.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-black">{a.name} · {a.sport}</p>
                      <p className="text-[10px] text-on-surface-variant">申请于 {a.submitted}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" className="text-[10px] font-black bg-primary text-white px-2.5 py-1 rounded-full">通过</button>
                      <button type="button" className="text-[10px] font-black bg-error/10 text-error px-2.5 py-1 rounded-full">拒绝</button>
                    </div>
                  </div>
                ))}
              </SectionCard>
              <SectionCard>
                <SectionTitle title="已入驻教练" subtitle={`共 ${mockCoaches.length} 位`} />
                <div className="divide-y divide-outline/5">
                  {mockCoaches.slice(0, 8).map((c) => (
                    <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                      <img src={c.avatar} alt="" className="w-9 h-9 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black truncate">{c.name}</p>
                        <p className="text-[10px] text-on-surface-variant">{c.sports.join('/')} · {c.totalHours}h</p>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${BADGE_COLOR[c.badge]}`}>
                        {BADGE_LABEL[c.badge]}
                      </span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── 会员管理 ── */}
          {section === 'members' && (
            <>
              <input
                type="text"
                placeholder="搜索昵称或手机号…"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full bg-white border border-outline/10 rounded-2xl py-3 px-4 text-sm font-medium"
              />
              <SectionCard>
                <SectionTitle title="会员列表" subtitle="演示：仅展示当前登录用户" />
                {[mockUser]
                  .filter((u) => !memberSearch || u.name.includes(memberSearch) || u.phone.includes(memberSearch))
                  .map((u) => (
                    <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                      <img src={u.avatar} alt="" className="w-9 h-9 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black">{u.name}</p>
                        <p className="text-[10px] text-on-surface-variant">{u.phone} · {u.cardType}会员</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-primary">¥{u.balance}</p>
                        <p className="text-[10px] text-on-surface-variant">{u.battlePoints} 战力</p>
                      </div>
                    </div>
                  ))}
              </SectionCard>
            </>
          )}

          {/* ── 场馆热力 ── */}
          {section === 'venue' && (
            <SectionCard>
              <SectionTitle title="场馆实时热力" subtitle="每 30s 自动刷新" />
              <div className="p-4 space-y-3">
                {mockVenueZones.map((z) => {
                  const pct = Math.round((z.currentCount / z.capacity) * 100);
                  const barColor = z.status === 'free' ? 'bg-primary/40' : z.status === 'moderate' ? 'bg-amber-400' : 'bg-error';
                  return (
                    <div key={z.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-black">{z.name}</span>
                        <span className="text-on-surface-variant font-medium">{z.currentCount}/{z.capacity} 人</span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-container-low overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {z.coaches.map((c) => (
                          <span key={c.id} className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* ── 订单管理 ── */}
          {section === 'orders' && (
            <>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { label: '全部', count: mockBookings.length },
                  { label: '已完成', count: mockBookings.filter(b => b.status === 'completed').length },
                  { label: '已取消', count: mockBookings.filter(b => b.status === 'cancelled').length },
                ].map((s) => (
                  <div key={s.label} className="bg-white rounded-2xl border border-outline/5 p-3 text-center">
                    <p className="text-xl font-black">{s.count}</p>
                    <p className="text-[10px] text-on-surface-variant">{s.label}</p>
                  </div>
                ))}
              </div>
              <SectionCard>
                <SectionTitle title="预约订单" subtitle={`共 ${mockBookings.length} 条`} />
                <div className="divide-y divide-outline/5">
                  {mockBookings.map((b) => (
                    <div key={b.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-black">{b.sport} · {b.coachName}</p>
                          <p className="text-[10px] text-on-surface-variant mt-0.5">{b.date} {b.startTime}–{b.endTime}</p>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_COLOR[b.status] ?? 'bg-gray-100 text-gray-500'}`}>
                          {STATUS_LABEL[b.status] ?? b.status}
                        </span>
                      </div>
                      <p className="text-xs font-black text-primary mt-1">场租 ¥{b.venueFee}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── 财务报表 ── */}
          {section === 'finance' && (
            <>
              <SectionCard>
                <SectionTitle title="收入总览（本月）" />
                <div className="p-4 grid grid-cols-2 gap-3">
                  {[
                    { label: '充值收入', value: '¥128,400', delta: '+12%' },
                    { label: '月/年卡销售', value: '¥46,800', delta: '+8%' },
                    { label: '场租收入', value: '¥73,200', delta: '+5%' },
                    { label: '退款总额', value: '¥3,200', delta: '-2%' },
                  ].map((item) => (
                    <div key={item.label} className="bg-surface-container-low rounded-2xl p-3">
                      <p className="text-[10px] font-bold text-on-surface-variant">{item.label}</p>
                      <p className="text-lg font-black mt-1">{item.value}</p>
                      <p className={`text-[10px] font-black mt-0.5 ${item.delta.startsWith('+') ? 'text-primary' : 'text-error'}`}>
                        {item.delta} 较上月
                      </p>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard>
                <SectionTitle title="教练活跃度" subtitle="本月课时量 Top 5" />
                <div className="divide-y divide-outline/5">
                  {mockCoaches.slice(0, 5).map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="w-5 text-[10px] font-black text-on-surface-variant text-center">{i + 1}</span>
                      <img src={c.avatar} alt="" className="w-8 h-8 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black truncate">{c.name}</p>
                        <p className="text-[10px] text-on-surface-variant">{c.satisfaction} 好评</p>
                      </div>
                      <p className="text-xs font-black text-primary">{c.totalHours}h</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── 内容审核 ── */}
          {section === 'content' && (
            <SectionCard>
              <SectionTitle title="待审核内容" subtitle="系统标记 3 条" />
              {[
                { user: '张小明', type: '动态', summary: '今天打了一整天球，感觉整个人都…', flagged: '疑似违规词汇' },
                { user: '李大强', type: '评价', summary: '这个教练完全是骗钱的，根本不…', flagged: '负面情绪 + 可疑内容' },
                { user: '王美丽', type: '动态', summary: '❤️ 分享一下今天的外链：http://…', flagged: '包含外链' },
              ].map((item) => (
                <div key={item.user} className="border-b border-outline/5 last:border-0 px-4 py-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black">{item.user} · {item.type}</p>
                    <span className="text-[10px] font-black bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                      {item.flagged}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant bg-surface-container-low rounded-xl p-3 leading-relaxed">
                    {item.summary}
                  </p>
                  <div className="flex gap-2">
                    <button type="button" className="flex-1 text-[10px] font-black bg-primary/10 text-primary py-1.5 rounded-full">通过</button>
                    <button type="button" className="flex-1 text-[10px] font-black bg-error/10 text-error py-1.5 rounded-full">删除</button>
                    <button type="button" className="flex-1 text-[10px] font-black bg-surface-container text-on-surface-variant py-1.5 rounded-full">警告</button>
                  </div>
                </div>
              ))}
            </SectionCard>
          )}

          {/* ── 系统设置 ── */}
          {section === 'settings' && (
            <>
              <SectionCard>
                <SectionTitle title="场租价格配置" subtitle="按球种区域设置时均价" />
                <div className="divide-y divide-outline/5">
                  {mockVenueZones.map((z) => (
                    <div key={z.id} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-xs font-black">{z.name}</p>
                        <p className="text-[10px] text-on-surface-variant">容量 {z.capacity} 人</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-primary">¥{z.pricePerHour}/h</p>
                        <p className="text-[10px] text-on-surface-variant">高峰 ¥{z.peakPricePerHour}/h</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard>
                <SectionTitle title="会员卡价格" />
                <div className="divide-y divide-outline/5">
                  {[
                    { type: '月卡', price: '¥199/月', desc: '有效期30天，免基础场租' },
                    { type: '年卡', price: '¥1,999/年', desc: '有效期365天，免基础场租' },
                    { type: '体验卡', price: '免费', desc: '赠送2小时，7天内有效' },
                  ].map((item) => (
                    <div key={item.type} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-xs font-black">{item.type}</p>
                        <p className="text-[10px] text-on-surface-variant">{item.desc}</p>
                      </div>
                      <p className="text-xs font-black text-primary">{item.price}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard>
                <SectionTitle title="场馆基础信息" />
                <div className="divide-y divide-outline/5">
                  {[
                    { label: '门店名称', value: '章鱼波波·朝阳旗舰店' },
                    { label: '联系电话', value: '010-88888888' },
                    { label: '营业时间', value: '07:00–23:00' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between px-4 py-3">
                      <p className="text-xs font-black text-on-surface-variant">{item.label}</p>
                      <p className="text-xs font-medium">{item.value}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

        </main>
      </div>
    </div>
  );
}
