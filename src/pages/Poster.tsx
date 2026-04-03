import { motion } from 'motion/react';
import { useToast } from '../components/toast-context';
import { Download, Share2, QrCode, Zap, Trophy, Flame, Bolt } from 'lucide-react';

interface PosterPageProps {
  onBack: () => void;
}

export const PosterPage = ({ onBack }: PosterPageProps) => {
  const { showToast } = useToast();
  return (
    <div className="h-full flex flex-col bg-surface-container-low p-6 gap-6">
      {/* 海报预览区域 */}
      <div className="flex-1 bg-white rounded-[3rem] shadow-2xl overflow-hidden relative border-4 border-white">
        {/* 背景装饰 */}
        <div className="absolute inset-0 kinetic-gradient opacity-10"></div>
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
        
        <div className="relative h-full flex flex-col p-8 gap-8">
          {/* 头部：品牌与日期 */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 kinetic-gradient rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Zap size={28} fill="currentColor" />
              </div>
              <div>
                <h2 className="text-xl font-black font-headline tracking-tighter">OCTOPUS BALL</h2>
                <p className="text-[10px] font-black text-primary uppercase tracking-widest">March 2024 Report</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black font-headline italic text-on-background opacity-10">#03</p>
            </div>
          </div>

          {/* 用户信息 */}
          <div className="flex items-center gap-5">
            <img 
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop" 
              alt="Avatar" 
              className="w-20 h-20 rounded-[2rem] object-cover border-4 border-primary/10" 
              referrerPolicy="no-referrer" 
              loading="lazy"
            />
            <div>
              <h3 className="text-2xl font-black font-headline italic">李波波</h3>
              <p className="text-primary font-black text-sm uppercase tracking-widest">黄金八爪鱼 · 竞技精英</p>
            </div>
          </div>

          {/* 数据大屏 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low/50 p-6 rounded-[2rem] space-y-2">
              <Trophy size={24} className="text-primary" />
              <p className="text-[10px] font-black opacity-60 uppercase">月运动时长</p>
              <p className="text-3xl font-black font-headline italic">64.5<span className="text-xs not-italic ml-1">H</span></p>
            </div>
            <div className="bg-surface-container-low/50 p-6 rounded-[2rem] space-y-2">
              <Flame size={24} className="text-orange-500" />
              <p className="text-[10px] font-black opacity-60 uppercase">消耗卡路里</p>
              <p className="text-3xl font-black font-headline italic">12.8<span className="text-xs not-italic ml-1">K</span></p>
            </div>
            <div className="bg-surface-container-low/50 p-6 rounded-[2rem] space-y-2">
              <Bolt size={24} className="text-blue-500" />
              <p className="text-[10px] font-black opacity-60 uppercase">结识教练</p>
              <p className="text-3xl font-black font-headline italic">12<span className="text-xs not-italic ml-1">位</span></p>
            </div>
            <div className="bg-on-background p-6 rounded-[2rem] space-y-2 text-white">
              <Zap size={24} className="text-primary" />
              <p className="text-[10px] font-black opacity-60 uppercase">当前战力</p>
              <p className="text-3xl font-black font-headline italic">8420</p>
            </div>
          </div>

          {/* 底部：二维码与引流 */}
          <div className="mt-auto flex items-end justify-between">
            <div className="space-y-2">
              <p className="text-sm font-black leading-tight">在章鱼波波，<br/>遇见更强的自己。</p>
              <p className="text-[10px] font-bold text-on-surface-variant opacity-60">扫码加入八爪鱼球社</p>
            </div>
            <div className="bg-white p-2 rounded-2xl shadow-xl border border-outline/5">
              <QrCode size={64} className="text-on-background" />
            </div>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-4">
        <button 
          onClick={() => showToast('海报已保存至相册')}
          className="flex-1 bg-white text-on-surface py-5 rounded-[2rem] font-black text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform"
        >
          <Download size={20} /> 保存相册
        </button>
        <button 
          onClick={() => showToast('分享功能开发中...')}
          className="flex-1 bg-primary text-white py-5 rounded-[2rem] font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-transform"
        >
          <Share2 size={20} /> 分享好友
        </button>
      </div>

      <button 
        onClick={onBack}
        className="py-4 text-on-surface-variant text-xs font-black uppercase tracking-widest active:opacity-60"
      >
        返回
      </button>
    </div>
  );
};
