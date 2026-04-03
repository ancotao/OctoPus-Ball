import { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Flame, Timer, ChevronRight, MapPin, CheckCircle2 } from 'lucide-react';
import { PageId } from '../types';
import { Modal } from '../components/Modal';

interface HomeProps {
  onNavigate: (page: PageId) => void;
}

export const Home = ({ onNavigate }: HomeProps) => {
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [courseStatus, setCourseStatus] = useState<'active' | 'none'>('active');

  return (
    <div className="space-y-6 pb-24">
      {/* 顶部公告区 */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 overflow-hidden">
        <div className="marquee gap-8">
          <span className="text-xs font-bold text-primary flex items-center gap-2">
            <Trophy size={14} /> 恭喜张教练晋升为至尊星耀教头！
          </span>
          <span className="text-xs font-bold text-primary flex items-center gap-2">
            <Trophy size={14} /> 荣耀章鱼王：王小明今日战力值突破 9999！
          </span>
          {/* Duplicate for seamless loop */}
          <span className="text-xs font-bold text-primary flex items-center gap-2">
            <Trophy size={14} /> 恭喜张教练晋升为至尊星耀教头！
          </span>
          <span className="text-xs font-bold text-primary flex items-center gap-2">
            <Trophy size={14} /> 荣耀章鱼王：王小明今日战力值突破 9999！
          </span>
        </div>
      </div>

      {/* 中部实况互动区 */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-black font-headline tracking-tight">场馆实时热力</h2>
            <p className="text-primary font-bold text-sm">当前总人数: 158 人</p>
          </div>
          <button 
            onClick={() => onNavigate('venue-map')}
            className="text-primary text-sm font-bold flex items-center gap-1"
          >
            查看地图 <ChevronRight size={16} />
          </button>
        </div>
        
        <div className="bg-surface-container-low rounded-[2.5rem] p-5 h-[320px] relative shadow-inner">
          <div className="grid grid-cols-2 grid-rows-3 gap-4 h-full">
            <div 
              onClick={() => onNavigate('venue-map')}
              className="bg-primary/10 border-2 border-primary/20 rounded-3xl p-4 flex flex-col justify-between active:scale-95 transition-transform cursor-pointer"
            >
              <span className="text-xs font-black font-headline">篮球区</span>
              <div>
                <span className="text-2xl font-black text-primary">42</span>
                <span className="text-[10px] text-on-surface-variant font-bold block">热度 84%</span>
              </div>
            </div>
            <div 
              onClick={() => onNavigate('venue-map')}
              className="row-span-2 bg-white rounded-3xl p-4 flex flex-col justify-between shadow-sm active:scale-95 transition-transform cursor-pointer"
            >
              <span className="text-xs font-black font-headline">羽毛球 A 场</span>
              <div>
                <span className="text-2xl font-black text-on-background">18</span>
                <span className="text-[10px] text-on-surface-variant font-bold block">空闲 2 场地</span>
              </div>
            </div>
            <div 
              onClick={() => onNavigate('venue-map')}
              className="bg-white rounded-3xl p-4 flex flex-col justify-between shadow-sm active:scale-95 transition-transform cursor-pointer"
            >
              <span className="text-xs font-black font-headline">网球区</span>
              <div>
                <span className="text-2xl font-black text-on-background">26</span>
                <span className="text-[10px] text-on-surface-variant font-bold block">热度 52%</span>
              </div>
            </div>
            <div 
              onClick={() => onNavigate('venue-map')}
              className="col-span-2 bg-primary-container rounded-3xl p-5 flex justify-between items-center active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div>
                <span className="text-xs font-black font-headline block">高尔夫练习区</span>
                <span className="text-2xl font-black text-on-primary-container">12</span>
              </div>
              <div className="flex gap-1.5 items-end h-10">
                {[4, 8, 6, 10, 5].map((h, i) => (
                  <div key={i} className={`w-2 rounded-full ${i === 3 ? 'bg-primary h-full' : 'bg-primary/20 h-' + h}`}></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 数据概览 */}
      <section className="grid grid-cols-2 gap-4">
        <div 
          onClick={() => onNavigate('honor-wall')}
          className="bg-white rounded-[2rem] p-6 flex flex-col justify-between min-h-[150px] shadow-sm active:scale-95 transition-transform"
        >
          <Trophy className="text-primary" size={36} />
          <div>
            <p className="text-xs font-bold text-on-surface-variant">当前段位</p>
            <p className="text-xl font-black font-headline">黄金八爪鱼</p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] p-6 flex flex-col justify-between min-h-[150px] shadow-sm">
          <Flame className="text-orange-500" size={36} />
          <div>
            <p className="text-xs font-bold text-on-surface-variant">今日消耗</p>
            <p className="text-xl font-black font-headline">842 kcal</p>
          </div>
        </div>
      </section>

      {/* 底部悬浮窗：我的预约 / 进行中课程 */}
      {courseStatus === 'active' && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-on-background text-white rounded-[2rem] p-5 shadow-2xl flex items-center justify-between border-l-[6px] border-primary"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Timer size={28} />
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-outline-variant uppercase tracking-[0.2em]">进行中课程</h4>
              <p className="text-lg font-black font-headline">已上课 45:12</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => onNavigate('checkin')}
              className="bg-white/10 text-white px-4 py-3 rounded-2xl text-xs font-black active:scale-90 transition-transform"
            >
              详情
            </button>
            <button 
              onClick={() => setIsFinishModalOpen(true)}
              className="bg-primary text-white px-4 py-3 rounded-2xl text-xs font-black active:scale-90 transition-transform"
            >
              结课
            </button>
          </div>
        </motion.div>
      )}

      <Modal 
        isOpen={isFinishModalOpen} 
        onClose={() => setIsFinishModalOpen(false)} 
        title="确认结束课程"
      >
        <div className="space-y-8 text-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
            <CheckCircle2 size={48} />
          </div>
          <div className="space-y-2">
            <p className="text-lg font-black font-headline">本次课程时长 1.5 小时</p>
            <p className="text-sm text-on-surface-variant font-medium">确认结束后，系统将自动结算课时费并增加战力积分。</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setIsFinishModalOpen(false)}
              className="flex-1 py-4 bg-surface-container rounded-2xl font-black text-sm active:scale-95 transition-transform"
            >
              取消
            </button>
            <button 
              onClick={() => {
                setCourseStatus('none');
                setIsFinishModalOpen(false);
                alert('结课成功！战力 +450');
              }}
              className="flex-1 py-4 bg-primary text-white rounded-2xl font-black text-sm active:scale-95 transition-transform shadow-lg shadow-primary/20"
            >
              确认结课
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
