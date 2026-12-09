import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';

import { Sheet } from './Sheet';

type Props = {
  accessibilityLabel?: string;
  /** Gets `close`: slides the sheet away, leaves the route, then runs `then`. */
  children: (close: (then?: () => void) => void) => ReactNode;
};

/**
 * A route shown as a Keystone sheet. The route is a transparent modal with no
 * animation of its own (see the root layout); the sheet does the motion.
 */
export function RouteSheet({ accessibilityLabel, children }: Props) {
  const [open, setOpen] = useState(true);
  const [after, setAfter] = useState<{ run?: () => void }>({});

  const close = (then?: () => void) => {
    setAfter({ run: then });
    setOpen(false);
  };

  return (
    <Sheet
      open={open}
      onRequestClose={() => close()}
      onClosed={() => {
        if (router.canGoBack()) router.back();
        after.run?.();
      }}
      accessibilityLabel={accessibilityLabel}
    >
      {children(close)}
    </Sheet>
  );
}
