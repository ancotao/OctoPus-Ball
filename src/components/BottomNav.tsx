import { useLocation, useNavigate } from 'react-router-dom';
import type { PageId } from '../types';

const tabs: Array<{ id: PageId; label: string; icon: string; iconFilled: string; to: string }> = [
  { id: 'home', label: '首页', icon: 'home', iconFilled: 'home', to: '/' },
  { id: 'coach', label: '教练', icon: 'sports_tennis', iconFilled: 'sports_tennis', to: '/coach' },
  { id: 'partner', label: '搭子', icon: 'handshake', iconFilled: 'handshake', to: '/partner' },
  { id: 'moments', label: '动态', icon: 'explore', iconFilled: 'explore', to: '/moments' },
  { id: 'member', label: '会员', icon: 'person', iconFilled: 'person', to: '/member' },
];

export const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="relative z-40 shrink-0 w-full flex justify-around items-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 bg-white/90 backdrop-blur-xl rounded-t-[32px] shadow-[0_-12px_40px_rgba(0,106,52,0.08)]">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.to;
        return (
          <button
            key={tab.id}
            onClick={() => navigate(tab.to)}
            className={`flex flex-col items-center justify-center px-4 py-2 transition-all duration-300 rounded-2xl ${
              isActive ? 'bg-emerald-100 text-emerald-800 scale-105' : 'text-on-surface-variant'
            }`}
          >
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: isActive ? "'FILL' 1, 'wght' 600" : "'FILL' 0, 'wght' 400" }}
            >
              {isActive ? tab.iconFilled : tab.icon}
            </span>
            <span className="text-[10px] font-bold mt-1">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
