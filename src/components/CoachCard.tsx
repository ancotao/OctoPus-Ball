import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Coach } from '../types';
import { COACH_BADGE_LABELS } from '../types';

interface CoachCardProps {
  coach: Coach;
  onClick?: () => void;
  compact?: boolean;
}

export function CoachCard({ coach, onClick, compact }: CoachCardProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`bg-white rounded-3xl overflow-hidden shadow-sm flex flex-col border border-outline/5 ${
        compact ? '' : 'cursor-pointer'
      }`}
    >
      <div className={`relative ${compact ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}>
        <img
          src={coach.avatar}
          alt={coach.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 px-2.5 py-1 bg-on-background/85 backdrop-blur-md rounded-xl">
          <span className="text-[10px] font-black text-white">
            {COACH_BADGE_LABELS[coach.badge]}
          </span>
        </div>
      </div>
      <div className={`p-4 space-y-2 ${compact ? 'p-3' : ''}`}>
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-base truncate">{coach.name}</h3>
          <div
            className={`w-2 h-2 rounded-full shrink-0 ${
              coach.badge === 'king' ? 'bg-orange-500' : 'bg-primary'
            }`}
          />
        </div>
        <p className="text-[10px] text-on-surface-variant font-bold leading-tight line-clamp-1">
          {coach.title}
        </p>
        <div className="pt-2 flex items-baseline justify-between">
          <div className="flex items-baseline">
            <span className="text-xs font-bold text-primary">¥</span>
            <span className="text-xl font-black text-primary">{coach.price}</span>
            <span className="text-[10px] text-on-surface-variant ml-1">/h</span>
          </div>
          {!compact && (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <ArrowRight size={16} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
