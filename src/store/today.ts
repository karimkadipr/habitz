import { useEffect } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import type { DateKey } from '@/engine/types';
import { todayKey } from '@/lib/date';

interface TodayState {
  today: DateKey;
  refresh: () => void;
}

/** The current local day. Re-read when the app comes back to the foreground. */
export const useTodayStore = create<TodayState>()((set, get) => ({
  today: todayKey(),
  refresh: () => {
    const now = todayKey();
    if (now !== get().today) set({ today: now });
  },
}));

export const useToday = () => useTodayStore((s) => s.today);

/** Mount once at the root. */
export function useTodayRefresher() {
  const refresh = useTodayStore((s) => s.refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);
}
