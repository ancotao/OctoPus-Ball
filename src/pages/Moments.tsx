import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import type { Moment, MomentType, PageId } from '../types';

export type PublishMomentPayload = {
  content: string;
  images: string[];
  tags: string[];
  type: MomentType;
  location?: string;
};
import { Modal } from '../components/Modal';
import { useToast } from '../components/toast-context';

const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&q=60';

interface MomentsPageProps {
  moments: Moment[];
  onNavigate: (page: PageId) => void;
  onPublish?: (payload: PublishMomentPayload) => void | Promise<void>;
}

function likeIconForType(t: MomentType) {
  if (t === 'tips') return 'chat_bubble';
  return 'favorite';
}

export const MomentsPage = ({ moments, onNavigate, onPublish }: MomentsPageProps) => {
  const { showToast } = useToast();
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const [postContent, setPostContent] = useState('');
  const [draftImages, setDraftImages] = useState<string[]>([]);
  const [postLocation, setPostLocation] = useState('');
  const locationPresets = ['', '朝阳网球中心', '静安体育中心', '徐汇滨江运动场'];

  const canPublish = useMemo(
    () => postContent.trim().length > 0 || draftImages.length > 0,
    [postContent, draftImages.length],
  );

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const closePostModal = () => {
    setIsPostModalOpen(false);
    setPostContent('');
    setDraftImages([]);
    setPostLocation('');
  };

  const handlePublish = async () => {
    if (!canPublish) {
      showToast('请填写文字或添加图片');
      return;
    }
    const locHint = postLocation ? ` · ${postLocation}` : '';
    try {
      if (onPublish) {
        await onPublish({
          content: postContent.trim(),
          images: [...draftImages],
          tags: [],
          type: 'daily',
          location: postLocation.trim() || undefined,
        });
      }
      showToast(`发布成功${locHint}`);
      closePostModal();
    } catch {
      showToast('发布失败，请稍后重试');
    }
  };

  const addImageSlot = () => {
    if (draftImages.length >= 9) return;
    setDraftImages((prev) => [...prev, PLACEHOLDER_IMG]);
  };

  const removeImageAt = (index: number) => {
    setDraftImages((prev) => prev.filter((_, i) => i !== index));
  };

  const gridSlots = useMemo((): Array<
    { kind: 'img'; src: string; index: number } | { kind: 'add' }
  > => {
    const slots: Array<{ kind: 'img'; src: string; index: number } | { kind: 'add' }> = [];
    draftImages.forEach((src, index) => {
      slots.push({ kind: 'img', src, index });
    });
    if (draftImages.length < 9) {
      slots.push({ kind: 'add' });
    }
    return slots;
  }, [draftImages]);

  return (
    <div className="space-y-6 pb-8">
      <section className="mb-2 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-headline text-3xl font-extrabold tracking-tight text-on-background">
              Moments <span className="text-primary">动态</span>
            </h2>
            <p className="text-on-surface-variant font-medium text-sm mt-1">
              见证每一个网球瞬间，连接每一位运动同好。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('poster')}
            className="shrink-0 flex items-center gap-1.5 rounded-2xl bg-on-background px-4 py-2.5 text-xs font-black text-white shadow-lg active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]">ios_share</span>
            海报
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-primary-container px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-on-primary-container">
            Live
          </span>
          <span className="rounded-full bg-surface-container px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
            Top Ranking
          </span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        {moments.map((moment) => (
          <motion.article
            key={moment.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface-container-lowest rounded-xl overflow-hidden flex flex-col hover:scale-[1.02] transition-transform duration-300"
          >
            {moment.type === 'levelup' || moment.type === 'achievement' ? (
              <div className="relative p-6 bg-gradient-to-br from-primary to-primary-dim text-on-primary flex flex-col items-center justify-center aspect-square text-center overflow-hidden">
                <div className="absolute -top-4 -right-4 opacity-10 rotate-12 pointer-events-none">
                  <span className="material-symbols-outlined text-9xl">military_tech</span>
                </div>
                <span
                  className="material-symbols-outlined text-5xl mb-2 relative"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  military_tech
                </span>
                <h4 className="font-headline font-black text-2xl italic tracking-tighter relative">
                  {moment.type === 'levelup' ? 'LEVEL UP!' : '成就解锁'}
                </h4>
                <p className="text-xs font-bold opacity-90 mt-1 uppercase tracking-widest relative">
                  {moment.type === 'levelup' ? `晋升至 ${moment.userRank}` : moment.tags[0] ?? '新成就'}
                </p>
              </div>
            ) : moment.type === 'tips' && moment.images[0] ? (
              <div className="relative">
                <img
                  src={moment.images[0]}
                  alt=""
                  className="w-full aspect-video object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="absolute top-3 left-3 rounded-full bg-secondary px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                  COACH TIPS
                </div>
              </div>
            ) : moment.images[0] ? (
              <div className="relative">
                <img
                  src={moment.images[0]}
                  alt=""
                  className="w-full aspect-[3/4] object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                {moment.location && (
                  <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg bg-white/70 px-2 py-1 backdrop-blur-md">
                    <span
                      className="material-symbols-outlined text-[14px] text-primary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      location_on
                    </span>
                    <span className="text-[10px] font-bold text-on-surface">{moment.location}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 kinetic-gradient text-white flex flex-col items-center justify-center text-center aspect-square">
                <span className="material-symbols-outlined text-5xl mb-2 opacity-90">emoji_events</span>
                <h4 className="font-headline font-black text-xl italic leading-none">运动瞬间</h4>
              </div>
            )}

            <div className="p-4 space-y-2">
              <p className="text-sm font-semibold leading-snug line-clamp-3 text-on-background">{moment.content}</p>
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-full border border-dashed border-outline-variant/30 flex items-center justify-center p-[1px] shrink-0">
                    <img
                      src={moment.userAvatar}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold truncate ${moment.type === 'tips' ? 'text-primary uppercase' : 'text-on-surface-variant'}`}
                  >
                    {moment.userName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLike(moment.id)}
                  className={`flex items-center gap-1 shrink-0 ${likedIds.has(moment.id) ? 'text-primary' : 'text-on-surface-variant'}`}
                >
                  <span className="material-symbols-outlined text-sm">{likeIconForType(moment.type)}</span>
                  <span className="text-[10px] font-bold">
                    {moment.likes + (likedIds.has(moment.id) ? 1 : 0)}
                  </span>
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setIsPostModalOpen(true)}
        className="fixed bottom-28 right-6 z-40 flex items-center gap-2 rounded-full bg-gradient-to-br from-primary to-primary-dim px-4 py-4 text-white shadow-[0_12px_32px_rgba(0,106,52,0.3)] transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <span className="material-symbols-outlined font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
          auto_awesome
        </span>
        <span className="text-sm font-bold pr-1">发动态</span>
      </button>

      <Modal
        isOpen={isPostModalOpen}
        onClose={closePostModal}
        header={
          <div className="flex shrink-0 items-center justify-between px-2 pt-3 pb-3 border-b border-outline/10 bg-white">
            <button
              type="button"
              onClick={closePostModal}
              className="min-w-[4rem] py-2 text-left text-[17px] text-on-background font-normal active:opacity-60"
            >
              取消
            </button>
            <span className="text-[15px] font-bold text-on-surface-variant pointer-events-none">
              分享运动瞬间
            </span>
            <button
              type="button"
              onClick={handlePublish}
              disabled={!canPublish}
              className="min-w-[4rem] py-2 text-right text-[17px] font-semibold text-primary disabled:text-on-surface-variant/35 disabled:font-normal"
            >
              发表
            </button>
          </div>
        }
        bodyClassName="pt-4"
      >
        <div className="space-y-0">
          <textarea
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="这一刻的想法..."
            rows={5}
            className="w-full resize-none bg-transparent text-[17px] leading-relaxed text-on-background placeholder:text-on-surface-variant/50 focus:outline-none"
          />

          <div className="grid grid-cols-3 gap-2 mt-4">
            {gridSlots.map((slot) =>
              slot.kind === 'add' ? (
                <button
                  key="add"
                  type="button"
                  onClick={addImageSlot}
                  className="aspect-square rounded-md bg-surface-container/80 border border-dashed border-outline/25 flex items-center justify-center active:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/45">add</span>
                </button>
              ) : (
                <div key={`img-${slot.index}`} className="relative aspect-square rounded-md overflow-hidden bg-surface-container">
                  <img
                    src={slot.src}
                    alt=""
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => removeImageAt(slot.index)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white text-xs leading-5 font-bold"
                    aria-label="删除"
                  >
                    ×
                  </button>
                </div>
              ),
            )}
          </div>

          <div className="mt-6 border-t border-outline/10 pt-2">
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">所在位置</p>
            <div className="flex flex-wrap gap-2">
              {locationPresets.map((loc) => (
                <button
                  key={loc || 'none'}
                  type="button"
                  onClick={() => {
                    setPostLocation(loc);
                    showToast(loc ? `已选择：${loc}` : '不显示位置');
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    postLocation === loc
                      ? 'bg-primary text-white'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {loc || '不显示'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
