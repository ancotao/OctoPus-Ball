import { useState } from 'react';
import { Shield, Snowflake, Share2 } from 'lucide-react';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';

export function SubCardManagePage() {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [limitInput, setLimitInput] = useState('');

  const cards = state.user.subCards;

  const updateLimit = (id: string) => {
    const n = Number(limitInput);
    if (!n || n < 0) {
      showToast('请输入有效额度');
      return;
    }
    const next = state.user.subCards.map((c) =>
      c.id === id ? { ...c, monthlyLimit: n } : c,
    );
    dispatch({ type: 'UPDATE_USER', user: { subCards: next } });
    showToast('月度额度已更新');
    setEditingId(null);
  };

  const toggleFreeze = (id: string) => {
    const next = state.user.subCards.map((c) =>
      c.id === id
        ? { ...c, status: c.status === 'frozen' ? 'active' : 'frozen' }
        : c,
    );
    dispatch({ type: 'UPDATE_USER', user: { subCards: next } });
    showToast('副卡状态已更新');
  };

  return (
    <div className="space-y-6 pb-28">
      <p className="text-sm text-on-surface-variant font-medium">
        主卡最多绑定 3 张副卡，消费计入主卡余额，可为每张卡单独设置月度上限。
      </p>

      {cards.map((c) => (
        <div
          key={c.id}
          className="bg-white rounded-[2rem] p-6 border border-outline/5 shadow-sm"
        >
          <div className="flex gap-4 items-start">
            <img
              src={c.holderAvatar}
              alt={c.holderName}
              className="w-16 h-16 rounded-2xl object-cover"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-lg truncate">{c.holderName}</h3>
              <p className="text-xs text-on-surface-variant font-bold mt-1">
                本月已用 ¥{c.monthlyUsed} / 限额 ¥{c.monthlyLimit}
              </p>
              <p className="text-[10px] text-primary font-black mt-2">
                {c.status === 'frozen' ? '已冻结' : '使用中'}
                {c.isMinor ? ' · 未成年' : ''}
              </p>
            </div>
          </div>

          {editingId === c.id ? (
            <div className="flex gap-2 mt-4">
              <input
                type="number"
                className="flex-1 bg-surface-container rounded-xl px-3 py-2 font-bold"
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                placeholder="新月度限额"
              />
              <button
                type="button"
                onClick={() => updateLimit(c.id)}
                className="bg-primary text-white px-4 rounded-xl font-black text-sm"
              >
                保存
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-3 text-on-surface-variant font-bold text-sm"
              >
                取消
              </button>
            </div>
          ) : (
            <div className="flex gap-2 mt-4 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setEditingId(c.id);
                  setLimitInput(String(c.monthlyLimit));
                }}
                className="flex-1 py-3 bg-surface-container rounded-2xl font-black text-sm flex items-center justify-center gap-2"
              >
                <Shield size={16} /> 调整额度
              </button>
              <button
                type="button"
                onClick={() => toggleFreeze(c.id)}
                className="flex-1 py-3 bg-surface-container rounded-2xl font-black text-sm flex items-center justify-center gap-2"
              >
                <Snowflake size={16} />
                {c.status === 'frozen' ? '解冻' : '冻结'}
              </button>
            </div>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          showToast('微信分享赠送副卡：请使用小程序「分享给朋友」能力接入后开放')
        }
        className="w-full py-5 rounded-[2rem] border-2 border-dashed border-primary/30 text-primary font-black flex items-center justify-center gap-2"
      >
        <Share2 size={20} /> 赠送新副卡
      </button>
    </div>
  );
}
