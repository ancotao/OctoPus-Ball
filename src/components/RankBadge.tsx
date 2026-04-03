import { RANK_TIERS, type MemberRank } from '../types';

export function RankBadge({ rank, small }: { rank: MemberRank; small?: boolean }) {
  const tier = RANK_TIERS.find((t) => t.rank === rank);
  const color = tier?.color ?? '#525c6c';
  return (
    <span
      className={`inline-flex items-center rounded-lg font-black border ${
        small ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2.5 py-1'
      }`}
      style={{ color, borderColor: `${color}55`, backgroundColor: `${color}14` }}
    >
      {rank}
    </span>
  );
}
