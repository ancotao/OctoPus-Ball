import { Fragment, useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Trophy,
  Flame,
  Timer,
  ChevronRight,
  MapPin,
  CheckCircle2,
  Wallet,
  ScanLine,
  CreditCard,
} from 'lucide-react';
import type { Booking, PageId, VenueZone } from '../types';
import { Modal } from '../components/Modal';
import { CoachCard } from '../components/CoachCard';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';
import { mockVenueZones, HOME_ANNOUNCEMENTS, mockCoaches } from '../data';

interface HomeProps {
  onNavigate: (page: PageId) => void;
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

function statusHeatClass(status: VenueZone['status']) {
  if (status === 'free') return 'border-emerald-400/40 bg-emerald-500/10';
  if (status === 'moderate') return 'border-amber-400/40 bg-amber-500/10';
  return 'border-red-400/40 bg-red-500/10';
}

export const Home = ({ onNavigate }: HomeProps) => {
  const { dispatch, state } = useApp();
  const { showToast } = useToast();
  const { user, activeBookings } = state;

  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [courseStatus, setCourseStatus] = useState<'active' | 'none'>('active');
  const [zoneModal, setZoneModal] = useState<VenueZone | null>(null);

  const totalPeople = useMemo(
    () => mockVenueZones.reduce((s, z) => s + z.currentCount, 0),
    [],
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
      dispatch({ type: 'SELECT_COACH', coach });
      dispatch({ type: 'NAVIGATE_TO', page: 'coach-profile' });
      setZoneModal(null);
    }
  };

  const zonesPreview = mockVenueZones.slice(0, 6);

  return (
    <div className="space-y-6 pb-24">
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 overflow-hidden">
        <div className="marquee gap-8">
          {[...HOME_ANNOUNCEMENTS, ...HOME_ANNOUNCEMENTS].map((text, i) => (
            <span
              key={`${text}-${i}`}
              className="text-xs font-bold text-primary flex items-center gap-2 whitespace-nowrap"
            >
              <Trophy size={14} /> {text}
            </span>
          ))}
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-black font-headline tracking-tight">场馆实时热力</h2>
            <p className="text-primary font-bold text-sm">当前总人数: {totalPeople} 人</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('venue-map')}
            className="text-primary text-sm font-bold flex items-center gap-1"
          >
            查看地图 <ChevronRight size={16} />
          </button>
        </div>

        <div className="bg-surface-container-low rounded-[2.5rem] p-5 min-h-[280px] relative shadow-inner">
          <div className="grid grid-cols-2 gap-3 h-full">
            {zonesPreview.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setZoneModal(zone)}
                className={`rounded-3xl p-4 flex flex-col justify-between text-left border-2 active:scale-[0.98] transition-transform ${statusHeatClass(zone.status)}`}
              >
                <span className="text-xs font-black font-headline">{zone.name}</span>
                <div>
                  <span className="text-2xl font-black text-on-background">
                    {zone.currentCount}
                  </span>
                  <span className="text-[10px] text-on-surface-variant font-bold block">
                    / {zone.capacity} 容量
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="flex gap-3 justify-center">
        <button
          type="button"
          onClick={() => onNavigate('recharge')}
          className="flex flex-col items-center gap-2 kinetic-gradient text-white rounded-3xl px-6 py-4 shadow-lg shadow-primary/20 active:scale-95 transition-transform min-w-[88px]"
        >
          <Wallet size={22} />
          <span className="text-[10px] font-black">充值</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('checkin')}
          className="flex flex-col items-center gap-2 bg-white border border-outline/10 rounded-3xl px-6 py-4 shadow-sm active:scale-95 transition-transform min-w-[88px]"
        >
          <ScanLine size={22} className="text-primary" />
          <span className="text-[10px] font-black text-on-surface">扫码进场</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('recharge')}
          className="flex flex-col items-center gap-2 bg-white border border-outline/10 rounded-3xl px-6 py-4 shadow-sm active:scale-95 transition-transform min-w-[88px]"
        >
          <CreditCard size={22} className="text-primary" />
          <span className="text-[10px] font-black text-on-surface">月卡/年卡</span>
        </button>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('honor-wall')}
          className="bg-white rounded-[2rem] p-6 flex flex-col justify-between min-h-[150px] shadow-sm border border-outline/5 active:scale-95 transition-transform text-left"
        >
          <Trophy className="text-primary" size={36} />
          <div>
            <p className="text-xs font-bold text-on-surface-variant">当前段位</p>
            <p className="text-xl font-black font-headline">{user.rank}</p>
            <p className="text-[10px] text-primary font-bold mt-1">
              战力 {user.battlePoints}
            </p>
          </div>
        </button>
        <div className="bg-white rounded-[2rem] p-6 flex flex-col justify-between min-h-[150px] shadow-sm border border-outline/5">
          <Flame className="text-orange-500" size={36} />
          <div>
            <p className="text-xs font-bold text-on-surface-variant">今日消耗</p>
            <p className="text-xl font-black font-headline">842 kcal</p>
          </div>
        </div>
      </section>

      {nextBooking && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-surface-container-high rounded-[2rem] p-5 border border-outline/10 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">
              我的预约
            </p>
            <p className="font-black font-headline truncate">
              {nextBooking.sport} · {nextBooking.coachName}
            </p>
            <p className="text-xs text-primary font-bold mt-1">
              {nextBooking.date} {nextBooking.startTime} 开始 · 还剩 {countdown}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('booking-history')}
            className="shrink-0 text-primary text-xs font-black"
          >
            详情
          </button>
        </motion.div>
      )}

      {!nextBooking && (
        <div className="bg-white/80 rounded-[2rem] p-5 border border-dashed border-outline/20 text-center">
          <p className="text-sm font-bold text-on-surface-variant mb-3">
            今天还没有安排，去约一场？
          </p>
          <button
            type="button"
            onClick={() => onNavigate('coach')}
            className="kinetic-gradient text-white px-6 py-3 rounded-2xl text-sm font-black active:scale-95 transition-transform"
          >
            去找教练
          </button>
        </div>
      )}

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
              className="bg-white/10 text-white px-4 py-3 rounded-2xl text-xs font-black active:scale-90 transition-transform"
            >
              详情
            </button>
            <button
              type="button"
              onClick={() => setIsFinishModalOpen(true)}
              className="bg-primary text-white px-4 py-3 rounded-2xl text-xs font-black active:scale-90 transition-transform"
            >
              结课
            </button>
          </div>
        </motion.div>
      )}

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
