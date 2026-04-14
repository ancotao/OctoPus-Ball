import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { PartnerRequest, SportType } from '../types';
import { SPORT_TYPES } from '../types';
import { Modal } from '../components/Modal';
import { useToast } from '../components/toast-context';
import { useApp } from '../store/app-context';

const MIcon = ({ name, className = '', fill = false }: { name: string; className?: string; fill?: boolean }) => (
  <span
    className={`material-symbols-outlined ${className}`}
    style={fill ? { fontVariationSettings: "'FILL' 1" } : undefined}
  >
    {name}
  </span>
);

const TIME_FILTERS = ['全部', '今天', '明天', '本周'] as const;

function isToday(d: string) {
  return d === new Date().toISOString().slice(0, 10);
}
function isTomorrow(d: string) {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return d === t.toISOString().slice(0, 10);
}
function isThisWeek(d: string) {
  const now = new Date();
  const day = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - day + 1);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  const target = new Date(d);
  return target >= monday && target <= sunday;
}

function formatRelativeTime(iso: string): string {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

interface PartnerPageProps {
  partners: PartnerRequest[];
}

export const PartnerPage = ({ partners }: PartnerPageProps) => {
  const { showToast } = useToast();
  const { state } = useApp();
  const { user } = state;
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedSport, setSelectedSport] = useState('全部');
  const [selectedTime, setSelectedTime] = useState<typeof TIME_FILTERS[number]>('全部');
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [extraPartners, setExtraPartners] = useState<PartnerRequest[]>([]);

  const [postSport, setPostSport] = useState<SportType>('羽毛球');
  const [postDate, setPostDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [postStart, setPostStart] = useState('19:00');
  const [postEnd, setPostEnd] = useState('21:00');
  const [postMaxPeople, setPostMaxPeople] = useState(4);
  const [postDesc, setPostDesc] = useState('');

  const allPartners = useMemo(() => [...extraPartners, ...partners], [extraPartners, partners]);

  const filteredPartners = allPartners.filter((p) => {
    if (selectedSport !== '全部' && p.sport !== selectedSport) return false;
    if (selectedTime === '今天' && !isToday(p.date)) return false;
    if (selectedTime === '明天' && !isTomorrow(p.date)) return false;
    if (selectedTime === '本周' && !isThisWeek(p.date)) return false;
    return true;
  });

  const handleMatch = (req: PartnerRequest) => {
    if (req.currentPeople >= req.maxPeople) {
      showToast('该场已约满');
      return;
    }
    setMatchedId(req.id);
    showToast('已加入组队，请按约定时间到店集合');
    setTimeout(() => setMatchedId(null), 3000);
  };

  const copyPartnerShare = (req: PartnerRequest) => {
    const text = `【章鱼波波｜组队】${req.sport}\n时间：${req.date} ${req.startTime}–${req.endTime}\n人数：${req.currentPeople}/${req.maxPeople}（含发起人）\n${req.description || '（无补充说明）'}\n无需私聊，到场集合即可。`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() =>
        showToast('文案已复制，可粘贴到微信分享给球友'),
      );
    } else {
      showToast('请手动复制需求文案分享');
    }
  };

  return (
    <div className="space-y-6 pb-8 relative">
      {/* Title + Publish */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-headline text-4xl font-extrabold text-on-background tracking-tighter">搭子广场</h2>
          <p className="text-on-surface-variant font-medium text-sm mt-1">
            发布时请填写活动日期、时段与组队人数；到场集合即可，无需站内聊天。
          </p>
        </div>
        <button
          onClick={() => setIsPostModalOpen(true)}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-transform"
        >
          <MIcon name="add_circle" className="text-[20px]" />
          发布组队
        </button>
      </div>

      {/* Sport Filter */}
      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {['全部', ...SPORT_TYPES].map((sport) => (
          <button
            key={sport}
            onClick={() => setSelectedSport(sport)}
            className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
              selectedSport === sport
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-surface-container-highest/50 text-on-surface'
            }`}
          >
            {sport}
          </button>
        ))}
      </div>

      {/* Time Filter */}
      <div className="flex gap-2">
        {TIME_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setSelectedTime(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              selectedTime === t
                ? 'bg-primary text-white'
                : 'bg-surface-container-low text-on-surface-variant'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-6">
        {filteredPartners.map((req, idx) => {
          const isFull = req.currentPeople >= req.maxPeople;
          const isHighlight = idx % 3 === 1;
          const hasRespondents = req.currentPeople > 2;

          if (isHighlight) {
            return (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-primary-container p-6 rounded-3xl relative overflow-hidden group"
              >
                <div className="absolute -bottom-10 -right-10 opacity-10">
                  <MIcon name="sports_basketball" className="text-[200px]" />
                </div>
                <div className="flex items-start justify-between mb-4 relative z-10">
                  <div className="flex gap-4">
                    <img
                      src={req.userAvatar}
                      alt={req.userName}
                      className="w-14 h-14 rounded-2xl object-cover"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                    <div>
                      <h3 className="font-bold text-lg text-on-primary-container">{req.userName}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-white/40 text-on-primary-container text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                          {req.userRank}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-on-primary-container/60 text-xs font-semibold">
                    {formatRelativeTime(req.createdAt)}
                  </span>
                </div>
                <p className="text-on-primary-container font-bold text-lg leading-snug mb-2 relative z-10">
                  <span className="opacity-70">#{req.sport}#</span> {req.description}
                </p>
                <p className="text-on-primary-container/70 text-sm font-medium mb-6 relative z-10">
                  {req.date} {req.startTime}–{req.endTime} · {req.currentPeople}/{req.maxPeople}人
                </p>
                <div className="flex items-center gap-4 relative z-10">
                  <button
                    onClick={() => handleMatch(req)}
                    disabled={matchedId === req.id || isFull}
                    className="flex-1 bg-on-primary-container text-white py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-[0.98]"
                  >
                    {matchedId === req.id ? '已加入' : isFull ? '人数已满' : '组队加入'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyPartnerShare(req)}
                    className="bg-white/30 text-on-primary-container p-3 rounded-2xl backdrop-blur-md"
                  >
                    <MIcon name="share" />
                  </button>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_12px_32px_rgba(37,47,61,0.06)] relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div className="flex gap-4">
                  <div className="relative">
                    <img
                      src={req.userAvatar}
                      alt={req.userName}
                      className={`w-14 h-14 rounded-2xl object-cover border-2 border-primary-container ${hasRespondents ? 'grayscale group-hover:grayscale-0 transition-all duration-300' : ''}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-primary w-5 h-5 rounded-full flex items-center justify-center border-2 border-surface-container-lowest">
                      <MIcon name="verified" className="text-[12px] text-white" fill />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-on-background">{req.userName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-surface-container-high text-on-surface-variant text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        {req.userRank}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-on-surface-variant text-xs font-semibold">
                  {formatRelativeTime(req.createdAt)}
                </span>
              </div>
              <p className="text-on-surface font-medium leading-relaxed mb-2 relative z-10">
                <span className="text-primary font-black mr-1">#{req.sport}#</span>
                {req.description}
              </p>
              <p className="text-on-surface-variant text-sm font-medium mb-4 relative z-10">
                {req.date} {req.startTime}–{req.endTime} · {req.currentPeople}/{req.maxPeople}人
              </p>

              {hasRespondents && (
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex -space-x-3">
                    <div className="w-8 h-8 rounded-full bg-surface-container-high border-2 border-surface-container-lowest flex items-center justify-center text-[10px] font-bold">
                      +{req.currentPeople}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-on-surface-variant ml-2 uppercase tracking-widest">
                    已有 {req.currentPeople} 人响应
                  </span>
                </div>
              )}

              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleMatch(req)}
                  disabled={matchedId === req.id || isFull}
                  className={`flex-1 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-opacity active:scale-[0.98] ${
                    matchedId === req.id
                      ? 'bg-emerald-600 text-white'
                      : isFull
                        ? 'bg-surface-container-high text-on-surface-variant cursor-not-allowed'
                        : 'bg-primary text-white hover:opacity-90'
                  }`}
                >
                  {matchedId === req.id ? (
                    <>已加入 <MIcon name="check_circle" className="text-[18px]" fill /></>
                  ) : isFull ? (
                    '人数已满'
                  ) : (
                    <>
                      组队加入 <MIcon name="group_add" className="text-[18px]" />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copyPartnerShare(req)}
                  className="bg-surface-container-highest text-on-surface p-3 rounded-2xl hover:bg-surface-container-high transition-colors"
                  aria-label="复制分享文案"
                >
                  <MIcon name="share" />
                </button>
              </div>
            </motion.div>
          );
        })}

        {filteredPartners.length === 0 && (
          <div className="text-center py-20 text-on-surface-variant">
            <MIcon name="search_off" className="text-[48px] opacity-30" />
            <p className="mt-4 font-bold">暂无匹配的搭子需求</p>
            <p className="text-sm mt-1">试试调整筛选条件或发布新需求</p>
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setIsPostModalOpen(true)}
        className="fixed bottom-28 right-6 z-30 w-14 h-14 kinetic-gradient rounded-full flex items-center justify-center text-white shadow-xl shadow-primary/30 hover:scale-110 active:scale-95 transition-transform"
      >
        <MIcon name="add" className="text-[28px]" />
      </button>

      {/* Publish Modal */}
      <Modal isOpen={isPostModalOpen} onClose={() => setIsPostModalOpen(false)} title="发布组队需求">
        <div className="space-y-6">
          <p className="text-xs font-medium text-on-surface-variant leading-relaxed">
            请填写活动日期、开始与结束时间、组队总人数（至少 2 人）。说明文字选填。
          </p>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">选择运动</label>
            <div className="grid grid-cols-3 gap-2">
              {SPORT_TYPES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPostSport(s)}
                  className={`py-3 rounded-xl text-sm font-bold transition-colors ${
                    postSport === s ? 'bg-primary text-white' : 'bg-surface-container text-on-surface'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">活动日期</label>
            <input
              type="date"
              value={postDate}
              onChange={(e) => setPostDate(e.target.value)}
              className="w-full bg-surface-container-low rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">
              组队人数（含您，2–50 人）
            </label>
            <input
              type="number"
              min={2}
              max={50}
              value={postMaxPeople}
              onChange={(e) => {
                const v = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(v)) setPostMaxPeople(Math.min(50, Math.max(2, v)));
              }}
              className="w-full bg-surface-container-low rounded-2xl px-4 py-3 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">开始时间</label>
              <input
                type="time"
                value={postStart}
                onChange={(e) => setPostStart(e.target.value)}
                className="w-full bg-surface-container-low rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">结束时间</label>
              <input
                type="time"
                value={postEnd}
                onChange={(e) => setPostEnd(e.target.value)}
                className="w-full bg-surface-container-low rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">
              补充说明（选填）
            </label>
            <textarea
              value={postDesc}
              onChange={(e) => setPostDesc(e.target.value)}
              placeholder="例如：水平、集合点、双打轮转等（可不填）"
              className="w-full bg-surface-container-low rounded-2xl p-4 text-sm font-medium h-32 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!postDate) {
                showToast('请选择活动日期');
                return;
              }
              if (!postStart || !postEnd) {
                showToast('请填写开始与结束时间');
                return;
              }
              if (postStart >= postEnd) {
                showToast('结束时间须晚于开始时间');
                return;
              }
              if (postMaxPeople < 2) {
                showToast('组队至少 2 人');
                return;
              }
              const desc = postDesc.trim();
              const newReq: PartnerRequest = {
                id: `partner-${Date.now()}`,
                userId: user.id,
                userName: user.name,
                userAvatar: user.avatar,
                userRank: user.rank,
                sport: postSport,
                date: postDate,
                startTime: postStart,
                endTime: postEnd,
                maxPeople: postMaxPeople,
                currentPeople: 1,
                description: desc || `【${postSport}】组队约球`,
                status: 'open',
                respondents: [],
                createdAt: new Date().toISOString(),
              };
              setExtraPartners((prev) => [newReq, ...prev]);
              showToast('发布成功！');
              setPostDesc('');
              setIsPostModalOpen(false);
            }}
            className="w-full kinetic-gradient text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            立即发布
          </button>
        </div>
      </Modal>
    </div>
  );
};
