import type { ReactNode } from 'react';
import { create } from 'zustand';

import { getT } from '@/i18n';

/**
 * In-app sheets and toasts. Keystone never shows the phone's own alert dialogs:
 * everything goes through here and is drawn by <OverlayHost /> in our own style.
 */

export type SheetAction = {
  label: string;
  /** Second line, in list sheets. */
  description?: string;
  /** Runs after the sheet has slid away. */
  onPress?: () => void;
  /** Button sheets: how the button looks. List sheets: `danger` tints the row. */
  tone?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** List sheets: shown before the label (an icon or a dot). */
  leading?: ReactNode;
  /** List sheets: marks the current choice. */
  selected?: boolean;
};

export type SheetSpec = {
  overline?: string;
  title: string;
  message?: string;
  /** Art above the title, e.g. the habit's icon. */
  leading?: ReactNode;
  /** `buttons`: a decision with full-width buttons. `list`: a menu of rows. */
  layout?: 'buttons' | 'list';
  actions: SheetAction[];
  /** List sheets get a Cancel button unless this is null. */
  cancelLabel?: string | null;
  /** False: tap outside, drag and back do nothing; only an action closes it. */
  dismissible?: boolean;
};

export type ToastSpec = {
  message: string;
  tone?: 'neutral' | 'success';
};

type Entry<T> = T & { id: number };

interface OverlayState {
  sheet: Entry<SheetSpec> | null;
  open: boolean;
  queue: Entry<SheetSpec>[];
  /** Runs once the current sheet has slid away. */
  after: (() => void) | null;
  toast: Entry<ToastSpec> | null;
}

let nextId = 1;

export const useOverlay = create<OverlayState>()(() => ({
  sheet: null,
  open: false,
  queue: [],
  after: null,
  toast: null,
}));

export function showSheet(spec: SheetSpec) {
  const entry = { ...spec, id: nextId++ };
  const { sheet, queue } = useOverlay.getState();
  if (sheet) useOverlay.setState({ queue: [...queue, entry] });
  else useOverlay.setState({ sheet: entry, open: true });
}

/** Slide the current sheet away, then run `then`. */
export function closeSheet(then?: () => void) {
  const { open } = useOverlay.getState();
  if (!open) return;
  useOverlay.setState({ open: false, after: then ?? null });
}

/** Called by the host when the exit animation is done. */
export function sheetClosed() {
  const { after, queue } = useOverlay.getState();
  const [next, ...rest] = queue;
  useOverlay.setState({ sheet: next ?? null, open: !!next, queue: rest, after: null });
  after?.();
}

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Deleting or replacing something. */
  destructive?: boolean;
  onConfirm: () => void;
};

/** A yes/no decision with the safe choice last. */
export function confirm({
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
}: ConfirmOptions) {
  showSheet({
    title,
    message,
    actions: [
      { label: confirmLabel, tone: destructive ? 'danger' : 'primary', onPress: onConfirm },
      { label: cancelLabel ?? getT().sheets.cancel, tone: 'ghost' },
    ],
  });
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

/** A short note at the top of the screen that goes away by itself. */
export function toast(message: string, tone: ToastSpec['tone'] = 'neutral') {
  clearTimeout(toastTimer);
  useOverlay.setState({ toast: { message, tone, id: nextId++ } });
  toastTimer = setTimeout(hideToast, 3200);
}

export function hideToast() {
  clearTimeout(toastTimer);
  useOverlay.setState({ toast: null });
}
