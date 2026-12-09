import { router } from 'expo-router';
import { create } from 'zustand';

import { suggestionKey } from '@/engine/rules';
import type { DateKey, Suggestion } from '@/engine/types';

interface SheetState {
  /** `${suggestionKey}@${date}` already auto-presented this session. */
  autoShown: Set<string>;
  markShown: (id: string) => void;
}

const useSheetStore = create<SheetState>()((set, get) => ({
  autoShown: new Set(),
  markShown: (id) => set({ autoShown: new Set(get().autoShown).add(id) }),
}));

export function openSuggestion(s: Suggestion) {
  router.push({
    pathname: '/suggestion',
    params: { kind: s.kind, habitId: s.habitId },
  });
}

/** Auto-present a suggestion at most once per day (per app session). */
export function presentOnce(s: Suggestion, today: DateKey) {
  const id = `${suggestionKey(s)}@${today}`;
  const { autoShown, markShown } = useSheetStore.getState();
  if (autoShown.has(id)) return;
  markShown(id);
  openSuggestion(s);
}
