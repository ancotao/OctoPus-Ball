import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import type { Coach } from '../types';
import { Modal } from '../components/Modal';
import { Header } from '../components/Header';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';
import { createBooking, getBookings } from '../services/booking-service';
import { deduct, getBalance } from '../services/wallet-service';

interface CoachProfileProps {
  coach: Coach;
}

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

function addOneHour(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return `${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getWeekDays(): { day: number; weekday: string }[] {
  const today = new Date();
  const dow = today.getDay() === 0 ? 7 : today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - dow + 1);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { day: d.getDate(), weekday: WEEKDAY_LABELS[i] };
  });
}

interface TimeSlot {
  time: string;
  endTime: string;
  label: string;
  loc: string;
  status: 'available' | 'booked' | 'unavailable';
}

const MOCK_SLOTS: TimeSlot[] = [
  { time: '10:00', endTime: '11:30', label: '进阶拉力课', loc: '南山球场', status: 'available' },
  { time: '14:00', endTime: '15:30', label: '私人教学', loc: '福田球场', status: 'booked' },
  { time: '16:00', endTime: '17:30', label: '发球专项训练', loc: '福田球场', status: 'available' },
  { time: '19:00', endTime: '20:30', label: '青少年特训', loc: '网球 B 场', status: 'available' },
];

const MOCK_REVIEWS = [
  {
    id: 1,
    name: '林小可',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAEv247XweXHSl27i-VWT0EFnlW8Pl5OLkpRJsl0-eGEBm-XVEVn2IXGwCEf1V7U0sIPaEjN3Yamc-gya4gz_Mkm-ywho4CR6URHkd_mSHcpAvtXeKZOTvky4sBwiTDxKjmWyPQWvq-flOpbcWVTJyDIpXAiPzmkpIHx7xs5RYoDWsryYmPnUU-uoS6Ggs0DIY7Mjof7caLZp0BmXTC3KaR9Wuf4AvifMqZP98D73iEFCZN4b7RVAglmE0kvXC27oNssyohLh6pR0w',
    stars: 5,
    date: '2天前',
    text: '张教练非常有耐心！之前我的反手动作一直不对，他一眼就看出了步法的问题，这节课后感觉发力顺畅多了。',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDwjTtYvfCIgWeXQZcYKxcTwY7LuzpiuV08VYOlHHSsB1ETQaDhs_IcbK2yYCwE9p25L1Qz_x5iYi9mGDc4uzSkEbIkpJ_0p_iP_U7mykGPz7NBzhUlqtmZmuLtThi4-ZAKEv2A6vTADmzLVwA7RRCYNP2MKhBXN_F2Cl-XZtz-9dixuZ0h5-vvlcFReqCxOAEIooURlcWWnHor2SPRu_FSnUH2yyQRUEvpKtLK_Ei6QPs-dhnctutqRzQaqp5i_SroC9Y4N1Si5D4',
    ],
  },
  {
    id: 2,
    name: '周明豪',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCY5QmwzXYGoz529-wnzyjiqpLrwbvSTymtyIajcyRReEsWOs-zt6OPlZ1mZx1J62Fq2Ls4DQCiyTUQd44gzPyioAZdB8hVWIa63B6eSSF_VGWOQ5mD9ycHyttGjiCR2c6PLN8rwKWn6adBFa3KcsWLNqEZabhchmzEtdpDfCbV_weviOVm1tb9pUdRHJOc6gahRycEShdrR1Nm7dEXUAN0JhrQllcas2o9E6lJRXSX-Ijt1sBk3wBnEfCBArR1CncMgc-4ACvp8hY',
    stars: 4.5,
    date: '上周',
    text: '非常有专业范儿，建议新手报他的课，基础打得很牢固。就是周末的时段太难抢了！',
    images: [],
  },
];

const MODAL_TIMES = ['09:00', '10:00', '14:00', '16:00', '19:00', '20:00'];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex text-amber-400">
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i + 1 <= Math.floor(rating);
        const half = !filled && i < rating;
        return (
          <span
            key={i}
            className="material-symbols-outlined text-[14px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            {filled ? 'star' : half ? 'star_half' : 'star'}
          </span>
        );
      })}
    </div>
  );
}

export const CoachProfile = ({ coach }: CoachProfileProps) => {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const { user } = state;

  const weekDays = useMemo(getWeekDays, []);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const selectedDate = weekDays[selectedDayIdx].day;

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [selectedModalDate, setSelectedModalDate] = useState(selectedDate);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const openBookingFromSlot = (slot: TimeSlot) => {
    setSelectedTime(slot.time);
    setSelectedModalDate(selectedDate);
    setIsBookModalOpen(true);
  };

  const confirmBooking = async () => {
    if (!selectedTime) {
      showToast('请选择预约时段');
      return;
    }
    const venueFee = Math.min(500, Math.round(coach.price * 1.2));
    try {
      await deduct(venueFee, '预约场租');
    } catch {
      showToast('余额不足，请先充值');
      return;
    }
    const sport = coach.sports[0] ?? '网球';
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${month}-${String(selectedModalDate).padStart(2, '0')}`;
    await createBooking({
      userId: user.id,
      coachId: coach.id,
      coachName: coach.name,
      coachAvatar: coach.avatar,
      sport,
      date: dateStr,
      startTime: selectedTime,
      endTime: addOneHour(selectedTime),
      zone: coach.currentZone ?? `${sport}区`,
      venueFee,
    });
    const all = await getBookings(user.id);
    dispatch({ type: 'SET_BOOKINGS', bookings: all });
    const bal = await getBalance();
    dispatch({ type: 'UPDATE_USER', user: { balance: bal } });
    showToast(`预约成功！${dateStr} ${selectedTime} · ${coach.name}`);
    setIsBookModalOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Header
        title="教练详情"
        showBack
        onBack={() => navigate(-1)}
        rightSlot={
          <button className="p-2 text-on-surface-variant active:scale-90 transition-transform">
            <span className="material-symbols-outlined text-[22px]">share</span>
          </button>
        }
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pb-36 space-y-6">
        {/* ===== 头图区 16:9 ===== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative rounded-3xl overflow-hidden aspect-[16/9] bg-surface-container-highest group"
        >
          <img
            src={coach.avatar}
            alt={coach.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-background/80 to-transparent flex flex-col justify-end p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-primary text-on-primary text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                LIVE CLASS
              </span>
              <span className="flex items-center gap-1 text-white text-xs font-medium">
                <span className="material-symbols-outlined text-[14px]">visibility</span>
                1.2k
              </span>
            </div>
            <h2 className="text-white font-headline text-2xl font-extrabold">{coach.name}</h2>
            <p className="text-on-secondary/80 text-sm font-medium">{coach.title}</p>
          </div>
          {/* 中央播放按钮 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
            <span
              className="material-symbols-outlined text-white text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              play_arrow
            </span>
          </div>
        </motion.section>

        {/* ===== 双指标卡 ===== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="bg-surface-container-lowest p-4 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-on-primary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                verified
              </span>
            </div>
            <div>
              <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-tighter">
                执教经验
              </p>
              <p className="text-on-surface font-headline font-bold">{coach.experience}</p>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-4 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                workspace_premium
              </span>
            </div>
            <div>
              <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-tighter">
                学员好评
              </p>
              <p className="text-on-surface font-headline font-bold">{coach.satisfaction}</p>
            </div>
          </div>
        </motion.div>

        {/* ===== 个人简介 + 标签 ===== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14 }}
          className="bg-surface-container-low p-5 rounded-3xl space-y-3"
        >
          <h3 className="text-on-background font-headline font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">info</span>
            个人简介
          </h3>
          <p className="text-on-surface-variant text-sm leading-relaxed">{coach.bio}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {coach.certificates.map((cert) => (
              <span
                key={cert}
                className="px-3 py-1 bg-surface-container-highest rounded-full text-[10px] font-bold text-on-surface-variant"
              >
                {cert}
              </span>
            ))}
            {coach.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-surface-container-highest rounded-full text-[10px] font-bold text-on-surface-variant"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ===== 排班日历 ===== */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-on-background font-headline font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">calendar_month</span>
              预约课程
            </h3>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[10px] font-bold text-on-surface-variant">可选时段</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_12px_32px_rgba(37,47,61,0.06)]">
            {/* 日期 Chip */}
            <div className="flex justify-between mb-8 overflow-x-auto no-scrollbar pb-2 gap-3">
              {weekDays.map((d, i) => (
                <button
                  key={d.day}
                  onClick={() => setSelectedDayIdx(i)}
                  className={`flex flex-col items-center gap-2 min-w-[50px] p-3 rounded-2xl transition-all ${
                    selectedDayIdx === i
                      ? 'bg-primary text-on-primary shadow-lg shadow-primary/20'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span
                    className={`text-[10px] font-bold ${selectedDayIdx === i ? 'opacity-100' : 'opacity-60'}`}
                  >
                    周{d.weekday}
                  </span>
                  <span className="font-headline font-bold text-lg">{d.day}</span>
                </button>
              ))}
            </div>

            {/* 时间轴式时段列表 */}
            <div className="space-y-4">
              {MOCK_SLOTS.map((slot, idx) => {
                const isAvailable = slot.status === 'available';
                return (
                  <div key={idx}>
                    {/* 时间线 */}
                    <div className="flex items-center gap-4 mb-2">
                      <span className="text-xs font-bold text-on-surface-variant w-10">
                        {slot.time}
                      </span>
                      <div className="flex-1 h-[1px] bg-surface-container-high" />
                    </div>
                    {/* 课程卡 */}
                    <div className="flex items-start gap-4">
                      <span className="w-10" />
                      <div
                        className={`flex-1 p-3 rounded-xl flex justify-between items-center ${
                          isAvailable
                            ? 'bg-primary-container border-l-4 border-primary'
                            : 'bg-surface-container-high opacity-60'
                        }`}
                      >
                        <div>
                          <p
                            className={`font-bold text-xs ${
                              isAvailable
                                ? 'text-on-primary-container'
                                : 'text-on-surface-variant line-through'
                            }`}
                          >
                            {isAvailable ? slot.label : `${slot.label} (已占满)`}
                          </p>
                          {isAvailable && (
                            <p className="text-on-primary-container/70 text-[10px]">
                              {slot.time} - {slot.endTime} · {slot.loc}
                            </p>
                          )}
                        </div>
                        {isAvailable && (
                          <button
                            onClick={() => openBookingFromSlot(slot)}
                            className="bg-primary text-on-primary px-3 py-1 rounded-full text-[10px] font-bold active:scale-95 transition-transform"
                          >
                            可约
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* ===== 学员评价 ===== */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.26 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between px-2">
            <h3 className="text-on-background font-headline font-bold">
              学员评价 ({coach.reviewsCount})
            </h3>
            <button className="text-primary text-xs font-bold">查看全部</button>
          </div>

          <div className="space-y-4">
            {MOCK_REVIEWS.map((review) => (
              <div
                key={review.id}
                className="bg-surface-container-lowest p-5 rounded-3xl space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-variant overflow-hidden">
                      <img
                        src={review.avatar}
                        alt={review.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{review.name}</h4>
                      <StarRating rating={review.stars} />
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-on-surface-variant">
                    {review.date}
                  </span>
                </div>
                <p className="text-sm text-on-surface leading-relaxed">{review.text}</p>
                {review.images.length > 0 && (
                  <div className="flex gap-2">
                    {review.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="训练照片"
                        className="w-20 h-20 object-cover rounded-xl"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      </main>

      {/* ===== 固定底价条 ===== */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50">
        <div className="bg-on-background p-4 rounded-3xl shadow-2xl flex items-center justify-between">
          <div>
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">
              单次课程
            </p>
            <p className="text-primary-container font-headline font-black text-xl">
              ¥{coach.price}{' '}
              <span className="text-white/40 text-xs font-normal">/ 1.5h</span>
            </p>
          </div>
          <button
            onClick={() => setIsBookModalOpen(true)}
            className="kinetic-gradient hover:scale-105 active:scale-95 transition-all text-on-primary px-8 py-3 rounded-2xl font-headline font-bold text-sm shadow-xl shadow-primary/20"
          >
            立即预约
          </button>
        </div>
      </div>

      {/* ===== 预约弹窗 ===== */}
      <Modal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} title="预约私教课">
        <div className="space-y-8">
          {/* 日期选择 */}
          <div className="space-y-4">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              选择日期
            </p>
            <div className="grid grid-cols-4 gap-3">
              {weekDays.map((d) => (
                <button
                  key={d.day}
                  onClick={() => setSelectedModalDate(d.day)}
                  className={`py-4 rounded-2xl text-sm font-bold transition-all ${
                    selectedModalDate === d.day
                      ? 'bg-primary text-on-primary shadow-lg shadow-primary/20'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span className="block text-[10px] opacity-70">周{d.weekday}</span>
                  {d.day}
                </button>
              ))}
            </div>
          </div>

          {/* 时段选择 */}
          <div className="space-y-4">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              选择时段
            </p>
            <div className="grid grid-cols-3 gap-3">
              {MODAL_TIMES.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-3 rounded-xl text-xs font-bold transition-all ${
                    selectedTime === time
                      ? 'bg-primary text-on-primary shadow-lg shadow-primary/20'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* 费用摘要 */}
          <div className="p-5 bg-primary-container/20 rounded-3xl space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-on-surface-variant">课程费用</span>
              <span className="text-xl font-black text-primary font-headline">¥{coach.price}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-on-surface-variant">场地</span>
              <span className="text-xs text-on-surface-variant">
                {coach.currentZone ?? '南山球场'}
              </span>
            </div>
            <p className="text-[10px] text-on-surface-variant pt-1">
              包含 1.5 小时私教指导及场地费用
            </p>
          </div>

          {/* 确认按钮 */}
          <button
            type="button"
            onClick={() => void confirmBooking()}
            className="w-full kinetic-gradient text-white py-5 rounded-2xl font-headline font-bold text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            确认预约
          </button>
        </div>
      </Modal>
    </div>
  );
};
