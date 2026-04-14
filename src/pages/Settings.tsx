import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Store, Shield, ChevronRight, Check, ToggleLeft, ToggleRight } from 'lucide-react';
import { useApp } from '../store/app-context';
import { mockStores } from '../data/mock-stores';

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between py-4 text-left"
    >
      <div>
        <p className="font-black text-sm">{label}</p>
        {description && <p className="text-xs text-on-surface-variant mt-0.5">{description}</p>}
      </div>
      {checked ? (
        <ToggleRight size={28} className="text-primary flex-shrink-0" />
      ) : (
        <ToggleLeft size={28} className="text-outline flex-shrink-0" />
      )}
    </button>
  );
}

export function SettingsPage() {
  const { state, dispatch } = useApp();

  const [notifyBooking, setNotifyBooking] = useState(true);
  const [notifyCourse, setNotifyCourse] = useState(true);
  const [notifyPayment, setNotifyPayment] = useState(true);
  const [notifySocial, setNotifySocial] = useState(false);

  const [showStorePicker, setShowStorePicker] = useState(false);

  const currentStore = mockStores.find((s) => s.id === state.currentStoreId) ?? mockStores[0];

  return (
    <div className="space-y-6 pb-28">
      {/* 当前门店 */}
      <section>
        <h3 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-3 px-1">
          当前门店
        </h3>
        <div className="rounded-[1.75rem] bg-white border border-outline/5 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowStorePicker(true)}
            className="flex w-full items-center gap-4 p-5"
          >
            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Store size={18} className="text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-black">{currentStore?.name ?? '未选择门店'}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{currentStore?.address}</p>
            </div>
            <ChevronRight size={18} className="text-outline flex-shrink-0" />
          </button>
        </div>
      </section>

      {/* 通知偏好 */}
      <section>
        <h3 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-3 px-1">
          通知偏好
        </h3>
        <div className="rounded-[1.75rem] bg-white border border-outline/5 shadow-sm px-5 divide-y divide-outline/5">
          <ToggleRow
            label="预约提醒"
            description="开课前 2h / 1h 推送提醒"
            checked={notifyBooking}
            onChange={setNotifyBooking}
          />
          <ToggleRow
            label="课程通知"
            description="上课核销与结课确认"
            checked={notifyCourse}
            onChange={setNotifyCourse}
          />
          <ToggleRow
            label="消费通知"
            description="每次扣费后推送"
            checked={notifyPayment}
            onChange={setNotifyPayment}
          />
          <ToggleRow
            label="社交互动"
            description="搭子结对、动态点赞等"
            checked={notifySocial}
            onChange={setNotifySocial}
          />
        </div>
      </section>

      {/* 账号信息 */}
      <section>
        <h3 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-3 px-1">
          账号信息
        </h3>
        <div className="rounded-[1.75rem] bg-white border border-outline/5 shadow-sm px-5 divide-y divide-outline/5">
          {[
            { label: '昵称', value: state.user.name },
            { label: '手机号', value: state.user.phone || '未绑定' },
            { label: '加入时间', value: state.user.joinDate || '—' },
            { label: '会员类型', value: `${state.user.cardType}会员` },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-4">
              <p className="text-sm font-black">{label}</p>
              <p className="text-sm text-on-surface-variant font-medium">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 隐私与安全（占位） */}
      <section>
        <h3 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-3 px-1">
          隐私与安全
        </h3>
        <div className="rounded-[1.75rem] bg-white border border-outline/5 shadow-sm overflow-hidden">
          <button type="button" className="flex w-full items-center gap-4 p-5">
            <div className="w-10 h-10 rounded-2xl bg-surface-container-low flex items-center justify-center flex-shrink-0">
              <Shield size={18} className="text-on-surface-variant" />
            </div>
            <p className="flex-1 text-left font-black text-sm">隐私政策与用户协议</p>
            <ChevronRight size={18} className="text-outline flex-shrink-0" />
          </button>
        </div>
      </section>

      {/* 门店选择底部弹层 */}
      {showStorePicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setShowStorePicker(false)}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full max-w-md rounded-t-3xl bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-xl font-black">选择门店</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {mockStores
                .filter((s) => s.status !== 'closed')
                .map((s) => {
                  const isSelected = s.id === state.currentStoreId;
                  const isSuspended = s.status === 'suspended';
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isSuspended}
                      onClick={() => {
                        dispatch({ type: 'SET_CURRENT_STORE', storeId: s.id });
                        setShowStorePicker(false);
                      }}
                      className={`w-full flex items-start gap-4 rounded-2xl p-4 text-left transition-all ${
                        isSelected
                          ? 'bg-primary/10 border-2 border-primary'
                          : isSuspended
                            ? 'bg-surface-container-low opacity-50 cursor-not-allowed'
                            : 'bg-surface-container-low'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-black text-sm">{s.name}</p>
                          {isSuspended && (
                            <span className="text-[10px] font-black text-error bg-error/10 px-2 py-0.5 rounded-full">
                              暂停营业
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant mt-0.5">{s.address}</p>
                        {!isSuspended && (
                          <p className="text-xs text-outline mt-0.5">{s.businessHours}</p>
                        )}
                      </div>
                      {isSelected && <Check size={18} className="text-primary flex-shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
