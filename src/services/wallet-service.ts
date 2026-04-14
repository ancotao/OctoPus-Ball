/** 钱包服务 — 纯计算，不 mutate 任何模块变量，由调用方 dispatch ADD_BALANCE 到 AppContext */

export async function recharge(
  amount: number,
  bonus: number,
): Promise<{ delta: number }> {
  return { delta: amount + bonus };
}

export async function deduct(
  currentBalance: number,
  amount: number,
  _reason: string,
): Promise<{ delta: number }> {
  if (currentBalance < amount) {
    throw new Error('余额不足');
  }
  return { delta: -amount };
}
