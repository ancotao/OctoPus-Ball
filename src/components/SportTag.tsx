import type { SportType } from '../types';

export function SportTag({ sport, small }: { sport: SportType; small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-primary text-white font-black ${
        small ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-3 py-1'
      }`}
    >
      {sport}
    </span>
  );
}
