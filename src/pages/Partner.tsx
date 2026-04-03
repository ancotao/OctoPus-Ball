import { useState } from 'react';
import { motion } from 'motion/react';
import { PlusCircle, Bolt, MessageCircle, Handshake, CheckCircle2 } from 'lucide-react';
import type { PartnerRequest } from '../types';
import { SPORT_TYPES } from '../types';
import { Modal } from '../components/Modal';
import { useToast } from '../components/toast-context';

function formatRelativeTime(iso: string): string {
  const d = new Date(iso);
  const now = Date.now();
  const diffMs = now - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  return `${days}天前`;
}

interface PartnerPageProps {
  partners: PartnerRequest[];
}

export const PartnerPage = ({ partners }: PartnerPageProps) => {
  const { showToast } = useToast();
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedSport, setSelectedSport] = useState('全部');
  const [matchedId, setMatchedId] = useState<string | null>(null);

  const filteredPartners = partners.filter(p => selectedSport === '全部' || p.sport === selectedSport);

  const handleMatch = (id: string) => {
    setMatchedId(id);
    setTimeout(() => setMatchedId(null), 3000);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-headline text-4xl font-black tracking-tighter">搭子广场</h2>
          <p className="text-on-surface-variant font-bold text-sm">寻找你的运动灵魂伴侣</p>
        </div>
        <button 
          onClick={() => setIsPostModalOpen(true)}
          className="bg-primary text-white px-6 py-4 rounded-2xl font-black text-sm flex items-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-transform"
        >
          <PlusCircle size={20} /> 发布
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {['全部', ...SPORT_TYPES].map((sport) => (
          <button 
            key={sport} 
            onClick={() => setSelectedSport(sport)}
            className={`px-6 py-2.5 rounded-full text-sm font-black whitespace-nowrap transition-colors ${
              selectedSport === sport ? 'bg-primary text-white' : 'bg-white border border-outline/10 text-on-surface-variant'
            }`}
          >
            {sport}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {filteredPartners.map((req) => (
          <motion.div 
            key={req.id} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-outline/5 relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-5">
              <div className="flex gap-4">
                <div className="relative">
                  <img 
                    src={req.userAvatar} 
                    alt={req.userName} 
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-primary/10 shadow-sm" 
                    referrerPolicy="no-referrer" 
                    loading="lazy"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-primary w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                    <Handshake size={10} className="text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="font-black text-lg">{req.userName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-lg font-black uppercase tracking-wider">
                      {req.userRank}
                    </span>
                    <span className="text-orange-500 text-[10px] font-black uppercase tracking-tighter">
                      {req.date} {req.startTime}
                    </span>
                  </div>
                </div>
              </div>
              <span className="text-on-surface-variant text-[10px] font-bold opacity-60">{formatRelativeTime(req.createdAt)}</span>
            </div>
            
            <div className="bg-surface-container-low/50 p-4 rounded-2xl mb-6">
              <p className="text-on-surface font-bold leading-relaxed text-sm">
                <span className="text-primary mr-2">#{req.sport}#</span>
                {req.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleMatch(req.id)}
                disabled={matchedId === req.id}
                className={`flex-1 py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all ${
                  matchedId === req.id ? 'bg-green-500 text-white shadow-green-500/20' : 'kinetic-gradient text-white shadow-primary/10'
                }`}
              >
                {matchedId === req.id ? (
                  <>已发送请求 <CheckCircle2 size={18} /></>
                ) : (
                  <>匹配结对 <Bolt size={18} fill="currentColor" /></>
                )}
              </button>
              <button 
                onClick={() => showToast('私信功能开发中')}
                className="bg-surface-container-highest/30 text-on-surface p-4 rounded-2xl active:scale-90 transition-transform"
              >
                <MessageCircle size={20} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <Modal 
        isOpen={isPostModalOpen} 
        onClose={() => setIsPostModalOpen(false)} 
        title="发布搭子需求"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">选择运动</label>
            <div className="grid grid-cols-3 gap-2">
              {['网球', '高尔夫', '羽毛球', '篮球', '足球', '游泳'].map(s => (
                <button key={s} className="bg-surface-container py-3 rounded-xl text-sm font-bold active:bg-primary active:text-white transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">需求描述</label>
            <textarea 
              placeholder="想找什么样的搭子？(例如：底线对拉、3v3缺一、新手互助...)"
              className="w-full bg-surface-container rounded-2xl p-4 text-sm font-medium h-32 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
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
