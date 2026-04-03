import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search, Star, ArrowRight, Filter, X } from 'lucide-react';
import { Coach, PageId } from '../types';

interface CoachPageProps {
  coaches: Coach[];
  onSelect: (coach: Coach) => void;
}

export const CoachPage = ({ coaches, onSelect }: CoachPageProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('全部');

  const filteredCoaches = useMemo(() => {
    return coaches.filter(coach => {
      const matchesSearch = coach.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           coach.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSport = selectedSport === '全部' || coach.tags.some(tag => tag.includes(selectedSport));
      return matchesSearch && matchesSport;
    });
  }, [coaches, searchQuery, selectedSport]);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-4">
        <h2 className="font-headline text-4xl font-black tracking-tighter">精英教练</h2>
        
        {/* 条件筛选栏 */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <button 
            onClick={() => setSelectedSport('全部')}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shrink-0 transition-colors ${
              selectedSport === '全部' ? 'bg-primary text-white' : 'bg-white border border-outline/10 text-on-surface-variant'
            }`}
          >
            <Filter size={16} /> 全部
          </button>
          {['网球', '高尔夫', '篮球', '羽毛球'].map(sport => (
            <button 
              key={sport} 
              onClick={() => setSelectedSport(sport)}
              className={`px-4 py-2 rounded-xl text-sm font-bold shrink-0 transition-colors ${
                selectedSport === sport ? 'bg-primary text-white' : 'bg-white border border-outline/10 text-on-surface-variant'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索教练姓名、球种..." 
            className="w-full bg-white border border-outline/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* 教练货架：双列瀑布流 */}
      <div className="grid grid-cols-2 gap-4">
        {filteredCoaches.length > 0 ? (
          filteredCoaches.map((coach) => (
            <motion.div 
              key={coach.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(coach)}
              className="bg-white rounded-3xl overflow-hidden shadow-sm flex flex-col border border-outline/5"
            >
              <div className="relative aspect-[3/4]">
                <img 
                  src={coach.avatar} 
                  alt={coach.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer" 
                />
                <div className="absolute top-3 left-3 px-2 py-1 bg-on-background/80 backdrop-blur-md rounded-xl flex items-center gap-1">
                  <Star size={10} className="text-yellow-400" fill="currentColor" />
                  <span className="text-[10px] font-black text-white uppercase tracking-tighter">
                    {coach.badge === 'king' ? '章鱼王' : coach.badge === 'master' ? '宗师' : '精英'}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base truncate">{coach.name}</h3>
                  <div className={`w-2 h-2 rounded-full ${coach.badge === 'king' ? 'bg-orange-500' : 'bg-primary'}`}></div>
                </div>
                <p className="text-[10px] text-on-surface-variant font-bold leading-tight line-clamp-1">{coach.title}</p>
                
                <div className="pt-2 flex items-baseline justify-between">
                  <div className="flex items-baseline">
                    <span className="text-xs font-bold text-primary">¥</span>
                    <span className="text-xl font-black text-primary">{coach.price}</span>
                    <span className="text-[10px] text-on-surface-variant ml-1">/h</span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-2 py-20 text-center space-y-4">
            <div className="text-outline/20 flex justify-center"><Search size={64} /></div>
            <p className="text-on-surface-variant font-bold">没有找到匹配的教练</p>
          </div>
        )}
      </div>
    </div>
  );
};
