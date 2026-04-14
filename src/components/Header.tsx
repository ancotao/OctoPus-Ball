import type { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: ReactNode;
  /** 与 stitch 主 Tab 一致：网球图标 + OctoPus Ball */
  brandTab?: boolean;
}

export const Header = ({ title, showBack = false, onBack, rightSlot, brandTab = false }: HeaderProps) => (
  <header className="relative z-40 shrink-0 w-full flex items-center justify-between px-5 py-4 bg-[#f4f6ff]/95 backdrop-blur-md border-b border-slate-200/20">
    <div className="flex items-center gap-3 min-w-0 flex-1">
      {showBack ? (
        <>
          <button type="button" onClick={onBack} className="p-2 -ml-2 active:scale-90 transition-transform shrink-0">
            <span className="material-symbols-outlined text-[24px] text-on-surface">arrow_back</span>
          </button>
          <h1 className="text-xl font-black font-headline tracking-tight text-on-surface truncate">{title}</h1>
        </>
      ) : brandTab ? (
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="material-symbols-outlined text-primary text-2xl shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            sports_tennis
          </span>
          <h1 className="text-xl font-black font-headline tracking-tight text-on-background truncate">OctoPus Ball</h1>
        </div>
      ) : (
        <>
          <div className="w-9 h-9 kinetic-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 shrink-0">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              flash_on
            </span>
          </div>
          <h1 className="text-xl font-black font-headline tracking-tight text-on-surface truncate">{title}</h1>
        </>
      )}
    </div>
    <div className="flex items-center gap-3">
      {rightSlot ?? (
        <>
          <button className="relative p-2 text-on-surface-variant active:scale-90 transition-transform">
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface" />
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
        </>
      )}
    </div>
  </header>
);
