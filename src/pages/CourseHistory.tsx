import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Clock, Star, ChevronRight, Zap } from 'lucide-react';
import type { Booking } from '../types';
import { useApp } from '../store/app-context';
import { getBookings } from '../services/booking-service';

const SPORT_EMOJI: Record<string, string> = {
  网球: '🎾', 羽毛球: '🏸', 篮球: '🏀', 乒乓球: '🏓', 高尔夫: '⛳', 匹克球: '🏓', 台球: '🎱',
};

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  completed: { label: '已完成', color: 'text-primary bg-primary/10' },
  in_progress: { label: '进行中', color: 'text-amber-600 bg-amber-50' },
  confirmed: { label: '待上课', color: 'text-blue-600 bg-blue-50' },
  pending: { label: '待确认', color: 'text-outline bg-surface-container-low' },
  cancelled: { label: '已取消', color: 'text-error bg-error/10' },
  no_show: { label: '爽约', color: 'text-error bg-error/10' },
};

function PtsChip({ pts }: { pts: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
      <Zap size={10} />+{pts}
    </span>
  );
}

export function CourseHistoryPage() {
  const { state } = useApp();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'completed' | 'upcoming'>('all');

  useEffect(() => {
    void getBookings(state.user.id).then((b) => {
      setBookings(b);
      setLoading(false);
    });
  }, [state.user.id]);

  const filtered = bookings.filter((b) => {
    if (filter === 'completed') return b.status === 'completed';
    if (filter === 'upcoming') return b.status === 'confirmed' || b.status === 'pending';
    return true;
  });

  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const totalFee = bookings
    .filter((b) => b.status === 'completed')
    .reduce((s, b) => s + b.venueFee, 0);

  return (
    <div className="space-y-6 pb-28">
      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Trophy, label: '完成课程', value: `${completedCount}节`, color: 'text-primary' },
          { icon: Clock, label: '累计时长', value: `${state.user.learningHours}h`, color: 'text-blue-500' },
          { icon: Star, label: '累计消费', value: `¥${totalFee}`, color: 'text-amber-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-3xl bg-white p-4 text-center shadow-sm border border-outline/5">
            <Icon size={20} className={`mx-auto mb-2 ${color}`} />
            <p className="font-headline text-lg font-black">{value}</p>
            <p className="text-[10px] font-black text-on-surface-variant opacity-70">{label}</p>
          </div>
        ))}
      </div>

      {/* 筛选标签 */}
      <div className="flex gap-2">
        {(['all', 'completed', 'upcoming'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`flex-1 rounded-2xl py-2.5 text-xs font-black transition-all ${
              filter === f
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-on-surface-variant border border-outline/10'
            }`}
          >
            {{ all: '全部', completed: '已完成', upcoming: '待上课' }[f]}
          </button>
        ))}
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="py-16 text-center text-on-surface-variant font-bold">加载中…</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <p className="text-4xl">📋</p>
          <p className="font-black text-on-surface-variant">暂无课程记录</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b, i) => {
            const st = STATUS_LABEL[b.status] ?? { label: b.status, color: 'text-outline bg-surface-container-low' };
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-[1.75rem] bg-white p-5 shadow-sm border border-outline/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center">
                      {SPORT_EMOJI[b.sport] ?? '🏅'}
                    </div>
                    <div>
                      <p className="font-black text-base">
                        {b.sport} · {b.coachName}
                      </p>
                      <p className="text-sm text-on-surface-variant font-medium mt-0.5">
                        {b.date} {b.startTime}–{b.endTime}
                      </p>
                      <p className="text-xs text-outline font-bold mt-1">{b.zone}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${st.color}`}>
                      {st.label}
                    </span>
                    {b.status === 'completed' && <PtsChip pts={20} />}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-black text-primary">场租 ¥{b.venueFee}</span>
                  {b.status === 'completed' && (
                    <button type="button" className="flex items-center gap-1 text-xs font-black text-on-surface-variant">
                      再次预约 <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
