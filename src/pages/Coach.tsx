import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import type { Coach, CoachBadge, SportType } from '../types';
import { SPORT_TYPES } from '../types';
import { getCoaches, type CoachFilters } from '../services/coach-service';
import { LoadingSpinner } from '../components/LoadingSpinner';

type SortKey = NonNullable<CoachFilters['sortBy']>;

interface CoachPageProps {
  onSelect: (coach: Coach) => void;
}

const BADGE_VISUAL: Record<
  CoachBadge,
  {
    icon: string;
    iconColor: string;
    levelLabel: string;
    octopusLabel: string;
    pillBg: string;
    pillText: string;
  }
> = {
  king: {
    icon: 'stars',
    iconColor: 'text-[#6dfe9c]',
    levelLabel: '王者级别',
    octopusLabel: '紫袍章鱼',
    pillBg: 'bg-emerald-100',
    pillText: 'text-[#006a34]',
  },
  master: {
    icon: 'diamond',
    iconColor: 'text-[#00dcfe]',
    levelLabel: '钻石级别',
    octopusLabel: '披甲章鱼',
    pillBg: 'bg-sky-100',
    pillText: 'text-sky-600',
  },
  ace: {
    icon: 'military_tech',
    iconColor: 'text-yellow-500',
    levelLabel: '黄金级别',
    octopusLabel: '墨水章鱼',
    pillBg: 'bg-yellow-100',
    pillText: 'text-yellow-700',
  },
  senior: {
    icon: 'workspace_premium',
    iconColor: 'text-slate-300',
    levelLabel: '白银级别',
    octopusLabel: '幼崽章鱼',
    pillBg: 'bg-slate-100',
    pillText: 'text-slate-500',
  },
  rookie: {
    icon: 'workspace_premium',
    iconColor: 'text-amber-600',
    levelLabel: '青铜级别',
    octopusLabel: '触手章鱼',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-700',
  },
};

const IMAGE_HEIGHTS = ['h-48', 'h-40', 'h-56', 'h-44'];

const BADGE_OPTIONS: { key: CoachBadge | 'all'; label: string }[] = [
  { key: 'all', label: '全部等级' },
  { key: 'king', label: '王者' },
  { key: 'master', label: '钻石' },
  { key: 'ace', label: '黄金' },
  { key: 'senior', label: '白银' },
  { key: 'rookie', label: '青铜' },
];

const PRICE_OPTIONS: { label: string; display: string; min?: number; max?: number }[] = [
  { label: '全部价格', display: '全部' },
  { label: '¥0-100', display: '¥0-100', min: 0, max: 100 },
  { label: '¥100-200', display: '¥100-200', min: 100, max: 200 },
  { label: '¥200-300', display: '¥200-300', min: 200, max: 300 },
  { label: '¥300+', display: '¥300+', min: 300 },
];

const SORT_OPTIONS: { id: SortKey | 'default'; label: string }[] = [
  { id: 'default', label: '综合推荐' },
  { id: 'rating', label: '好评优先' },
  { id: 'price_asc', label: '价格低→高' },
  { id: 'hours', label: '课时量' },
];

export const CoachPage = ({ onSelect }: CoachPageProps) => {
  const [list, setList] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState<string>('全部');
  const [selectedBadge, setSelectedBadge] = useState<CoachBadge | 'all'>('all');
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [sortIdx, setSortIdx] = useState(0);
  const [showBadgeDropdown, setShowBadgeDropdown] = useState(false);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);

  const currentSort = SORT_OPTIONS[sortIdx];
  const currentPrice = PRICE_OPTIONS[selectedPriceIdx];
  const currentBadgeLabel = useMemo(
    () => BADGE_OPTIONS.find((b) => b.key === selectedBadge)?.label ?? '全部等级',
    [selectedBadge],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const sport: SportType | undefined =
      selectedSport === '全部' ? undefined : (selectedSport as SportType);
    const sortBy = currentSort.id === 'default' ? undefined : currentSort.id;

    void getCoaches({
      sport,
      badge: selectedBadge === 'all' ? undefined : selectedBadge,
      minPrice: currentPrice.min,
      maxPrice: currentPrice.max,
      search: searchQuery || undefined,
      sortBy,
    }).then((rows) => {
      if (!cancelled) {
        setList(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedSport, selectedBadge, selectedPriceIdx, searchQuery, currentSort.id, currentPrice]);

  const closeDropdowns = () => {
    setShowBadgeDropdown(false);
    setShowPriceDropdown(false);
  };

  return (
    <div className="pb-8">
      {/* Backdrop to close dropdowns */}
      {(showBadgeDropdown || showPriceDropdown) && (
        <div className="fixed inset-0 z-20" onClick={closeDropdowns} />
      )}

      {/* Filter Section */}
      <section className="space-y-4 mt-2">
        {/* Sport Pill Tags — horizontal scroll */}
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedSport('全部')}
            className={`flex-shrink-0 px-6 py-2 rounded-full font-semibold text-sm transition-colors ${
              selectedSport === '全部'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            全部
          </button>
          {SPORT_TYPES.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSelectedSport(sport)}
              className={`flex-shrink-0 px-6 py-2 rounded-full font-semibold text-sm transition-colors ${
                selectedSport === sport
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>

        {/* Two-column filter: badge level + price range */}
        <div className="grid grid-cols-2 gap-3">
          {/* Badge Level Dropdown */}
          <div className="relative z-30">
            <button
              type="button"
              onClick={() => {
                setShowBadgeDropdown((v) => !v);
                setShowPriceDropdown(false);
              }}
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 flex items-center justify-between"
            >
              <span className="text-xs font-bold text-on-surface-variant">教练等级</span>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-primary">{currentBadgeLabel}</span>
                <span className="material-symbols-outlined text-xs text-primary">expand_more</span>
              </div>
            </button>
            {showBadgeDropdown && (
              <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-xl shadow-lg overflow-hidden">
                {BADGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSelectedBadge(opt.key);
                      setShowBadgeDropdown(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-bold transition-colors ${
                      selectedBadge === opt.key
                        ? 'bg-surface-container-low text-primary'
                        : 'text-on-surface-variant hover:bg-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Price Range Dropdown */}
          <div className="relative z-30">
            <button
              type="button"
              onClick={() => {
                setShowPriceDropdown((v) => !v);
                setShowBadgeDropdown(false);
              }}
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 flex items-center justify-between"
            >
              <span className="text-xs font-bold text-on-surface-variant">价格范围</span>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-primary">{currentPrice.display}</span>
                <span className="material-symbols-outlined text-xs text-primary">tune</span>
              </div>
            </button>
            {showPriceDropdown && (
              <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-xl shadow-lg overflow-hidden">
                {PRICE_OPTIONS.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setSelectedPriceIdx(idx);
                      setShowPriceDropdown(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-bold transition-colors ${
                      selectedPriceIdx === idx
                        ? 'bg-surface-container-low text-primary'
                        : 'text-on-surface-variant hover:bg-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索教练姓名..."
            className="w-full bg-surface-container-lowest rounded-xl py-3 pl-10 pr-10 text-sm font-medium text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </section>

      {/* Title + Sort Chip Row */}
      <div className="mt-8 mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-headline text-3xl font-extrabold tracking-tighter text-on-background">
            精英教练
          </h2>
          <p className="text-primary text-sm font-bold mt-1">发现你的运动潜能</p>
        </div>
        <button
          type="button"
          onClick={() => setSortIdx((prev) => (prev + 1) % SORT_OPTIONS.length)}
          className="flex items-center gap-2 text-on-surface-variant bg-surface-container-low rounded-full px-3 py-1 active:scale-95 transition-transform"
        >
          <span className="text-[10px] font-bold">{currentSort.label}</span>
          <span className="material-symbols-outlined text-sm">sort</span>
        </button>
      </div>

      {/* Coach Waterfall Grid */}
      {loading ? (
        <LoadingSpinner label="加载教练列表..." />
      ) : list.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 items-start">
          {list.map((coach, idx) => {
            const vis = BADGE_VISUAL[coach.badge];
            const imgHeight = IMAGE_HEIGHTS[idx % IMAGE_HEIGHTS.length];
            const isRightCol = idx % 2 === 1;

            return (
              <motion.div
                key={coach.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelect(coach)}
                className={`bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_12px_32px_rgba(37,47,61,0.06)] flex flex-col cursor-pointer ${
                  isRightCol ? 'mt-6' : ''
                }`}
              >
                {/* Image + Level Badge */}
                <div className={`relative w-full ${imgHeight}`}>
                  <img
                    src={coach.avatar}
                    alt={coach.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 px-2 py-1 bg-on-background/80 backdrop-blur-md rounded-lg flex items-center gap-1">
                    <span
                      className={`material-symbols-outlined text-[12px] ${vis.iconColor}`}
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {vis.icon}
                    </span>
                    <span className="text-[10px] font-bold text-white">{vis.levelLabel}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-2">
                  {/* Name + Octopus Badge */}
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base truncate">{coach.name}</h3>
                    <div
                      className={`${vis.pillBg} px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0`}
                    >
                      <span className={`material-symbols-outlined text-[10px] ${vis.pillText}`}>
                        pets
                      </span>
                      <span className={`text-[8px] font-black ${vis.pillText}`}>
                        {vis.octopusLabel}
                      </span>
                    </div>
                  </div>

                  {/* Title / Bio */}
                  <p className="text-[10px] text-on-surface-variant font-medium line-clamp-1">
                    {coach.title}
                  </p>

                  {/* Tags */}
                  {coach.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {coach.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] px-2 py-0.5 bg-surface-container text-on-surface-variant rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price + Arrow */}
                  <div className="pt-2 flex items-baseline justify-between">
                    <div className="flex items-baseline">
                      <span className="text-xs font-bold text-primary">¥</span>
                      <span className="text-lg font-black text-primary">{coach.price}</span>
                      <span className="text-[10px] text-on-surface-variant ml-1">/小时</span>
                    </div>
                    <span className="material-symbols-outlined text-primary">
                      arrow_circle_right
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="material-symbols-outlined text-[48px] text-outline-variant mb-4">
            search_off
          </span>
          <p className="text-base font-bold text-on-background">没有找到匹配的教练</p>
          <p className="text-sm text-on-surface-variant mt-1">试试更换球种或清空搜索</p>
        </div>
      )}
    </div>
  );
};
