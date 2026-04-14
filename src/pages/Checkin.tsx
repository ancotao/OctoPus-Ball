import { motion } from 'motion/react';
import { useState } from 'react';

interface CheckinPageProps {
  isCoach: boolean;
  onClose: () => void;
}

export const CheckinPage = ({ isCoach, onClose }: CheckinPageProps) => {
  const [status, setStatus] = useState<'idle' | 'started' | 'finished'>('idle');

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-4">
      <div className="flex flex-1 flex-col items-center justify-center space-y-8 py-4">
        {isCoach ? (
          <div className="w-full max-w-md space-y-8">
            <section className="grid grid-cols-2 gap-4">
              <div className="space-y-2 rounded-xl bg-surface-container-lowest p-6">
                <p className="text-sm font-medium text-on-surface-variant">今日带课时长</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-3xl font-bold text-on-surface">4.5</span>
                  <span className="text-xs text-on-surface-variant">小时</span>
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-container-lowest p-6">
                <p className="text-sm font-medium text-on-surface-variant">预计总收益</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-3xl font-bold text-primary">¥1,280</span>
                </div>
              </div>
            </section>

            {status === 'idle' ? (
              <section className="flex flex-col items-center space-y-6 rounded-xl bg-surface-container-lowest p-8 text-center">
                <div className="relative flex aspect-square w-full max-w-[280px] items-center justify-center overflow-hidden rounded-xl bg-surface-container-low">
                  <div className="pointer-events-none absolute inset-0 opacity-10">
                    <div
                      className="absolute left-0 top-0 h-full w-full scale-150 rotate-12 bg-[radial-gradient(circle,var(--color-primary)_1px,transparent_1px)]"
                      style={{ backgroundSize: '20px 20px' }}
                    />
                  </div>
                  <div className="relative z-10 rounded-lg bg-white p-4 shadow-sm">
                    <div className="relative flex h-48 w-48 items-center justify-center">
                      <span className="material-symbols-outlined text-6xl text-primary/40">qr_code_scanner</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="font-headline text-2xl font-bold text-on-background">准备开始课程？</h2>
                  <p className="px-2 text-sm text-on-surface-variant">
                    让学员扫描签到码完成核销，系统将自动记录带课时长。
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStatus('started')}
                  className="kinetic-gradient flex w-full items-center justify-center gap-2 rounded-xl py-5 text-lg font-bold text-white transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined">qr_code_2</span>
                  生成课程签到码
                </motion.button>
              </section>
            ) : status === 'started' ? (
              <section className="space-y-8 text-center">
                <div className="relative inline-block rounded-2xl bg-white p-8 shadow-xl">
                  <span className="material-symbols-outlined text-[200px] leading-none text-on-background/80">
                    qr_code_2
                  </span>
                  <div className="pointer-events-none absolute inset-0 rounded-2xl border-4 border-primary/20 animate-pulse" />
                </div>
                <div className="space-y-4">
                  <p className="animate-pulse text-lg font-black text-primary">● 课程进行中…</p>
                  <button
                    type="button"
                    onClick={() => setStatus('finished')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-error py-4 text-lg font-semibold text-white shadow-xl shadow-error/20 transition-transform active:scale-95"
                  >
                    <span className="material-symbols-outlined text-xl">cancel</span>
                    结束本次带课
                  </button>
                </div>
              </section>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-6 text-center"
              >
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                </div>
                <h3 className="font-headline text-2xl font-black text-on-background">本次授课已结束</h3>
                <p className="font-medium text-on-surface-variant">战力积分已发放至学员账户</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl bg-on-background px-8 py-4 font-black text-white"
                >
                  返回
                </button>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md space-y-10 text-center">
            <div className="space-y-2">
              <h2 className="font-headline text-3xl font-black tracking-tighter text-on-background">扫码进场</h2>
              <p className="text-sm font-medium text-on-surface-variant">请向教练出示会员码，或扫描场地签到码</p>
            </div>

            <div className="group relative inline-block rounded-[2rem] bg-white p-10 shadow-2xl">
              <span className="material-symbols-outlined text-[240px] leading-none text-on-background/85">
                qr_code_2
              </span>
              <div className="absolute inset-0 flex items-center justify-center rounded-[2rem] bg-white/90 opacity-0 transition-opacity group-hover:opacity-100">
                <div className="space-y-3 text-center">
                  <span className="material-symbols-outlined text-5xl text-primary">photo_camera</span>
                  <p className="font-black text-primary">点击扫描教练码</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-3xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined mx-auto mb-2 block text-primary text-2xl">timer</span>
                <p className="text-[10px] font-black opacity-60">学习时长</p>
                <p className="font-headline text-lg font-black italic">1.5h</p>
              </div>
              <div className="rounded-3xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined mx-auto mb-2 block text-2xl text-orange-500">bolt</span>
                <p className="text-[10px] font-black opacity-60">预计积分</p>
                <p className="font-headline text-lg font-black italic">+450</p>
              </div>
              <div className="rounded-3xl bg-surface-container-low p-4">
                <span
                  className="material-symbols-outlined mx-auto mb-2 block text-2xl text-amber-500"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <p className="text-[10px] font-black opacity-60">当前段位</p>
                <p className="font-headline text-lg font-black italic">黄金</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
