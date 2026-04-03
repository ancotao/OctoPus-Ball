import { motion } from 'motion/react';
import { QrCode, Timer, Bolt, Star, CheckCircle2, X, Play, Smartphone } from 'lucide-react';
import { useState } from 'react';

interface CheckinPageProps {
  isCoach: boolean;
  onClose: () => void;
}

export const CheckinPage = ({ isCoach, onClose }: CheckinPageProps) => {
  const [status, setStatus] = useState<'idle' | 'started' | 'finished'>('idle');

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-10">
        {isCoach ? (
          // 教练端视图
          <div className="w-full space-y-12 text-center">
            <div className="space-y-2">
              <h2 className="text-4xl font-black font-headline tracking-tighter italic">COACH CONSOLE</h2>
              <p className="text-on-surface-variant font-bold text-sm">今日驻馆时长: 4.5h | 预计收入: ¥1,280</p>
            </div>

            {status === 'idle' ? (
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => setStatus('started')}
                className="w-64 h-64 kinetic-gradient rounded-[3rem] shadow-[0_20px_80px_rgba(0,106,52,0.3)] flex flex-col items-center justify-center text-white gap-4 mx-auto"
              >
                <QrCode size={80} strokeWidth={1.5} />
                <span className="text-xl font-black font-headline uppercase tracking-widest">生成核销码</span>
              </motion.button>
            ) : status === 'started' ? (
              <div className="space-y-8">
                <div className="bg-white p-8 rounded-[3rem] shadow-2xl inline-block relative">
                  <QrCode size={200} className="text-on-background" />
                  <div className="absolute inset-0 border-8 border-primary/20 rounded-[3rem] animate-pulse"></div>
                </div>
                <div className="space-y-4">
                  <p className="text-primary font-black text-lg animate-pulse">● 课程进行中...</p>
                  <button 
                    onClick={() => setStatus('finished')}
                    className="bg-error text-white px-10 py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-error/20 active:scale-95 transition-transform"
                  >
                    一键结束课程
                  </button>
                </div>
              </div>
            ) : (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-6"
              >
                <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                  <CheckCircle2 size={64} />
                </div>
                <h3 className="text-2xl font-black font-headline">本次授课已结束</h3>
                <p className="text-on-surface-variant font-bold">战力积分已发放至学员账户</p>
                <button onClick={onClose} className="bg-on-background text-white px-8 py-4 rounded-2xl font-black">返回工作台</button>
              </motion.div>
            )}
          </div>
        ) : (
          // 学员端视图
          <div className="w-full space-y-12 text-center">
            <div className="space-y-2">
              <h2 className="text-4xl font-black font-headline tracking-tighter italic">MEMBER SCAN</h2>
              <p className="text-on-surface-variant font-bold text-sm">请向教练出示二维码或扫描教练码</p>
            </div>

            <div className="bg-white p-10 rounded-[4rem] shadow-2xl relative group">
              <QrCode size={240} className="text-on-background" />
              <div className="absolute inset-0 flex items-center justify-center bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-[4rem]">
                <div className="text-center space-y-4">
                  <Smartphone size={48} className="mx-auto text-primary" />
                  <p className="font-black text-primary">点击扫描教练码</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-surface-container-low p-4 rounded-3xl">
                <Timer size={24} className="mx-auto text-primary mb-2" />
                <p className="text-[10px] font-black opacity-60">学习时长</p>
                <p className="font-black text-lg italic">1.5h</p>
              </div>
              <div className="bg-surface-container-low p-4 rounded-3xl">
                <Bolt size={24} className="mx-auto text-orange-500 mb-2" />
                <p className="text-[10px] font-black opacity-60">预计积分</p>
                <p className="font-black text-lg italic">+450</p>
              </div>
              <div className="bg-surface-container-low p-4 rounded-3xl">
                <Star size={24} className="mx-auto text-yellow-500 mb-2" />
                <p className="text-[10px] font-black opacity-60">当前段位</p>
                <p className="font-black text-lg italic">黄金</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-8">
        <button 
          onClick={onClose}
          className="w-full py-5 bg-surface-container-highest text-on-surface font-black rounded-[2rem] active:scale-95 transition-transform"
        >
          关闭
        </button>
      </div>
    </div>
  );
};
