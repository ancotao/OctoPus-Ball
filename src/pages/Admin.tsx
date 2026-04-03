import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCircle,
  Map,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
} from 'lucide-react';

type AdminSection =
  | 'dashboard'
  | 'coaches'
  | 'members'
  | 'venue'
  | 'orders'
  | 'finance'
  | 'content'
  | 'settings';

const NAV: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] =
  [
    { id: 'dashboard', label: '数据看板', icon: LayoutDashboard },
    { id: 'coaches', label: '教练管理', icon: Users },
    { id: 'members', label: '会员管理', icon: UserCircle },
    { id: 'venue', label: '场馆热力', icon: Map },
    { id: 'orders', label: '订单', icon: ClipboardList },
    { id: 'finance', label: '财务报表', icon: BarChart3 },
    { id: 'content', label: '内容审核', icon: ShieldCheck },
    { id: 'settings', label: '系统设置', icon: Settings },
  ];

interface AdminPageProps {
  onExit: () => void;
}

export function AdminPage({ onExit }: AdminPageProps) {
  const [section, setSection] = useState<AdminSection>('dashboard');

  return (
    <div className="flex flex-col h-full min-h-0 -mx-6 -mt-28 pt-24 pb-8 bg-surface-container-low">
      <header className="px-6 pb-4 flex items-center justify-between border-b border-outline/10">
        <h1 className="text-xl font-black font-headline">章鱼波波 · 管理后台</h1>
        <button
          type="button"
          onClick={onExit}
          className="flex items-center gap-2 text-sm font-black text-primary"
        >
          <LogOut size={18} /> 退出
        </button>
      </header>

      <div className="flex flex-1 min-h-0">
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
                  active
                    ? 'bg-primary/10 text-primary border-l-4 border-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4">
          {section === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { k: '在馆人数', v: '128' },
                  { k: '今日营收', v: '¥42,800' },
                  { k: '新增会员', v: '12' },
                  { k: '教练在岗', v: '24' },
                ].map((x) => (
                  <div
                    key={x.k}
                    className="bg-white rounded-2xl p-4 border border-outline/5 shadow-sm"
                  >
                    <p className="text-[10px] font-bold text-on-surface-variant">
                      {x.k}
                    </p>
                    <p className="text-2xl font-black mt-1">{x.v}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-on-surface-variant font-medium px-1">
                趋势图与教练排行：Mock 数据展示，接入后端后可替换为真实图表。
              </p>
            </div>
          )}

          {section !== 'dashboard' && (
            <div className="bg-white rounded-2xl p-8 border border-outline/5 text-center">
              <p className="text-on-surface-variant font-bold">
                「{NAV.find((n) => n.id === section)?.label}」模块
              </p>
              <p className="text-sm text-outline mt-2">
                原型占位：列表、筛选、导出与审核流程可在对接 API 后完善。
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
