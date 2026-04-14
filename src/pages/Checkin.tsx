import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../store/app-context';
import { addPoints } from '../services/point-service';
import { useToast } from '../components/toast-context';

interface CheckinPageProps {
  isCoach: boolean;
  onClose: () => void;
}

type CoachStatus = 'idle' | 'started' | 'finished';
type MemberStatus = 'idle' | 'scanning' | 'in_class' | 'confirmed';

function buildQrPayload(storeId: string, coachId: string, nonce: string, exp: number) {
  return JSON.stringify({ storeId, coachId, nonce, exp });
}

function genNonce() {
  return Math.random().toString(36).slice(2, 10);
}

export const CheckinPage = ({ isCoach, onClose }: CheckinPageProps) => {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const { user, currentStoreId } = state;

  // ── 教练端状态 ──
  const [coachStatus, setCoachStatus] = useState<CoachStatus>('idle');
  const [qrNonce, setQrNonce] = useState(genNonce);
  const [qrExp, setQrExp] = useState(() => Date.now() + 60_000);
  const [ttl, setTtl] = useState(60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 会员端状态 ──
  const [memberStatus, setMemberStatus] = useState<MemberStatus>('idle');
  const [classSec, setClassSec] = useState(0);
  const classTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [starRating, setStarRating] = useState(0);

  // QR 每 60 秒轮转
  useEffect(() => {
    if (coachStatus !== 'started') return;
    timerRef.current = setInterval(() => {
      setTtl((t) => {
        if (t <= 1) {
          setQrNonce(genNonce());
          setQrExp(Date.now() + 60_000);
          return 60;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [coachStatus]);

  // 教练授课计时
  useEffect(() => {
    if (coachStatus !== 'started') { setElapsedSec(0); return; }
    elapsedRef.current = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => { if (elapsedRef.current) clearInterval(elapsedRef.current); };
  }, [coachStatus]);

  // 会员上课计时
  useEffect(() => {
    if (memberStatus !== 'in_class') { setClassSec(0); return; }
    classTimerRef.current = setInterval(() => setClassSec((s) => s + 1), 1000);
    return () => { if (classTimerRef.current) clearInterval(classTimerRef.current); };
  }, [memberStatus]);

  function fmtTime(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // 会员模拟扫码（演示：直接进入上课状态）
  const handleMemberScan = () => {
    setMemberStatus('in_class');
    showToast('扫码成功！课程开始');
  };

  // 教练结束课程 → 触发会员确认弹窗
  const handleCoachEnd = () => {
    setCoachStatus('finished');
    if (memberStatus === 'in_class') setShowReview(true);
  };

  // 会员确认结课 + 发放战力积分
  const handleConfirmEnd = async () => {
    setShowReview(false);
    setMemberStatus('confirmed');
    const pts = 20;
    const { delta } = await addPoints(user.id, 'course_complete', pts, `完成课程 +${pts}`);
    dispatch({ type: 'ADD_POINTS', delta });
    showToast(`课程完成！获得 +${pts} 战力积分`);
  };

  const qrPayload = buildQrPayload(currentStoreId, user.id, qrNonce, qrExp);

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-4">
      <div className="flex flex-1 flex-col items-center justify-center space-y-8 py-4">
        {isCoach ? (
          /* ═══════════ 教练端 ═══════════ */
          <div className="w-full max-w-md space-y-8">
            {/* 概览卡片 */}
            <section className="grid grid-cols-2 gap-4">
              <div className="space-y-2 rounded-xl bg-surface-container-lowest p-6">
                <p className="text-sm font-medium text-on-surface-variant">今日带课时长</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-3xl font-bold text-on-surface">
                    {coachStatus === 'started' ? fmtTime(elapsedSec) : '0:00'}
                  </span>
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-container-lowest p-6">
                <p className="text-sm font-medium text-on-surface-variant">预计总收益</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-3xl font-bold text-primary">¥1,280</span>
                </div>
              </div>
            </section>

            {coachStatus === 'idle' && (
              <section className="flex flex-col items-center space-y-6 rounded-xl bg-surface-container-lowest p-8 text-center">
                <div className="space-y-2">
                  <h2 className="font-headline text-2xl font-bold text-on-background">准备开始课程？</h2>
                  <p className="px-2 text-sm text-on-surface-variant">
                    生成动态核销码，让学员扫描完成上课签到。
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setCoachStatus('started'); setQrNonce(genNonce()); setQrExp(Date.now() + 60_000); setTtl(60); }}
                  className="kinetic-gradient flex w-full items-center justify-center gap-2 rounded-xl py-5 text-lg font-bold text-white"
                >
                  <span className="material-symbols-outlined">qr_code_2</span>
                  生成课程签到码
                </motion.button>
              </section>
            )}

            {coachStatus === 'started' && (
              <section className="space-y-6 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="rounded-2xl bg-white p-6 shadow-xl">
                    <QRCodeSVG value={qrPayload} size={200} fgColor="#006a34" />
                  </div>
                  <p className="text-sm font-black text-on-surface-variant">
                    二维码有效期 <span className="text-primary">{ttl}s</span>（自动刷新）
                  </p>
                  <p className="animate-pulse text-lg font-black text-primary">
                    ● 上课中 {fmtTime(elapsedSec)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCoachEnd}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-error py-4 text-lg font-semibold text-white shadow-xl shadow-error/20 active:scale-95"
                >
                  <span className="material-symbols-outlined text-xl">cancel</span>
                  结束本次带课
                </button>
              </section>
            )}

            {coachStatus === 'finished' && (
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
                <button type="button" onClick={onClose} className="rounded-2xl bg-on-background px-8 py-4 font-black text-white">
                  返回
                </button>
              </motion.div>
            )}
          </div>
        ) : (
          /* ═══════════ 会员端 ═══════════ */
          <div className="w-full max-w-md space-y-8 text-center">
            {memberStatus === 'idle' && (
              <>
                <div className="space-y-2">
                  <h2 className="font-headline text-3xl font-black tracking-tighter text-on-background">扫码上课</h2>
                  <p className="text-sm font-medium text-on-surface-variant">扫描教练出示的课程签到码</p>
                </div>
                <div
                  className="group relative inline-block cursor-pointer rounded-[2rem] bg-white p-10 shadow-2xl"
                  onClick={handleMemberScan}
                >
                  <span className="material-symbols-outlined text-[240px] leading-none text-on-background/85">
                    qr_code_scanner
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center rounded-[2rem] bg-white/90 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="space-y-3 text-center">
                      <span className="material-symbols-outlined text-5xl text-primary">photo_camera</span>
                      <p className="font-black text-primary">点击模拟扫码</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-3xl bg-surface-container-low p-4">
                    <span className="material-symbols-outlined mx-auto mb-2 block text-primary text-2xl">timer</span>
                    <p className="text-[10px] font-black opacity-60">上次时长</p>
                    <p className="font-headline text-lg font-black italic">1.5h</p>
                  </div>
                  <div className="rounded-3xl bg-surface-container-low p-4">
                    <span className="material-symbols-outlined mx-auto mb-2 block text-2xl text-orange-500">bolt</span>
                    <p className="text-[10px] font-black opacity-60">累计积分</p>
                    <p className="font-headline text-lg font-black italic">{user.battlePoints}</p>
                  </div>
                  <div className="rounded-3xl bg-surface-container-low p-4">
                    <span className="material-symbols-outlined mx-auto mb-2 block text-2xl text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <p className="text-[10px] font-black opacity-60">当前段位</p>
                    <p className="font-headline text-lg font-black italic">{user.rank.slice(2)}</p>
                  </div>
                </div>
              </>
            )}

            {memberStatus === 'in_class' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary/10">
                  <span className="material-symbols-outlined text-6xl text-primary animate-pulse">fitness_center</span>
                </div>
                <h2 className="font-headline text-2xl font-black text-on-background">课程进行中</h2>
                <p className="font-headline text-4xl font-black text-primary">{fmtTime(classSec)}</p>
                <p className="text-sm text-on-surface-variant">等待教练结束课程…</p>
                <button type="button" onClick={() => setShowReview(true)} className="rounded-2xl border-2 border-outline/20 px-8 py-3 text-sm font-black text-on-surface-variant">
                  模拟教练结束（演示用）
                </button>
              </motion.div>
            )}

            {memberStatus === 'confirmed' && (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                </div>
                <h3 className="font-headline text-2xl font-black text-on-background">课程完成！</h3>
                <p className="text-on-surface-variant font-medium">战力积分已发放，继续加油！</p>
                <button type="button" onClick={onClose} className="rounded-2xl bg-on-background px-8 py-4 font-black text-white">返回</button>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* 会员确认结课弹窗 */}
      <AnimatePresence>
        {showReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="w-full max-w-md rounded-t-3xl bg-white p-8 space-y-6"
            >
              <h3 className="font-headline text-2xl font-black text-center">课程结束确认</h3>
              <p className="text-center text-on-surface-variant">上课时长 {fmtTime(classSec)}，完成后获得 <span className="font-black text-primary">+20 战力积分</span></p>
              <div className="space-y-2">
                <p className="text-sm font-black text-on-surface-variant text-center">给本次教练评分（可选）</p>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setStarRating(s)}
                      className={`text-3xl transition-transform active:scale-110 ${s <= starRating ? 'text-amber-400' : 'text-outline'}`}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={handleConfirmEnd}
                  className="kinetic-gradient rounded-2xl py-4 font-black text-white">
                  确认完成
                </button>
                <button type="button" onClick={() => { setShowReview(false); void handleConfirmEnd(); }}
                  className="rounded-2xl border-2 border-outline/20 py-4 font-black text-on-surface-variant">
                  跳过评价
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
