import { motion } from 'motion/react';
import { useToast } from '../components/toast-context';
import { useApp } from '../store/app-context';
import { RANK_TIERS } from '../types';

const HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDfTv99Jkyv-EJVA4A_88hnPKeS2Glc9heE0tE-VejkdwsKYv5b21LpkjRBKUvNZmwnvu_djGow-GWKdywZR35KFujijfkOguP0NvP18OWQI2oA7CRiABjqWoYw10KNC78FU9KXq9hY-jrncQlia1_zzTaeTs5E4MLWGTEVWu53Oj8fd9vL-8-eYz0jznZuiGUaSRCXsigAkRDLTavVIVrf-wk0Gl-R4_-ZSGEv4ugVrdG9WIWPxryh0_sdhYDfGVhHkMAOFgdmOf8';

const QR_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAW0LxI2Nn12h19j21nAZVPzLo0nSTrBintqXs9owPjB4XRZD_nc3RYla7Nbfq41RzX6Qzkw5mPo5SYorLIBbk8N3T-FQ4H7TKmViI-mznMYlw19ezIyAfEF_EsQnNKzrtXJzaugQ5XiM1NWAKhms9VuLJzqZfI_qZNXKlfkZlkJZSI8WLXk-1H19AvczmyoSzaZZ7AAbi9Td6_MHObDlOaydrKzA2rBsEGg0MexPM9Yoc7JiSeNKljUyg0iC4Tu1Qe4cYx3jKom4A';

interface PosterPageProps {}

export const PosterPage = (_props: PosterPageProps) => {
  const { showToast } = useToast();
  const { state } = useApp();
  const { user } = state;
  const tier = RANK_TIERS.find((t) => t.rank === user.rank);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 pb-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md overflow-hidden rounded-[32px] bg-surface-container-lowest shadow-[0_32px_64px_rgba(37,47,61,0.12)]"
      >
        <div className="relative h-[320px] w-full overflow-hidden">
          <img
            src={HERO_IMG}
            alt=""
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent" />
          <div className="absolute left-6 top-6 flex flex-col gap-1">
            <div className="w-fit rounded-full bg-primary px-4 py-1">
              <span className="font-headline text-xs font-bold uppercase tracking-widest text-on-primary">MONTHLY REPORT</span>
            </div>
            <h1 className="font-headline text-4xl font-black leading-tight text-on-background">运动成就</h1>
          </div>
          <div className="absolute bottom-4 left-6">
            <div className="glass-panel flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5">
              <span className="material-symbols-outlined text-lg text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                workspace_premium
              </span>
              <span className="text-sm font-bold text-on-background">
                当前等级: {user.rank}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-8 px-8 pb-10 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 rounded-[24px] bg-surface-container-low p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-outline">运动时长</span>
                <span className="material-symbols-outlined text-xl text-primary">timer</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-headline text-3xl font-extrabold text-on-background">1,240</span>
                <span className="text-sm font-bold text-on-surface-variant">MIN</span>
              </div>
            </div>
            <div className="space-y-2 rounded-[24px] bg-surface-container-low p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-outline">消耗热量</span>
                <span className="material-symbols-outlined text-xl text-error" style={{ fontVariationSettings: "'FILL' 1" }}>
                  local_fire_department
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-headline text-3xl font-extrabold text-on-background">15.8</span>
                <span className="text-sm font-bold text-on-surface-variant">KCAL</span>
              </div>
            </div>
            <div className="col-span-2 flex items-center justify-between rounded-[24px] bg-primary-container/30 p-5">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-on-primary-container">本月获得勋章</span>
                <div className="mt-2 flex -space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white kinetic-gradient text-white">
                    <span className="material-symbols-outlined text-sm">bolt</span>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-tertiary text-white">
                    <span className="material-symbols-outlined text-sm">stars</span>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-on-background text-white">
                    <span className="material-symbols-outlined text-sm">military_tech</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="font-headline text-4xl font-black text-on-primary-container">12</span>
                <p className="text-xs font-bold text-on-primary-container/60">枚勋章</p>
              </div>
            </div>
          </div>

          <div className="relative rounded-[24px] border-l-4 border-primary bg-surface-container p-6">
            <span className="material-symbols-outlined absolute -left-1 -top-3 text-5xl text-primary/20">format_quote</span>
            <p className="text-lg font-bold italic leading-relaxed text-on-background">
              “汗水是努力的见证，每一分钟的坚持都在塑造更好的自己。”
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-primary">
                <img src={user.avatar} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
              </div>
              <div>
                <p className="text-sm font-bold text-on-background">{user.name}</p>
                <p className="text-xs font-medium text-on-surface-variant">
                  OctoPus Ball · {tier?.tier ?? '会员'} · {user.cardType}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between pt-2">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-outline">扫描进入小程序</p>
              <p className="text-sm font-black text-on-background">开启你的运动新篇章</p>
            </div>
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <img src={QR_IMG} alt="" className="h-16 w-16 object-contain" referrerPolicy="no-referrer" loading="lazy" />
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => showToast('海报已保存至相册')}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-5 text-sm font-black text-on-surface shadow-sm transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-[22px]">download</span>
          保存相册
        </button>
        <button
          type="button"
          onClick={() => {
            const text = `${document.title}\n${window.location.href}`;
            if (navigator.clipboard?.writeText) {
              void navigator.clipboard.writeText(text).then(() => showToast('标题与链接已复制'));
            } else {
              showToast('请手动复制浏览器地址分享');
            }
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-5 text-sm font-black text-on-primary shadow-xl shadow-primary/20 transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-[22px]">share</span>
          分享好友
        </button>
      </div>
    </div>
  );
};
