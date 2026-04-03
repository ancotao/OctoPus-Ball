import { Bell, ChevronLeft, Zap } from 'lucide-react';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}

export const Header = ({ title, showBack = false, onBack }: HeaderProps) => (
  <header className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 pt-12 pb-4 bg-surface/80 backdrop-blur-md border-b border-outline/5">
    <div className="flex items-center gap-3">
      {showBack ? (
        <button onClick={onBack} className="p-2 -ml-2 active:scale-90 transition-transform">
          <ChevronLeft size={24} className="text-on-surface" />
        </button>
      ) : (
        <div className="w-9 h-9 kinetic-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <Zap size={20} fill="currentColor" />
        </div>
      )}
      <h1 className="text-xl font-black font-headline tracking-tight text-on-surface">{title}</h1>
    </div>
    <div className="flex items-center gap-4">
      <button className="relative p-2 text-on-surface-variant active:scale-90 transition-transform">
        <Bell size={22} />
        <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
      </button>
      <div className="w-9 h-9 rounded-full border-2 border-primary/20 overflow-hidden shadow-sm">
        <img 
          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" 
          alt="User" 
          referrerPolicy="no-referrer" 
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  </header>
);
