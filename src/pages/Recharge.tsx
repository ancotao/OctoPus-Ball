import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { RECHARGE_OPTIONS } from '../types';
import { recharge } from '../services/wallet-service';
import { useApp } from '../store/app-context';
import { useToast } from '../components/toast-context';

interface RechargeProps {
  onBack: () => void;
}

export function RechargePage({ onBack }: RechargeProps) {
  const { dispatch, state } = useApp();
  const { showToast } = useToast();
  const [custom, setCustom] = useState('');

  const applyRecharge = async (amount: number, bonus: number) => {
    const { delta } = await recharge(amount, bonus);
    dispatch({ type: 'ADD_BALANCE', delta });
    const newBalance = state.user.balance + delta;
    showToast(`充值成功！当前余额 ¥${newBalance}`);
    onBack();
  };

  return (
    <div className="space-y-8 pb-28">
      <div className="kinetic-gradient rounded-[2.5rem] p-8 text-white">
        <p className="text-[10px] font-black uppercase tracking-widest opacity-80">
          当前余额
        </p>
        <p className="text-4xl font-black font-headline mt-2">
          ¥{state.user.balance.toLocaleString()}
        </p>
      </div>

      <div>
        <h3 className="text-sm font-black text-on-surface-variant uppercase tracking-widest mb-4">
          快捷档位
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {RECHARGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => applyRecharge(opt.amount, opt.bonus)}
              className="bg-white border-2 border-outline/10 p-6 rounded-3xl flex flex-col items-center gap-1 active:border-primary active:bg-primary/5 transition-all shadow-sm"
            >
              <span className="text-2xl font-black font-headline">¥{opt.amount}</span>
              {opt.bonus > 0 && (
                <span className="text-[10px] font-black text-primary">
                  送 ¥{opt.bonus}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-black text-on-surface-variant uppercase tracking-widest mb-2">
          自定义金额（≥50）
        </h3>
        <input
          type="number"
          min={50}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="输入金额"
          className="w-full bg-white border border-outline/10 rounded-2xl py-4 px-4 text-lg font-black mb-3"
        />
        <button
          type="button"
          onClick={() => {
            const n = Number(custom);
            if (!n || n < 50) {
              showToast('请输入不少于 50 元的金额');
              return;
            }
            void applyRecharge(n, 0);
          }}
          className="w-full kinetic-gradient text-white py-5 rounded-[2rem] font-black flex items-center justify-center gap-2"
        >
          <Wallet size={20} /> 充值自定义金额
        </button>
      </div>
    </div>
  );
}
