import { Fragment, useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, X } from 'lucide-react';
import type { Coach, SportType } from '../types';
import { SPORT_TYPES } from '../types';
import { getCoaches, type CoachFilters } from '../services/coach-service';
import { CoachCard } from '../components/CoachCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';

type SortKey = NonNullable<CoachFilters['sortBy']>;

interface CoachPageProps {
  onSelect: (coach: Coach) => void;
}

export const CoachPage = ({ onSelect }: CoachPageProps) => {
  const [list, setList] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<SortKey>('rating');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const sport: SportType | undefined =
      selectedSport === '全部' ? undefined : (selectedSport as SportType);
    void getCoaches({
      sport,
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
  }, [selectedSport, searchQuery, sortBy]);

  const sortTabs: { id: SortKey; label: string }[] = useMemo(
    () => [
      { id: 'rating', label: '好评' },
      { id: 'price_asc', label: '价格低' },
      { id: 'price_desc', label: '价格高' },
      { id: 'hours', label: '课时量' },
    ],
    [],
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-4">
        <h2 className="font-headline text-4xl font-black tracking-tighter">精英教练</h2>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <button
            type="button"
            onClick={() => setSelectedSport('全部')}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shrink-0 transition-colors ${
              selectedSport === '全部'
                ? 'bg-primary text-white'
                : 'bg-white border border-outline/10 text-on-surface-variant'
            }`}
          >
            <Filter size={16} /> 全部
          </button>
          {SPORT_TYPES.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSelectedSport(sport)}
              className={`px-4 py-2 rounded-xl text-sm font-bold shrink-0 transition-colors ${
                selectedSport === sport
                  ? 'bg-primary text-white'
                  : 'bg-white border border-outline/10 text-on-surface-variant'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {sortTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSortBy(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap ${
                sortBy === t.id
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-white border border-outline/10 text-on-surface-variant'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索教练姓名、特长..."
            className="w-full bg-white border border-outline/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="加载教练列表..." />
      ) : list.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {list.map((coach) => (
            <Fragment key={coach.id}>
              <CoachCard coach={coach} onClick={() => onSelect(coach)} />
            </Fragment>
          ))}
        </div>
      ) : (
        <EmptyState icon={Search} title="没有找到匹配的教练" hint="试试更换球种或清空搜索" />
      )}
    </div>
  );
};
