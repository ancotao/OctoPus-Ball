import { useState } from 'react';
import { motion } from 'motion/react';
import { QrCode, LayoutDashboard, Award, Calendar, ChevronRight, Zap, Timer, Bolt, CreditCard, Wallet } from 'lucide-react';
import { PageId, UserProfile } from '../types';
import { Modal } from '../components/Modal';

interface MemberPageProps {
  user: UserProfile;
  onNavigate: (page: PageId) => void;
}

export const MemberPage = ({ user, onNavigate }: MemberPageProps) => {
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);

  return (
    <div className="space-y-8 pb-24">
      {/* 会员卡片 */}
      <div className="kinetic-gradient rounded-[2.5rem] p-8 text-white overflow-hidden relative shadow-2xl shadow-primary/20">
        <div className="absolute -right-12 -top-12 opacity-10 rotate-12">
          <Zap size={240} />
        </div>
        <div className="relative z-10 flex flex-col gap-8">
          <div className="flex justify-between items-start">
            <div className="flex gap-5 items-center">
              <div className="w-20 h-20 rounded-3xl border-4 border-white/20 p-1 overflow-hidden bg-white/10 backdrop-blur-md">
                <img 
                  src={user.avatar} 
                  alt="Avatar" 
                  className="w-full h-full object-cover rounded-2xl" 
                  referrerPolicy="no-referrer" 
                />
              </div>
              <div>
                <h2 className="text-2xl font-black font-headline">{user.name}</h2>
                <div className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full inline-block mt-2 uppercase tracking-widest">
                  {user.cardType}会员
                </div>
              </div>
            </div>
            <div 
              onClick={() => setIsRechargeModalOpen(true)}
              className="text-right cursor-pointer active:scale-95 transition-transform"
            >
              <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">账户余额</p>
              <p className="text-3xl font-black font-headline italic">¥{user.balance.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <p className="text-white/60 text-[10px] font-bold">ID: #OPB-8829-01</p>
              <p className="text-white/60 text-[10px] font-bold">RANK: {user.rank}</p>
            </div>
            <button 
              onClick={() => setIsQrModalOpen(true)}
              className="bg-white text-primary px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-xl active:scale-95 transition-transform"
            >
              <QrCode size={18} /> <span>会员码</span>
            </button>
          </div>
        </div>
      </div>

      {/* 数据面板 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-[2rem] p-6 flex flex-col justify-between h-48 shadow-sm border border-outline/5">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary"><Timer size={24} /></div>
            <span className="text-[10px] text-on-surface-variant font-black uppercase tracking-tighter">累计学习</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black font-headline">{user.learningHours}</span>
              <span className="text-xs font-black text-on-surface-variant">H</span>
            </div>
            <div className="mt-3 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '75%' }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] p-6 flex flex-col justify-between h-48 shadow-sm border border-outline/5">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-orange-100 rounded-2xl text-orange-500"><Bolt size={24} /></div>
            <span className="text-[10px] text-on-surface-variant font-black uppercase tracking-tighter">总运动量</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black font-headline">{user.totalHours}</span>
              <span className="text-xs font-black text-on-surface-variant">H</span>
            </div>
            <p className="text-[9px] text-primary mt-3 font-black uppercase tracking-tighter">刷脸识别自动统计</p>
          </div>
        </div>
      </div>

      {/* 功能列表 */}
      <div className="space-y-4">
        {user.isCoach && (
          <button 
            onClick={() => onNavigate('checkin')}
            className="w-full bg-on-background text-white p-6 rounded-3xl flex items-center justify-between group shadow-xl active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                <LayoutDashboard size={28} />
              </div>
              <div className="text-left">
                <h3 className="font-black text-lg">教练控制台</h3>
                <p className="text-xs text-white/50 font-medium">管理学员、排课及收入统计</p>
              </div>
            </div>
            <ChevronRight size={24} className="text-white/30 group-hover:translate-x-1 transition-transform" />
          </button>
        )}

        <button 
          onClick={() => onNavigate('honor-wall')}
          className="w-full bg-white p-6 rounded-3xl flex items-center justify-between group shadow-sm border border-outline/5 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Award size={28} />
            </div>
            <div className="text-left">
              <h3 className="font-black text-lg">个人荣誉墙</h3>
              <p className="text-xs text-on-surface-variant font-medium">查看勋章、特权及晋级之路</p>
            </div>
          </div>
          <ChevronRight size={24} className="text-outline/30 group-hover:translate-x-1 transition-transform" />
        </button>

        <button 
          onClick={() => alert('预约功能开发中...')}
          className="w-full bg-white p-6 rounded-3xl flex items-center justify-between group shadow-sm border border-outline/5 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Calendar size={28} />
            </div>
            <div className="text-left">
              <h3 className="font-black text-lg">我的预约</h3>
              <p className="text-xs text-on-surface-variant font-medium">查看即将开始的课程与场地</p>
            </div>
          </div>
          <ChevronRight size={24} className="text-outline/30 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <Modal 
        isOpen={isQrModalOpen} 
        onClose={() => setIsQrModalOpen(false)} 
        title="会员通行码"
      >
        <div className="flex flex-col items-center gap-8 py-4">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border-4 border-primary/10">
            <div className="w-64 h-64 bg-surface-container rounded-3xl flex items-center justify-center relative overflow-hidden">
              <QrCode size={200} className="text-on-background opacity-20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-white rounded-2xl shadow-inner flex items-center justify-center">
                  <div className="w-40 h-40 bg-on-background rounded-xl"></div>
                </div>
              </div>
              <motion.div 
                animate={{ y: [0, 240, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="absolute top-0 left-0 right-0 h-1 bg-primary shadow-[0_0_15px_rgba(0,106,52,0.8)] z-10"
              />
            </div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-black font-headline">请对准闸机扫描口</p>
            <p className="text-xs text-on-surface-variant font-bold">每 30 秒自动刷新，请勿截图分享</p>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isRechargeModalOpen} 
        onClose={() => setIsRechargeModalOpen(false)} 
        title="账户充值"
      >
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4">
            {[
              { amount: 500, extra: 20 },
              { amount: 1000, extra: 50 },
              { amount: 2000, extra: 150 },
              { amount: 5000, extra: 500 },
            ].map((item) => (
              <button 
                key={item.amount}
                className="bg-white border-2 border-outline/10 p-6 rounded-3xl flex flex-col items-center gap-1 active:border-primary active:bg-primary/5 transition-all"
              >
                <span className="text-2xl font-black font-headline">¥{item.amount}</span>
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">赠送 ¥{item.extra}</span>
              </button>
            ))}
          </div>
          
          <div className="space-y-4">
            <p className="text-xs font-black text-on-surface-variant uppercase tracking-widest">支付方式</p>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-4 bg-surface-container rounded-2xl border-2 border-primary">
                <div className="flex items-center gap-3">
                  <Wallet className="text-primary" />
                  <span className="text-sm font-bold">微信支付</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-surface-container rounded-2xl border-2 border-transparent">
                <div className="flex items-center gap-3">
                  <CreditCard className="text-on-surface-variant" />
                  <span className="text-sm font-bold">银行卡支付</span>
                </div>
              </button>
            </div>
          </div>

          <button 
            onClick={() => {
              alert('支付成功！');
              setIsRechargeModalOpen(false);
            }}
            className="w-full kinetic-gradient text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            立即支付
          </button>
        </div>
      </Modal>
    </div>
  );
};
