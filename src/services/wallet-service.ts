import { mockUser } from '../data/mock-user';

export async function recharge(
  amount: number,
  bonus: number,
): Promise<{ newBalance: number }> {
  mockUser.balance += amount + bonus;
  return { newBalance: mockUser.balance };
}

export async function deduct(
  amount: number,
  _reason: string,
): Promise<{ newBalance: number }> {
  if (mockUser.balance < amount) {
    throw new Error('余额不足');
  }
  mockUser.balance -= amount;
  return { newBalance: mockUser.balance };
}

export async function getBalance(): Promise<number> {
  return mockUser.balance;
}
