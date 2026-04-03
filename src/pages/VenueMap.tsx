import { motion } from 'motion/react';
import { MapPin, Users, Star, ArrowRight, X } from 'lucide-react';
import type { Coach } from '../types';
import { mockVenueZones } from '../data';

interface VenueMapProps {
  coaches: Coach[];
  onSelectCoach: (coach: Coach) => void;
  onBack: () => void;
}

export const VenueMap = ({ coaches, onSelectCoach, onBack }: VenueMapProps) => {
  const totalInVenue = mockVenueZones.reduce((s, z) => s + z.currentCount, 0);

  return (
    <div className="relative h-full w-full bg-surface-container-low overflow-hidden">
      {/* 2D/3D 场馆图纸 */}
      <div className="absolute inset-0 flex items-center justify-center p-6 pb-40">
        <div className="w-full aspect-[3/4] bg-white rounded-[3rem] shadow-2xl border-4 border-primary/10 relative overflow-hidden perspective-1000">
          <div className="absolute inset-0 rotate-y-12 scale-110 origin-center transition-transform duration-1000">
            {/* 篮球区 */}
            <motion.div 
              whileTap={{ scale: 0.95 }}
              className="absolute top-[10%] left-[10%] w-[35%] h-[25%] bg-primary/20 border-2 border-primary/40 rounded-2xl flex items-center justify-center cursor-pointer"
            >
              <span className="text-[10px] font-black text-primary uppercase">篮球 A 区</span>
            </motion.div>
            {/* 羽毛球 */}
            <motion.div 
              whileTap={{ scale: 0.95 }}
              className="absolute top-[10%] right-[10%] w-[40%] h-[40%] bg-orange-100 border-2 border-orange-200 rounded-2xl flex items-center justify-center cursor-pointer"
            >
              <span className="text-[10px] font-black text-orange-600 uppercase">羽毛球馆</span>
            </motion.div>
            {/* 网球 */}
            <motion.div 
              whileTap={{ scale: 0.95 }}
              className="absolute bottom-[15%] left-[10%] w-[50%] h-[30%] bg-blue-100 border-2 border-blue-200 rounded-2xl flex items-center justify-center cursor-pointer"
            >
              <span className="text-[10px] font-black text-blue-600 uppercase">网球中心</span>
            </motion.div>
            {/* 高尔夫 */}
            <motion.div 
              whileTap={{ scale: 0.95 }}
              className="absolute bottom-[10%] right-[10%] w-[25%] h-[25%] bg-emerald-100 border-2 border-emerald-200 rounded-2xl flex items-center justify-center cursor-pointer"
            >
              <span className="text-[10px] font-black text-emerald-600 uppercase">高尔夫</span>
            </motion.div>
          </div>
          
          {/* 装饰网格 */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        </div>
      </div>

      {/* 底部半屏弹出：在岗教练列表 */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        className="absolute bottom-0 left-0 w-full bg-white rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.1)] p-8 pt-10 z-50"
      >
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-surface-container rounded-full"></div>
        
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-black font-headline">全馆在岗教练</h3>
            <p className="text-on-surface-variant text-xs font-bold flex items-center gap-1 mt-1">
              <Users size={14} className="text-primary" /> 场内约 {totalInVenue} 人 · 以下教练可预约
            </p>
          </div>
          <button onClick={onBack} className="p-3 bg-surface-container rounded-full active:scale-90 transition-transform">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 max-h-[40vh] overflow-y-auto no-scrollbar">
          {coaches.slice(0, 4).map((coach) => (
            <div 
              key={coach.id} 
              onClick={() => onSelectCoach(coach)}
              className="bg-surface-container-low p-4 rounded-3xl flex items-center justify-between group active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center gap-4">
                <img src={coach.avatar} alt={coach.name} className="w-14 h-14 rounded-2xl object-cover shadow-sm" referrerPolicy="no-referrer" loading="lazy" />
                <div>
                  <h4 className="font-black text-lg">{coach.name}</h4>
                  <div className="flex items-center gap-2">
                    <Star size={12} className="text-yellow-400" fill="currentColor" />
                    <span className="text-xs font-bold text-on-surface-variant">{coach.rating} ({coach.reviewsCount} 评价)</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest">在岗中</p>
                  <p className="text-xs font-bold text-on-surface-variant">¥{coach.price}/h</p>
                </div>
                <div className="w-10 h-10 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                  <ArrowRight size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
