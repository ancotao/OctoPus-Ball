import type { LucideIcon } from 'lucide-react';
import {
  Home as HomeIcon,
  Zap,
  Handshake,
  Users,
  User,
} from 'lucide-react';
import { PageId } from '../types';

interface BottomNavProps {
  activeTab: PageId;
  setActiveTab: (tab: PageId) => void;
}

export const BottomNav = ({ activeTab, setActiveTab }: BottomNavProps) => {
  const tabs: { id: PageId; label: string; icon: LucideIcon }[] = [
    { id: 'home', label: '首页', icon: HomeIcon },
    { id: 'coach', label: '教练', icon: Zap },
    { id: 'partner', label: '搭子', icon: Handshake },
    { id: 'moments', label: '动态', icon: Users },
    { id: 'member', label: '会员', icon: User },
  ];

  const mainTabs = ['home', 'coach', 'partner', 'moments', 'member'];
  if (!mainTabs.includes(activeTab)) return null;

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-2 bg-white/90 backdrop-blur-xl border-t border-outline/10 rounded-t-[32px] shadow-[0_-12px_40px_rgba(0,106,52,0.08)]">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center px-4 py-2 transition-all duration-300 rounded-[20px] ${
              isActive ? 'bg-primary/10 text-primary scale-105' : 'text-on-surface-variant'
            }`}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold mt-1">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
