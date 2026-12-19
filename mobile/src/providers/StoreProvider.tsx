import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Budget, Category, SavingsGoal, Transaction } from '@/src/db/types';
import { newId } from '@/src/lib/id';

const KEY = 'finku-data-v1';

function defaultCategories(): Category[] {
  const now = new Date().toISOString();
  return [
    { id: 'cat-food', name: 'Food', color: '#FF5DA2', emoji: '🍜', created_at: now },
    { id: 'cat-entertainment', name: 'Entertainment', color: '#FFC53D', emoji: '🎮', created_at: now },
    { id: 'cat-books', name: 'Books', color: '#4EA8FF', emoji: '📚', created_at: now },
    { id: 'cat-transport', name: 'Transport', color: '#59D07C', emoji: '🚌', created_at: now },
    { id: 'cat-income', name: 'Allowance', color: '#9B8CFF', emoji: '💸', created_at: now },
  ];
}

interface Data {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  goal: SavingsGoal | null;
}

const EMPTY: Data = { transactions: [], categories: [], budgets: [], goal: null };

interface Store extends Data {
  ready: boolean;
  addTransaction: (t: {
    amount: number;
    description: string;
    type: Transaction['type'];
    category_id: string | null;
  }) => void;
  deleteTransaction: (id: string) => void;
  setDebt: (id: string, value: boolean) => void;
  saveGoal: (g: { monthly_income: number; daily_limit: number }) => void;
  addCategory: (c: { name: string; color: string; emoji: string }) => void;
  deleteCategory: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

/** All app data lives on the device (AsyncStorage). No account, no backend. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const p = raw ? JSON.parse(raw) : null;
        setData({
          transactions: Array.isArray(p?.transactions) ? p.transactions : [],
          categories: Array.isArray(p?.categories) ? p.categories : defaultCategories(),
          budgets: Array.isArray(p?.budgets) ? p.budgets : [],
          goal: p?.goal ?? null,
        });
      } catch {
        // Corrupt storage — fall back to a fresh start.
        setData({ ...EMPTY, categories: defaultCategories() });
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const value = useMemo<Store>(
    () => ({
      ...data,
      ready,
      addTransaction: (t) =>
        setData((d) => {
          const now = new Date().toISOString();
          const row: Transaction = {
            id: newId(),
            is_debt: false,
            spent_at: now,
            created_at: now,
            ...t,
          };
          return {
            ...d,
            transactions: [row, ...d.transactions].sort((a, b) =>
              a.spent_at < b.spent_at ? 1 : -1,
            ),
          };
        }),
      deleteTransaction: (id) =>
        setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) })),
      setDebt: (id, value) =>
        setData((d) => ({
          ...d,
          transactions: d.transactions.map((t) => (t.id === id ? { ...t, is_debt: value } : t)),
        })),
      saveGoal: (g) =>
        setData((d) => {
          const now = new Date().toISOString();
          return {
            ...d,
            goal: {
              id: d.goal?.id ?? newId(),
              monthly_goal: d.goal?.monthly_goal ?? 0,
              created_at: d.goal?.created_at ?? now,
              updated_at: now,
              ...g,
            },
          };
        }),
      addCategory: (c) =>
        setData((d) => ({
          ...d,
          categories: [
            ...d.categories,
            { id: newId(), created_at: new Date().toISOString(), ...c },
          ],
        })),
      deleteCategory: (id) =>
        setData((d) => ({
          ...d,
          categories: d.categories.filter((c) => c.id !== id),
          budgets: d.budgets.filter((b) => b.category_id !== id),
          transactions: d.transactions.map((t) =>
            t.category_id === id ? { ...t, category_id: null } : t,
          ),
        })),
    }),
    [data, ready],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}
