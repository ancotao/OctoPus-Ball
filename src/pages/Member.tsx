import { useState } from 'react';
import { motion } from 'motion/react';
import type { PageId, UserProfile } from '../types';
import { Modal } from '../components/Modal';
import { RankBadge } from '../components/RankBadge';

interface MemberPageProps {
  user: UserProfile;
  onNavigate: (page: PageId) => void;
}

function MIcon({ name, className, fill }: { name: string; className?: string; fill?: boolean }) {
  return (
    <span
      className={`material-symbols-outlined ${className ?? ''}`}
      style={fill ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}

export const MemberPage = ({ user, onNavigate }: MemberPageProps) => {
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const isGuest = user.cardType === '游客';
  const isTrialCard = user.cardType === '体验卡';

  const menuItems: {
    icon: string;
    iconBg: string;
    iconColor: string;
    title: string;
    desc: string;
    page: PageId;
    show?: boolean;
  }[] = [
    {
      icon: 'terminal',
      iconBg: 'bg-primary',
      iconColor: 'text-on-primary',
      title: '教练控制台',
      desc: '管理学员及排课计划',
      page: 'checkin',
      show: user.isCoach,
    },
    {
      icon: 'workspace_premium',
      iconBg: 'bg-[#006575]',
      iconColor: 'text-white',
      title: '荣誉墙',
      desc: `已获得 ${user.badgeCount} 枚运动勋章`,
      page: 'honor-wall',
    },
    {
      icon: 'calendar_month',
      iconBg: 'bg-[#006946]',
      iconColor: 'text-white',
      title: '我的预约',
      desc: '查看即将开始的课程',
      page: 'booking-history',
    },
    {
      icon: 'credit_card',
      iconBg: 'bg-[#005c2c]',
      iconColor: 'text-white',
      title: '副卡管理',
      desc: `已赠出 ${user.subCards.length} 张副卡`,
      page: 'sub-card',
    },
    {
      icon: 'payments',
      iconBg: 'bg-[#5827a0]',
      iconColor: 'text-white',
      title: '充值 / 月卡年卡',
      desc: '钱包充值与会员卡购买',
      page: 'recharge',
    },
    {
      icon: 'badge',
      iconBg: 'bg-[#006575]',
      iconColor: 'text-white',
      title: '申请入驻教练',
      desc: '提交认证，开启教练之路',
      page: 'coach-apply',
      show: !user.isCoach,
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* ── 会员卡片 ── */}
      <section className="relative">
        <div className="bg-primary rounded-[2rem] p-8 text-on-primary overflow-hidden relative shadow-2xl shadow-primary/20">
          <div className="absolute -right-10 -top-10 opacity-10">
            <MIcon name="sports_tennis" className="text-[240px]" />
          </div>

          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex justify-between items-start">
              <div className="flex gap-4 items-center">
                <div className="w-20 h-20 rounded-full border-2 border-primary-container p-1 overflow-hidden bg-white">
                  <img
                    src={user.avatar}
                    alt="Avatar"
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-headline font-bold">{user.name}</h2>
                  <div className="flex flex-wrap gap-2 items-center mt-1">
                    <span className="bg-primary-container/20 text-primary-container text-xs font-bold px-3 py-1 rounded-full">
                      {user.cardType === '游客' ? '游客模式 · 未注册' : `${user.cardType}会员`}
                    </span>
                    <RankBadge rank={user.rank} small />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('recharge')}
                className="text-right cursor-pointer active:scale-95 transition-transform"
              >
                <p className="text-on-primary/60 text-[10px] font-bold uppercase tracking-widest mb-1">
                  Venue Balance
                </p>
                <p className="text-3xl font-headline font-black">
                  ¥{user.balance.toLocaleString()}
                </p>
              </button>
            </div>

            <div className="flex justify-between items-end mt-4">
              <div className="space-y-1">
                <p className="text-on-primary/60 text-xs">会员编号: #{user.id}</p>
                {user.cardExpiry && (
                  <p className="text-on-primary/60 text-xs">有效期至: {user.cardExpiry}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="bg-white text-primary px-4 py-2 rounded-xl font-bold flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
              >
                <MIcon name="qr_code_2" className="text-sm" />
                <span>出示会员码</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 游客：引导注册（浏览已与会员一致） ── */}
      {isGuest && (
        <section className="bg-surface-container-lowest rounded-3xl p-6 border border-primary/10">
          <h3 className="font-bold text-on-background mb-2">注册后解锁完整权益</h3>
          <p className="text-xs text-on-surface-variant mb-4">
            充值开卡或领取体验卡后，即可预约教练、扫码进场及使用副卡等功能。
          </p>
          <button
            type="button"
            onClick={() => onNavigate('recharge')}
            className="w-full kinetic-gradient text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            去注册 / 开卡
          </button>
        </section>
      )}

      {/* ── 体验卡用户升级模块 ── */}
      {isTrialCard && (
        <section className="bg-surface-container-lowest rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-5">
            <MIcon name="star" className="text-[120px] text-primary" fill />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <MIcon name="upgrade" className="text-primary text-xl" />
              <h3 className="font-bold text-on-background">升级正式会员</h3>
            </div>
            <p className="text-xs text-on-surface-variant mb-4">
              解锁无限预约、优先选课、副卡赠送等全部权益，月卡低至 ¥299/月
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => onNavigate('recharge')}
                className="bg-primary text-on-primary text-sm font-bold px-5 py-2.5 rounded-xl active:scale-95 transition-transform"
              >
                开通月卡
              </button>
              <button
                type="button"
                onClick={() => onNavigate('recharge')}
                className="bg-primary-container text-on-primary-container text-sm font-bold px-5 py-2.5 rounded-xl active:scale-95 transition-transform"
              >
                开通年卡
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Bento 数据面板 ── */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest rounded-3xl p-6 flex flex-col justify-between h-44">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-surface-container-low rounded-xl">
              <MIcon name="menu_book" className="text-primary" />
            </div>
            <span className="text-xs text-on-surface-variant font-bold">累计学习</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-headline font-black text-on-background">
                {user.learningHours}
              </span>
              <span className="text-sm font-bold text-on-surface-variant">小时</span>
            </div>
            <div className="mt-2 w-full h-1 bg-surface-container rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((user.learningHours / 200) * 100, 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl p-6 flex flex-col justify-between h-44">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-surface-container-low rounded-xl">
              <MIcon name="face_retouching_natural" className="text-primary" />
            </div>
            <span className="text-xs text-on-surface-variant font-bold">运动打卡</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-headline font-black text-on-background">
                {user.totalHours}
              </span>
              <span className="text-sm font-bold text-on-surface-variant">小时</span>
            </div>
            <p className="text-[10px] text-on-secondary-container mt-2 font-semibold">
              人脸识别记录统计
            </p>
          </div>
        </div>
      </section>

      {/* ── 功能入口列表 ── */}
      <section className="space-y-3">
        {menuItems
          .filter((item) => item.show !== false)
          .map((item) => (
            <button
              key={item.page + item.title}
              type="button"
              onClick={() => onNavigate(item.page)}
              className="w-full bg-surface-container-low p-5 rounded-2xl flex items-center justify-between group active:bg-surface-container transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center`}
                >
                  <MIcon name={item.icon} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-on-background">{item.title}</h3>
                  <p className="text-xs text-on-surface-variant">{item.desc}</p>
                </div>
              </div>
              <MIcon
                name="chevron_right"
                className="text-outline-variant group-hover:translate-x-1 transition-transform"
              />
            </button>
          ))}
      </section>

      {/* ── 会员码弹窗 ── */}
      <Modal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title="会员通行码"
      >
        <div className="flex flex-col items-center gap-8 py-4">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border-4 border-primary/10">
            <div className="w-64 h-64 bg-surface-container rounded-3xl flex items-center justify-center relative overflow-hidden">
              <MIcon name="qr_code_2" className="text-[200px] text-on-background opacity-20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-white rounded-2xl shadow-inner flex items-center justify-center">
                  <div className="w-40 h-40 bg-on-background rounded-xl" />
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
            <p className="text-xs text-on-surface-variant font-bold">
              每 30 秒自动刷新，请勿截图分享
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
