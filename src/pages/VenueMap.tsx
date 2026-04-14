import { motion } from 'motion/react';
import type { Coach } from '../types';
import { mockVenueZones } from '../data';

const MAP_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAmfypVI0T91JxBJhVAMXUsftlOClqPPZsR54K_3bJT0pZ1PBOgZ1GjwDUYvknm9esRO4cw77HWR8hAYctGeltR3v6DFlkJDdkFZsmhU3HzFm_nLcvX3Z-Z1JzcFHojku2KVSWl7LcM7vyx3gkBX9S170DagIYWScyoV5KnDCTEs2m6xWAeWARZ253Q4QwwSoITnYlZECHNca-d6D2q4LRLcTDdr2Lob0Jin7B0SOGiJDpkVrRTC97fJPaUcW4Mqy_Tuga0qsJCX3Q';

interface VenueMapProps {
  coaches: Coach[];
  onSelectCoach: (coach: Coach) => void;
}

export const VenueMap = ({ coaches, onSelectCoach }: VenueMapProps) => {
  const totalInVenue = mockVenueZones.reduce((s, z) => s + z.currentCount, 0);
  const list = coaches.slice(0, 6);
  const badge = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

  return (
    <div className="relative -mx-4 flex min-h-[calc(100dvh-8rem)] w-[calc(100%+2rem)] flex-col overflow-hidden bg-surface-container-low">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden pt-2">
        <div className="map-perspective absolute inset-0 flex items-center justify-center">
          <div className="map-surface relative h-[120%] w-[120%] transition-transform duration-700 ease-out">
            <img
              src={MAP_IMAGE_URL}
              alt="场馆地图"
              className="h-full w-full object-cover opacity-80 mix-blend-multiply grayscale-[20%]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute left-[30%] top-[20%]">
              <div className="flex flex-col items-center">
                <div className="rounded-xl border-2 border-transparent bg-surface-container-lowest p-3 shadow-lg transition-all hover:border-primary">
                  <span className="material-symbols-outlined text-3xl text-primary">sports_tennis</span>
                </div>
                <div className="mt-2 rounded-full bg-primary px-3 py-1 text-xs font-bold text-on-primary">网球区</div>
              </div>
            </div>
            <div className="absolute left-[55%] top-[45%]">
              <div className="flex flex-col items-center">
                <div className="scale-110 animate-pulse cursor-pointer rounded-2xl border-4 border-primary-container bg-primary p-4 shadow-[0_0_40px_rgba(0,106,52,0.4)]">
                  <span className="material-symbols-outlined text-4xl text-on-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                    sports_basketball
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 rounded-full bg-on-background px-4 py-1.5 text-sm font-black text-surface">
                  <span className="h-2 w-2 rounded-full bg-primary-container" />
                  篮球竞技区
                </div>
                <div className="absolute -top-12 flex flex-col items-center">
                  <div className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-surface-container-lowest px-4 py-2 text-[10px] font-bold text-primary shadow-xl">
                    <span className="material-symbols-outlined text-sm">visibility</span>5 位教练在岗
                  </div>
                  <div className="h-4 w-0.5 bg-primary" />
                </div>
              </div>
            </div>
            <div className="absolute left-[75%] top-[30%]">
              <div className="flex flex-col items-center opacity-80">
                <div className="rounded-xl bg-surface-container-lowest p-3 shadow-lg transition-opacity hover:opacity-100">
                  <span className="material-symbols-outlined text-3xl text-secondary">golf_course</span>
                </div>
                <div className="mt-2 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-on-secondary">高尔夫练习场</div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute right-4 top-20 z-20 flex flex-col gap-3">
          {(['layers', 'my_location'] as const).map((icon) => (
            <button
              key={icon}
              type="button"
              className="glass-panel flex h-12 w-12 items-center justify-center rounded-xl text-on-background shadow-sm transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined">{icon}</span>
            </button>
          ))}
          <div className="my-1 h-px bg-outline-variant/20" />
          {(['add', 'remove'] as const).map((icon) => (
            <button
              key={icon}
              type="button"
              className="glass-panel flex h-12 w-12 items-center justify-center rounded-xl text-on-background shadow-sm transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined">{icon}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="relative z-40 w-full rounded-t-[40px] bg-surface-container-lowest shadow-[0_-20px_50px_rgba(0,0,0,0.1)]"
      >
        <div className="px-5 pb-8 pt-2 md:px-6">
          <div className="mb-6 flex justify-center">
            <div className="h-1.5 w-12 rounded-full bg-outline-variant/30" />
          </div>
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-headline text-2xl font-black text-on-background">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  groups
                </span>
                正在岗位的教练
              </h2>
              <p className="mt-1 text-sm font-medium text-on-surface-variant">
                场内约 {totalInVenue} 人 · 以下教练可预约
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-surface-container-low px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="text-xs font-bold text-on-surface">实时监控</span>
            </div>
          </div>

          <div className="max-h-[42vh] space-y-4 overflow-y-auto no-scrollbar pr-1">
            {list.map((coach, i) => (
              <div
                key={coach.id}
                className="group flex flex-col gap-4 rounded-[24px] border border-transparent bg-surface p-5 transition-all hover:border-primary-container"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0">
                    <img
                      src={coach.avatar}
                      alt={coach.name}
                      className="h-full w-full rounded-2xl object-cover grayscale transition-all duration-500 group-hover:grayscale-0"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                    <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-primary">
                      <span className="text-[10px] font-bold text-on-primary">{badge[i % badge.length]}</span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-black text-lg text-on-background">{coach.name}</h3>
                      <span className="shrink-0 rounded-full bg-primary-container px-2 py-0.5 text-xs font-bold text-on-primary-container">
                        在岗
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-on-surface-variant">
                      <span className="material-symbols-outlined text-sm text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>
                        star
                      </span>
                      <span className="text-xs font-bold">
                        {coach.rating} ({coach.reviewsCount}+ 评价)
                      </span>
                    </div>
                  </div>
                </div>
                {coach.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {coach.tags.slice(0, 3).map((t) => (
                      <span key={t} className="rounded-md bg-surface-container-high px-2 py-1 text-[10px] font-bold">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onSelectCoach(coach)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-black text-on-primary transition-all hover:scale-[1.02] active:scale-95"
                >
                  立即预约
                  <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
