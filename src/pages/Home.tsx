import { Fragment, useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Booking, PageId, VenueZone } from '../types';
import { RANK_TIERS } from '../types';
import { Modal } from '../components/Modal';
import { CoachCard } from '../components/CoachCard';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';
import { mockVenueZones, HOME_ANNOUNCEMENTS, mockCoaches } from '../data';

interface HomeProps {
  onNavigate: (page: PageId) => void;
  onSelectCoach: (coachId: string) => void;
}

function getNextUpcomingBooking(bookings: Booking[]): Booking | undefined {
  const now = Date.now();
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'pending')
    .map((b) => ({
      b,
      t: new Date(`${b.date}T${b.startTime}:00`).getTime(),
    }))
    .filter(({ t }) => t > now)
    .sort((a, c) => a.t - c.t);
  return upcoming[0]?.b;
}

function zoneHeatBg(status: VenueZone['status']) {
  if (status === 'free') return 'bg-surface-container-high';
  if (status === 'moderate') return 'bg-primary/5';
  return 'bg-primary-container';
}

function zoneHeatGlow(status: VenueZone['status']) {
  if (status === 'free') return 'bg-outline-variant';
  if (status === 'moderate') return 'bg-secondary-fixed';
  return 'bg-primary';
}

function zoneTextColor(status: VenueZone['status']) {
  if (status === 'busy') return 'text-on-primary-container';
  return 'text-on-background';
}

function zoneCapacityLabel(zone: VenueZone) {
  const pct = Math.round((zone.currentCount / zone.capacity) * 100);
  if (zone.status === 'free') return `空闲 ${zone.capacity - zone.currentCount} 场地`;
  return `满载率 ${pct}%`;
}

const QUICK_ACTIONS = [
  { icon: 'account_balance_wallet', label: '充值', page: 'recharge' as PageId },
  { icon: 'qr_code_scanner', label: '扫码进场', page: 'checkin' as PageId },
  { icon: 'card_membership', label: '月卡购买', page: 'recharge' as PageId },
] as const;

export const Home = ({ onNavigate, onSelectCoach }: HomeProps) => {
  const { state } = useApp();
  const { showToast } = useToast();
  const { user, activeBookings } = state;

  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [courseStatus, setCourseStatus] = useState<'active' | 'none'>('active');
  const [zoneModal, setZoneModal] = useState<VenueZone | null>(null);

  const isGuestUser = user.cardType === '游客';
  /** 游客与体验卡用户显示轻量注册/开卡引导；正式卡种不展示 */
  const showRegisterStrip = isGuestUser || user.cardType === '体验卡';

  const totalPeople = useMemo(
    () => mockVenueZones.reduce((s, z) => s + z.currentCount, 0),
    [],
  );

  const currentRankTier = useMemo(
    () => RANK_TIERS.find((t) => t.rank === user.rank),
    [user.rank],
  );

  const nextBooking = useMemo(
    () => getNextUpcomingBooking(activeBookings),
    [activeBookings],
  );

  const [countdown, setCountdown] = useState('');
  useEffect(() => {
    if (!nextBooking) {
      setCountdown('');
      return;
    }
    const target = new Date(`${nextBooking.date}T${nextBooking.startTime}:00`).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown('即将开始');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${h}小时${m}分${s}秒`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [nextBooking]);

  const openCoachById = (coachId: string) => {
    const coach = mockCoaches.find((x) => x.id === coachId);
    if (coach) {
      onSelectCoach(coach.id);
      setZoneModal(null);
    }
  };

  const zonesPreview = mockVenueZones.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* ── Scrolling Bulletin Bar ── */}
      <section className="bg-surface-container-lowest rounded-xl overflow-hidden py-3 px-1">
        <div className="flex items-center gap-3">
          <div className="bg-primary px-3 py-1 rounded-lg shrink-0">
            <span className="text-[10px] font-headline font-bold text-on-primary tracking-widest uppercase">
              Live News
            </span>
          </div>
          <div className="overflow-hidden relative flex-1">
            <div className="marquee flex gap-8 items-center text-sm font-semibold text-on-surface-variant">
              {[...HOME_ANNOUNCEMENTS, ...HOME_ANNOUNCEMENTS].map((text, i) => (
                <span key={`${text}-${i}`} className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-primary">●</span> {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Venue Heatmap（与 home_updated 顺序一致：热力图在 Bento 前）── */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-black font-headline tracking-tight text-on-background">
              场馆实时热力图
            </h2>
            <p className="text-primary font-bold text-sm">当前店内: {totalPeople} 人</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('venue-map')}
            className="text-primary text-sm font-bold flex items-center gap-1"
          >
            全部视角
            <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
          </button>
        </div>

        <div className="relative bg-surface-container-low rounded-[2rem] p-4 h-[380px] overflow-hidden flex flex-col gap-4">
          <div className="relative flex-1 min-h-0 bg-surface-container-lowest rounded-[1.5rem] p-4 grid grid-cols-2 auto-rows-fr gap-3">
            {zonesPreview.map((zone, idx) => {
              const isWide = idx === zonesPreview.length - 1 && zonesPreview.length % 2 === 1;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setZoneModal(zone)}
                  className={`${zoneHeatBg(zone.status)} rounded-2xl p-3 relative flex flex-col justify-between overflow-hidden text-left min-h-[90px] active:scale-[0.97] transition-transform ${isWide ? 'col-span-2' : ''}`}
                >
                  <div className="absolute inset-0 opacity-15 pointer-events-none">
                    <div className={`w-24 h-24 ${zoneHeatGlow(zone.status)} rounded-full blur-3xl -top-4 -right-4 absolute`} />
                  </div>
                  <span className="text-xs font-black font-headline relative">{zone.name}</span>
                  <div className="relative">
                    <span className={`text-xl font-black ${zoneTextColor(zone.status)}`}>
                      {zone.currentCount}
                    </span>
                    <span className="text-[10px] text-on-surface-variant block">
                      {zoneCapacityLabel(zone)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex justify-around text-[10px] font-bold text-on-surface-variant bg-surface-container-lowest/50 backdrop-blur-md rounded-full py-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary" /> 极度拥挤
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary-fixed" /> 舒适
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-outline-variant" /> 空闲
            </div>
          </div>
        </div>
      </section>

      {/* ── Bento Stats Cards ── */}
      <section className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('honor-wall')}
          className="bg-surface-container-lowest rounded-3xl p-5 flex flex-col justify-between min-h-[140px] relative overflow-hidden active:scale-[0.97] transition-transform text-left"
          style={{ boxShadow: '0 12px 32px rgba(37, 47, 61, 0.06)' }}
        >
          <span className="material-symbols-outlined text-primary text-3xl">emoji_events</span>
          <div>
            <p className="text-xs font-bold text-on-surface-variant">我的段位</p>
            <p className="text-xl font-black font-headline">{user.rank}</p>
            <p className="text-[10px] text-primary font-bold mt-0.5">
              {currentRankTier?.tier} · 战力 {user.battlePoints}
            </p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-[0.08] pointer-events-none">
            <span
              className="material-symbols-outlined text-8xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              stars
            </span>
          </div>
        </button>

        <div
          className="bg-surface-container-lowest rounded-3xl p-5 flex flex-col justify-between min-h-[140px] relative overflow-hidden"
          style={{ boxShadow: '0 12px 32px rgba(37, 47, 61, 0.06)' }}
        >
          <span className="material-symbols-outlined text-tertiary text-3xl">local_fire_department</span>
          <div>
            <p className="text-xs font-bold text-on-surface-variant">今日消耗</p>
            <p className="text-xl font-black font-headline">842 kcal</p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-[0.08] pointer-events-none">
            <span
              className="material-symbols-outlined text-8xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              fitness_center
            </span>
          </div>
        </div>
      </section>

      {/* ── 轻量注册引导：游客与体验卡；对齐 stitch 主内容后再放引导区 ── */}
      <AnimatePresence>
        {showRegisterStrip && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-surface-container-lowest rounded-3xl p-5 space-y-4"
            style={{ boxShadow: '0 12px 32px rgba(37, 47, 61, 0.06)' }}
          >
            <div>
              <p className="text-base font-black font-headline text-on-background">
                {isGuestUser ? '注册成为会员' : '升级正式会员'}
              </p>
              <p className="text-xs text-on-surface-variant font-medium mt-1">
                {isGuestUser
                  ? '当前为游客模式：首页、教练等内容已与会员一致可浏览。注册后可领体验卡并解锁预约、扫码进场等完整权益。'
                  : '开通计时/月卡/年卡，解锁预约教练、扫码进场等完整权益。'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recharge')}
              className="w-full kinetic-gradient text-white py-4 rounded-2xl font-black text-sm shadow-lg shadow-primary/25 active:scale-[0.98] transition-transform"
            >
              {isGuestUser ? '去注册 / 开卡' : '去开通会员'}
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ── Quick Actions Row ── */}
      <section className="flex justify-around px-2">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => onNavigate(action.page)}
            className="flex flex-col items-center gap-2 active:scale-90 transition-transform"
          >
            <div className="w-14 h-14 kinetic-gradient rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                {action.icon}
              </span>
            </div>
            <span className="text-[11px] font-bold text-on-surface-variant">{action.label}</span>
          </button>
        ))}
      </section>

      {/* ── In-Progress Course Banner ── */}
      {courseStatus === 'active' && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-on-background text-white rounded-3xl p-5 shadow-2xl flex items-center justify-between border-l-4 border-primary"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                timer
              </span>
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-outline-variant uppercase tracking-[0.2em]">
                进行中课程
              </h4>
              <p className="text-lg font-black font-headline">已上课 45:12</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate('checkin')}
              className="bg-white/10 text-white px-4 py-2.5 rounded-xl text-xs font-black active:scale-90 transition-transform"
            >
              详情
            </button>
            <button
              type="button"
              onClick={() => setIsFinishModalOpen(true)}
              className="bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-black active:scale-90 transition-transform"
            >
              结课
            </button>
          </div>
        </motion.div>
      )}

      {/* ── Floating Booking Bar ── */}
      <div className="fixed bottom-28 left-4 right-4 z-40">
        {nextBooking ? (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-on-background text-white rounded-3xl p-4 flex items-center justify-between border-l-4 border-primary"
            style={{ boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                  timer
                </span>
              </div>
              <div className="min-w-0">
                <h4 className="text-[10px] font-bold text-outline-variant uppercase tracking-widest">
                  我的预约
                </h4>
                <p className="font-black font-headline truncate">
                  {nextBooking.sport} · {nextBooking.coachName}
                </p>
                <p className="text-xs text-primary-container font-bold mt-0.5">
                  {nextBooking.date} {nextBooking.startTime} · {countdown || '即将开始'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('booking-history')}
              className="shrink-0 bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold active:scale-90 transition-transform"
            >
              详情
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-panel rounded-3xl p-4 flex items-center justify-between border border-outline/10"
            style={{ boxShadow: '0 12px 32px rgba(37, 47, 61, 0.06)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-surface-container rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">
                  event_available
                </span>
              </div>
              <p className="text-sm font-bold text-on-surface-variant">
                今天还没安排，去约一场？
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('coach')}
              className="shrink-0 kinetic-gradient text-white px-5 py-2.5 rounded-xl text-sm font-black active:scale-90 transition-transform"
            >
              去找教练
            </button>
          </motion.div>
        )}
      </div>

      {/* ── Zone Coach Modal ── */}
      <Modal
        isOpen={!!zoneModal}
        onClose={() => setZoneModal(null)}
        title={zoneModal ? `${zoneModal.name} · 在岗教练` : ''}
      >
        {zoneModal && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">
            <p className="text-sm text-on-surface-variant font-medium">
              当前场地 {zoneModal.currentCount}/{zoneModal.capacity} 人 · 场租约 ¥
              {zoneModal.pricePerHour}/h
            </p>
            <div className="grid grid-cols-2 gap-3">
              {zoneModal.coaches.map((c) => {
                const full = mockCoaches.find((x) => x.id === c.id);
                if (!full) return null;
                return (
                  <Fragment key={c.id}>
                    <CoachCard
                      compact
                      coach={full}
                      onClick={() => openCoachById(c.id)}
                    />
                  </Fragment>
                );
              })}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Finish Course Modal ── */}
      <Modal
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        title="确认结束课程"
      >
        <div className="space-y-8 text-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
          <div className="space-y-2">
            <p className="text-lg font-black font-headline">本次课程时长 1.5 小时</p>
            <p className="text-sm text-on-surface-variant font-medium">
              确认结束后，系统将自动结算课时费并增加战力积分。
            </p>
          </div>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setIsFinishModalOpen(false)}
              className="flex-1 py-4 bg-surface-container rounded-2xl font-black text-sm active:scale-95 transition-transform"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                setCourseStatus('none');
                setIsFinishModalOpen(false);
                showToast('结课成功！战力 +20');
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
