import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Verified, Award, Calendar, Star, MapPin, ArrowRight, Video, ChevronRight, MessageCircle, Clock, CheckCircle2, X } from 'lucide-react';
import type { Coach } from '../types';
import { Modal } from '../components/Modal';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';
import { createBooking, getBookings } from '../services/booking-service';
import { deduct } from '../services/wallet-service';

interface CoachProfileProps {
  coach: Coach;
}

function addOneHour(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return `${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const CoachProfile = ({ coach }: CoachProfileProps) => {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const { user } = state;

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<number>(12);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const times = ['09:00', '10:00', '14:00', '16:00', '19:00', '20:00'];

  const confirmBooking = async () => {
    if (!selectedTime) {
      showToast('请选择预约时段');
      return;
    }
    const venueFee = Math.min(500, Math.round(coach.price * 1.2));
    let delta: number;
    try {
      const result = await deduct(user.balance, venueFee, '预约场租');
      delta = result.delta;
    } catch {
      showToast('余额不足，请先充值');
      return;
    }
    const sport = coach.sports[0] ?? '网球';
    const dateStr = `2026-04-${String(selectedDate).padStart(2, '0')}`;
    const newBooking = await createBooking({
      userId: user.id,
      coachId: coach.id,
      coachName: coach.name,
      coachAvatar: coach.avatar,
      sport,
      date: dateStr,
      startTime: selectedTime,
      endTime: addOneHour(selectedTime),
      zone: coach.currentZone ?? `${sport}区`,
      storeId: coach.storeId,
      venueFee,
    });
    dispatch({ type: 'ADD_BOOKING', booking: newBooking });
    dispatch({ type: 'ADD_BALANCE', delta });
    showToast(`预约成功！${dateStr} ${selectedTime} · ${coach.name}`);
    setIsBookModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-32">
      {/* 教练档案头部 */}
      <div className="relative rounded-[3rem] overflow-hidden aspect-[4/5] shadow-2xl">
        <img 
          src={coach.avatar} 
          alt={coach.name} 
          className="w-full h-full object-cover" 
          referrerPolicy="no-referrer" 
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-background/90 via-on-background/20 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-primary text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
              <Video size={12} /> 教学短视频
            </div>
            <span className="text-white/60 text-xs font-bold">12.5k 播放</span>
          </div>
          <h2 className="text-white font-headline text-4xl font-black italic tracking-tighter">{coach.name}</h2>
          <p className="text-primary-container font-bold text-lg mt-1">{coach.title}</p>
          
          <div className="flex gap-2 mt-6">
            {coach.certificates.map(cert => (
              <span key={cert} className="bg-white/10 backdrop-blur-md text-white text-[9px] font-black px-3 py-1.5 rounded-xl border border-white/10 uppercase">
                {cert}
              </span>
            ))}
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-2xl border border-white/30">
          <Play size={40} className="text-white ml-1" fill="currentColor" />
        </div>
      </div>

      {/* 核心资质 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2rem] flex items-center gap-4 shadow-sm border border-outline/5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Verified size={24} />
          </div>
          <div>
            <p className="text-on-surface-variant text-[10px] font-black uppercase tracking-widest">执教经验</p>
            <p className="text-on-surface font-headline font-black text-xl">{coach.experience}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] flex items-center gap-4 shadow-sm border border-outline/5">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-500">
            <Award size={24} />
          </div>
          <div>
            <p className="text-on-surface-variant text-[10px] font-black uppercase tracking-widest">好评率</p>
            <p className="text-on-surface font-headline font-black text-xl">{coach.satisfaction}</p>
          </div>
        </div>
      </div>

      {/* 个人简介 */}
      <div className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-4">
        <h3 className="text-on-background font-headline font-black text-xl flex items-center gap-2">
          <MapPin size={20} className="text-primary" /> 教学理念
        </h3>
        <p className="text-on-surface-variant text-sm font-medium leading-relaxed italic">
          “{coach.bio}”
        </p>
        <div className="flex flex-wrap gap-2 pt-4">
          {coach.tags.map(tag => (
            <span key={tag} className="px-4 py-1.5 bg-white rounded-full text-[10px] font-black text-on-surface-variant border border-outline/5">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* 排班日历 (Green Zone) */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-on-background font-headline font-black text-xl flex items-center gap-2">
            <Calendar size={20} className="text-primary" /> 排班日历
          </h3>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Green Zone</span>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-outline/5">
          <div className="flex justify-between mb-10 overflow-x-auto no-scrollbar pb-2 gap-6">
            {[12, 13, 14, 15, 16, 17, 18].map((day, i) => (
              <div 
                key={day} 
                onClick={() => setSelectedDate(day)}
                className={`flex flex-col items-center gap-3 min-w-[60px] p-4 rounded-[1.5rem] transition-all cursor-pointer ${selectedDate === day ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-110' : 'bg-surface-container-low text-on-surface-variant'}`}
              >
                <span className={`text-[10px] font-black uppercase tracking-widest ${selectedDate === day ? 'opacity-100' : 'opacity-60'}`}>周{['一', '二', '三', '四', '五', '六', '日'][i]}</span>
                <span className="font-headline font-black text-xl">{day}</span>
              </div>
            ))}
          </div>
          
          <div className="space-y-4">
            {[
              { time: '10:00', label: '进阶拉力课', loc: '网球 A 场', status: 'available' },
              { time: '14:30', label: '体能专项训练', loc: '体能区', status: 'booked' },
              { time: '18:00', label: '青少年特训', loc: '网球 B 场', status: 'available' }
            ].map((slot, i) => (
              <div key={i} className="flex items-center gap-6">
                <span className="text-xs font-black text-on-surface-variant w-12">{slot.time}</span>
                <div className={`flex-1 p-5 rounded-2xl flex justify-between items-center transition-all ${
                  slot.status === 'available' 
                    ? 'bg-primary/5 border-l-4 border-primary' 
                    : 'bg-surface-container-low opacity-50 grayscale'
                }`}>
                  <div>
                    <p className="text-on-surface font-black text-sm">{slot.label}</p>
                    <p className="text-on-surface-variant text-[10px] font-bold mt-1">{slot.loc}</p>
                  </div>
                  {slot.status === 'available' ? (
                    <button 
                      onClick={() => {
                        setSelectedTime(slot.time);
                        setIsBookModalOpen(true);
                      }}
                      className="bg-primary text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95"
                    >
                      预约
                    </button>
                  ) : (
                    <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">已满</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 评价模块 */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-on-background font-headline font-black text-xl">学员评价</h3>
          <div className="flex items-center gap-1">
            <Star size={16} className="text-yellow-400" fill="currentColor" />
            <span className="text-sm font-black">{coach.rating}</span>
            <span className="text-xs text-on-surface-variant font-bold">({coach.reviewsCount})</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-outline/5 space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high"></div>
                  <div>
                    <p className="text-sm font-black">学员_{i}829</p>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map(s => <Star key={s} size={10} className="text-yellow-400" fill="currentColor" />)}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-on-surface-variant opacity-60">2024.03.2{i}</span>
              </div>
              <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
                教练非常专业，对动作的细节把控很到位，一个小时的课程收获非常大！
              </p>
            </div>
          ))}
          <button className="w-full py-4 text-primary text-sm font-black flex items-center justify-center gap-2">
            查看全部评价 <ChevronRight size={16} />
          </button>
        </div>
      </section>

      {/* 底部预约栏 */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50">
        <div className="bg-on-background p-5 rounded-[2.5rem] shadow-2xl flex items-center justify-between border border-white/10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMessageModalOpen(true)}
              className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform border border-white/10"
            >
              <MessageCircle size={24} />
            </button>
            <div>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">课单价</p>
              <p className="text-primary-container font-headline font-black text-2xl italic">¥{coach.price} <span className="text-white/40 text-xs font-normal not-italic">/ 1.5h</span></p>
            </div>
          </div>
          <button 
            onClick={() => setIsBookModalOpen(true)}
            className="bg-primary text-white px-10 py-4 rounded-2xl font-headline font-black text-sm shadow-xl shadow-primary/20 active:scale-95 transition-transform"
          >
            立即预约
          </button>
        </div>
      </div>

      <Modal 
        isOpen={isBookModalOpen} 
        onClose={() => setIsBookModalOpen(false)} 
        title="预约私教课"
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-black text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
              <Calendar size={14} /> 选择日期
            </p>
            <div className="grid grid-cols-4 gap-3">
              {[12, 13, 14, 15, 16, 17, 18].map(day => (
                <button 
                  key={day}
                  onClick={() => setSelectedDate(day)}
                  className={`py-4 rounded-2xl text-sm font-black transition-all border-2 ${
                    selectedDate === day ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-surface-container border-transparent'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-black text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
              <Clock size={14} /> 选择时段
            </p>
            <div className="grid grid-cols-3 gap-3">
              {times.map(time => (
                <button 
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-3 rounded-xl text-xs font-black transition-all border-2 ${
                    selectedTime === time ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-surface-container border-transparent'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-on-surface-variant">课程费用</span>
              <span className="text-xl font-black text-primary">¥{coach.price}</span>
            </div>
            <p className="text-[10px] text-on-surface-variant font-medium">包含 1.5 小时私教指导及场地费用</p>
          </div>

          <button 
            type="button"
            onClick={() => void confirmBooking()}
            className="w-full kinetic-gradient text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            确认预约
          </button>
        </div>
      </Modal>

      <Modal 
        isOpen={isMessageModalOpen} 
        onClose={() => setIsMessageModalOpen(false)} 
        title={`私信 ${coach.name}`}
      >
        <div className="space-y-6">
          <div className="bg-surface-container rounded-3xl p-6 h-64 overflow-y-auto no-scrollbar space-y-4">
            <div className="flex justify-start">
              <div className="bg-white p-4 rounded-2xl rounded-tl-none max-w-[80%] shadow-sm">
                <p className="text-sm font-medium">你好！我是 {coach.name}，很高兴为你提供专业指导。请问有什么可以帮到你的？</p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <input 
              type="text" 
              placeholder="输入消息..."
              className="flex-1 bg-surface-container rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button className="w-14 h-14 bg-primary text-white rounded-2xl flex items-center justify-center active:scale-90 transition-transform">
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
