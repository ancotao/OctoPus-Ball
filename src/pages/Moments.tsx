import { useState } from 'react';
import { motion } from 'motion/react';
import { Share2, Star, MapPin, Trophy, Plus, Camera, Image as ImageIcon } from 'lucide-react';
import type { Moment, PageId } from '../types';
import { Modal } from '../components/Modal';
import { useToast } from '../components/toast-context';

interface MomentsPageProps {
  moments: Moment[];
  onNavigate: (page: PageId) => void;
}

export const MomentsPage = ({ moments, onNavigate }: MomentsPageProps) => {
  const { showToast } = useToast();
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const toggleLike = (id: string) => {
    setLikedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline text-4xl font-black tracking-tighter">运动圈</h2>
          <p className="text-on-surface-variant font-bold text-sm">见证每一个突破瞬间</p>
        </div>
        <button 
          onClick={() => onNavigate('poster')}
          className="bg-on-background text-white px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-xl active:scale-95 transition-transform"
        >
          <Share2 size={16} /> 生成海报
        </button>
      </div>

      {/* 瀑布流布局 */}
      <div className="columns-2 gap-4 space-y-4">
        {moments.map((moment) => (
          <motion.div 
            key={moment.id} 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="break-inside-avoid bg-white rounded-3xl overflow-hidden shadow-sm border border-outline/5 flex flex-col"
          >
            {(moment.type === 'levelup' || moment.type === 'achievement') ? (
              <div className="p-6 kinetic-gradient text-white flex flex-col items-center justify-center text-center aspect-square">
                <Trophy size={40} className="mb-3 opacity-90" />
                <h4 className="font-headline font-black text-xl italic leading-none">
                  {moment.type === 'levelup' ? 'LEVEL UP!' : '成就解锁'}
                </h4>
                <p className="text-[10px] font-black opacity-80 mt-2 uppercase tracking-widest">
                  {moment.type === 'levelup' ? `晋升至 ${moment.userRank}` : moment.tags[0] ?? '新成就'}
                </p>
              </div>
            ) : moment.images[0] ? (
              <div className="relative">
                <img 
                  src={moment.images[0]} 
                  alt="Moment" 
                  className="w-full object-cover" 
                  referrerPolicy="no-referrer" 
                  loading="lazy"
                />
                {moment.location && (
                  <div className="absolute bottom-3 left-3 bg-white/80 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1">
                    <MapPin size={10} className="text-primary" />
                    <span className="text-[9px] font-black text-on-surface">{moment.location}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 kinetic-gradient text-white flex flex-col items-center justify-center text-center aspect-square">
                <Trophy size={40} className="mb-3 opacity-90" />
                <h4 className="font-headline font-black text-xl italic leading-none">运动瞬间</h4>
              </div>
            )}
            <div className="p-4 space-y-3">
              <p className="text-xs font-bold leading-relaxed line-clamp-3 text-on-surface">
                {moment.content}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-outline/5">
                <div className="flex items-center gap-2">
                  <img 
                    src={moment.userAvatar} 
                    alt={moment.userName} 
                    className="w-6 h-6 rounded-full object-cover border border-primary/10" 
                    referrerPolicy="no-referrer" 
                    loading="lazy"
                  />
                  <span className="text-[9px] font-black text-on-surface-variant truncate max-w-[60px]">
                    {moment.userName}
                  </span>
                </div>
                <button 
                  onClick={() => toggleLike(moment.id)}
                  className={`flex items-center gap-1 transition-colors ${likedIds.has(moment.id) ? 'text-primary' : 'text-outline'}`}
                >
                  <Star size={12} fill={likedIds.has(moment.id) ? "currentColor" : "none"} />
                  <span className="text-[10px] font-black">{moment.likes + (likedIds.has(moment.id) ? 1 : 0)}</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* 悬浮发布按钮 */}
      <button 
        onClick={() => setIsPostModalOpen(true)}
        className="fixed bottom-32 right-6 w-14 h-14 kinetic-gradient text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 active:scale-90 transition-transform z-50"
      >
        <Plus size={32} strokeWidth={3} />
      </button>

      <Modal 
        isOpen={isPostModalOpen} 
        onClose={() => setIsPostModalOpen(false)} 
        title="分享运动瞬间"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button className="bg-surface-container aspect-square rounded-3xl flex flex-col items-center justify-center gap-2 text-on-surface-variant active:bg-primary/10 active:text-primary transition-colors">
              <Camera size={32} />
              <span className="text-sm font-black">拍摄</span>
            </button>
            <button className="bg-surface-container aspect-square rounded-3xl flex flex-col items-center justify-center gap-2 text-on-surface-variant active:bg-primary/10 active:text-primary transition-colors">
              <ImageIcon size={32} />
              <span className="text-sm font-black">相册</span>
            </button>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">这一刻的想法...</label>
            <textarea 
              placeholder="记录你的汗水与快乐..."
              className="w-full bg-surface-container rounded-2xl p-4 text-sm font-medium h-32 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2 p-4 bg-surface-container rounded-2xl">
            <MapPin size={18} className="text-primary" />
            <span className="text-sm font-bold text-on-surface-variant">添加地点</span>
          </div>
          <button 
            onClick={() => {
              showToast('发布成功！');
              setIsPostModalOpen(false);
            }}
            className="w-full kinetic-gradient text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            立即发布
          </button>
        </div>
      </Modal>
    </div>
  );
};
