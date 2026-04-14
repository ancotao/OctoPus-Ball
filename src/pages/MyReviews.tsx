import { motion } from 'motion/react';
import { Star, MessageCircle } from 'lucide-react';
import type { Review } from '../types';

const MOCK_REVIEWS: Review[] = [
  {
    id: 'rv-001',
    userId: 'user-001',
    userName: 'Octo Fan',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face',
    coachId: 'coach-001',
    courseSessionId: 'cs-001',
    rating: 5,
    content: '陈教练发球技术讲解非常到位，课后明显感觉进步了！很有耐心，期待下次。',
    images: [],
    createdAt: '2026-04-01T20:30:00Z',
  },
  {
    id: 'rv-002',
    userId: 'user-001',
    userName: 'Octo Fan',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face',
    coachId: 'coach-003',
    courseSessionId: 'cs-002',
    rating: 4,
    content: '王教练教学很专业，双打配合讲解清晰，美中不足是时间稍短。',
    images: [],
    createdAt: '2026-04-01T20:10:00Z',
  },
];

const COACH_NAME: Record<string, string> = {
  'coach-001': '陈志豪',
  'coach-003': '王大鹏',
};

const SPORT_EMOJI: Record<string, string> = {
  'coach-001': '🎾',
  'coach-003': '🏸',
};

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={14}
          className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-outline'}
        />
      ))}
    </div>
  );
}

export function MyReviewsPage() {
  const reviews = MOCK_REVIEWS;

  return (
    <div className="space-y-4 pb-28">
      {/* 头部统计 */}
      <div className="rounded-[2rem] kinetic-gradient p-6 text-white">
        <p className="text-xs font-black uppercase tracking-widest opacity-80">我的评价</p>
        <p className="font-headline text-4xl font-black mt-2">{reviews.length}</p>
        <p className="text-sm font-bold opacity-80 mt-1">共 {reviews.length} 条，平均评分 {(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)} 分</p>
      </div>

      {reviews.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <MessageCircle size={48} className="mx-auto text-outline" />
          <p className="font-black text-on-surface-variant">还没有评价记录</p>
          <p className="text-sm text-on-surface-variant">完成课程后可以对教练进行评价</p>
        </div>
      ) : (
        reviews.map((rv, i) => (
          <motion.div
            key={rv.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-[1.75rem] bg-white p-6 shadow-sm border border-outline/5 space-y-4"
          >
            {/* 教练信息行 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{SPORT_EMOJI[rv.coachId] ?? '🏅'}</span>
                <div>
                  <p className="font-black">{COACH_NAME[rv.coachId] ?? '教练'}</p>
                  <p className="text-xs text-outline font-bold">
                    {new Date(rv.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
              <StarRow rating={rv.rating} />
            </div>

            {/* 评价内容 */}
            <p className="text-sm text-on-surface leading-relaxed bg-surface-container-low rounded-2xl p-4">
              {rv.content}
            </p>

            {rv.images.length > 0 && (
              <div className="flex gap-2 overflow-x-auto">
                {rv.images.map((url) => (
                  <img
                    key={url}
                    src={url}
                    alt="评价图片"
                    className="h-20 w-20 rounded-xl object-cover flex-shrink-0"
                  />
                ))}
              </div>
            )}
          </motion.div>
        ))
      )}
    </div>
  );
}
