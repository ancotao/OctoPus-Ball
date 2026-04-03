import { useState } from 'react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { Trophy, Zap, ChevronRight, Star, Flame, Bolt } from 'lucide-react';

type HonorPerk = {
  icon: LucideIcon;
  title: string;
  desc: string;
  status: 'Unlocked' | 'Locked';
  details: string;
};
import { Modal } from '../components/Modal';

interface HonorWallProps {
  onBack: () => void;
}

export const HonorWall = ({ onBack }: HonorWallProps) => {
  const [selectedPerk, setSelectedPerk] = useState<HonorPerk | null>(null);

  const ranks = [
    { id: 'newbie', label: '波波萌新', level: '青铜', icon: '🥉', color: 'text-orange-400', achieved: true },
    { id: 'athlete', label: '运动健将', level: '黄金', icon: '🥇', color: 'text-yellow-500', achieved: true },
    { id: 'elite', label: '竞技精英', level: '钻石', icon: '💎', color: 'text-blue-400', achieved: false },
    { id: 'master', label: '场馆主宰', level: '星耀', icon: '👑', color: 'text-purple-500', achieved: false },
    { id: 'legend', label: '波波传奇', level: '王者', icon: '🔥', color: 'text-red-500', achieved: false },
  ];

  const perks: HonorPerk[] = [
    { icon: Zap, title: '预约时间预留', desc: '预约时间额外预留 30min', status: 'Unlocked', details: '作为黄金会员，您在预约场地或教练时，系统将为您额外锁定 30 分钟的准备时间，确保您能从容开始运动。' },
    { icon: Star, title: '拼场社交', desc: '解锁拼场社交功能', status: 'Unlocked', details: '您可以主动发起或加入其他会员发起的拼场需求，在运动中结识志同道合的朋友。' },
    { icon: Flame, title: '免预约费', desc: '月运动时长 > 60h 自动解锁', status: 'Locked', details: '当您本月在场馆内的有效运动时长超过 60 小时，下个月将免除所有场地的预约手续费。' }
  ];

  return (
    <div className="space-y-10 pb-24">
      {/* 视觉中心：3D 动态勋章 */}
      <div className="flex flex-col items-center py-10">
        <div className="relative w-64 h-64 flex items-center justify-center perspective-1000">
          <motion.div 
            animate={{ rotateY: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="w-48 h-48 kinetic-gradient rounded-[2.5rem] flex items-center justify-center shadow-[0_20px_80px_rgba(0,106,52,0.4)] relative"
          >
            <Trophy size={80} className="text-white drop-shadow-2xl" />
            <div className="absolute inset-0 border-4 border-white/20 rounded-[2.5rem] scale-110 animate-pulse"></div>
          </motion.div>
          
          {/* 装饰光圈 */}
          <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl -z-10"></div>
        </div>
        <h2 className="text-3xl font-black font-headline mt-8 tracking-tight">黄金八爪鱼</h2>
        <p className="text-primary font-black text-sm uppercase tracking-widest mt-2">Active Athlete</p>
      </div>

      {/* 晋级轨迹树 */}
      <section className="space-y-6">
        <h3 className="text-on-background font-headline font-black text-xl px-2">晋级之路</h3>
        <div className="relative pl-10 space-y-12">
          {/* 垂直光柱 */}
          <div className="absolute left-[19px] top-4 bottom-4 w-1 bg-surface-container-high rounded-full">
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: '40%' }}
              className="w-full bg-primary rounded-full shadow-[0_0_15px_rgba(0,106,52,0.5)]"
            />
          </div>

          {ranks.map((rank, i) => (
            <div key={rank.id} className={`relative flex items-center gap-6 ${rank.achieved ? 'opacity-100' : 'opacity-40'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 shadow-lg ${rank.achieved ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                {rank.achieved ? <Bolt size={20} fill="currentColor" /> : <div className="w-2 h-2 rounded-full bg-current"></div>}
              </div>
              <div className={`flex-1 p-5 rounded-3xl border-2 transition-all ${rank.achieved ? 'bg-white border-primary/20 shadow-sm' : 'bg-transparent border-outline/5'}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{rank.level}</p>
                    <h4 className="font-black text-lg">{rank.label}</h4>
                  </div>
                  <span className="text-2xl">{rank.icon}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 特权解锁明细 */}
      <section className="space-y-5">
        <h3 className="text-on-background font-headline font-black text-xl px-2">当前特权</h3>
        <div className="grid grid-cols-1 gap-4">
          {perks.map((perk, i) => (
            <div 
              key={i} 
              onClick={() => setSelectedPerk(perk)}
              className={`p-6 rounded-3xl flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform ${perk.status === 'Unlocked' ? 'bg-primary/5 border border-primary/10' : 'bg-surface-container-low opacity-50'}`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${perk.status === 'Unlocked' ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                  <perk.icon size={24} />
                </div>
                <div>
                  <h4 className="font-black text-sm">{perk.title}</h4>
                  <p className="text-[10px] font-bold text-on-surface-variant">{perk.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${perk.status === 'Unlocked' ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                  {perk.status === 'Unlocked' ? '已解锁' : '未解锁'}
                </span>
                <ChevronRight size={14} className="text-outline/30" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal 
        isOpen={!!selectedPerk} 
        onClose={() => setSelectedPerk(null)} 
        title="特权详情"
      >
        {selectedPerk && (
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${selectedPerk.status === 'Unlocked' ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                <selectedPerk.icon size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black font-headline">{selectedPerk.title}</h3>
                <p className={`text-xs font-black uppercase tracking-widest ${selectedPerk.status === 'Unlocked' ? 'text-primary' : 'text-on-surface-variant'}`}>
                  {selectedPerk.status === 'Unlocked' ? '已解锁' : '尚未解锁'}
                </p>
              </div>
            </div>
            <div className="bg-surface-container p-6 rounded-3xl">
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed">
                {selectedPerk.details}
              </p>
            </div>
            <button 
              onClick={() => setSelectedPerk(null)}
              className="w-full py-5 bg-on-background text-white rounded-[2rem] font-black text-sm active:scale-95 transition-transform"
            >
              我知道了
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
