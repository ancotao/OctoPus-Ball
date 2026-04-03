import { COACH_BADGE_LABELS, type CoachBadge } from '../types';

const BADGE_STYLE: Record<CoachBadge, string> = {
  rookie: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  senior: 'bg-amber-100 text-amber-900 border-amber-200',
  ace: 'bg-blue-100 text-blue-900 border-blue-200',
  master: 'bg-violet-100 text-violet-900 border-violet-200',
  king: 'bg-orange-100 text-orange-900 border-orange-300',
};

export function CoachTierBadge({
  badge,
  small,
}: {
  badge: CoachBadge;
  small?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-xl font-black border ${BADGE_STYLE[badge]} ${
        small ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2.5 py-1'
      }`}
    >
      {COACH_BADGE_LABELS[badge]}
    </span>
  );
}
