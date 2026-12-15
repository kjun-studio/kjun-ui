import { tokens } from "@kjun-ui/tokens";
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useReducedMotion } from './internal';
import { motionOut } from './motion';

/** keepMounted: once opened, the body stays mounted (height 0, hidden from assistive technology) while closed. */
/** onSettled reports a finished change of state (opened or closed), once its height motion has ended; not the first render,
 * a change that was reversed before it finished, or the body resizing while open. */
export function Collapse({ open, id, keepMounted = false, onSettled, children }: {
  open: boolean; id?: string; keepMounted?: boolean; onSettled?: (open: boolean) => void; children: ReactNode;
}) {
  const settledOpen = useRef(open), notifySettled = useRef(onSettled);
  notifySettled.current = onSettled;
  const reduced = useReducedMotion();
  const [retained, setRetained] = useState(open), [height, setHeight] = useState<number | null>(null);
  const value = useRef(new Animated.Value(0)).current;
  const [settled, setSettled] = useState(open);
  const version = useRef(0), first = useRef(open), opened = useRef(open);
  if (open) opened.current = true;
  const present = open || retained || (keepMounted && opened.current);
  const root = useRef<View>(null);
  // React Native Web filters inert from View props. Prevent keyboard focus during exit and while retained.
  useLayoutEffect(() => {
    if (Platform.OS === "web" && root.current) (root.current as unknown as HTMLElement).inert = !open;
  }, [open, present]);
  useLayoutEffect(() => {
    const revision = ++version.current;
    if (open) setRetained(true);
    if (height === null) return;
    value.stopAnimation();
    const target = open ? height : 0;
    const finish = () => { if (revision === version.current) { setSettled(open); setRetained(open); if (settledOpen.current !== open) { settledOpen.current = open; notifySettled.current?.(open); } } };
    if (reduced || (first.current && open)) { value.setValue(target); finish(); }
    else { setSettled(false); Animated.timing(value, { toValue: target, duration: tokens.motion.collapse, easing: motionOut, useNativeDriver: false }).start(({ finished }) => { if (finished) finish(); }); }
    first.current = false;
    return () => { version.current++; value.stopAnimation(); };
  }, [open, height, reduced, value]);
  return present ? <Animated.View ref={root} nativeID={id}
    accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
    aria-hidden={!open || undefined}
    style={{ pointerEvents: open ? 'auto' : 'none', height: settled && open ? undefined : value, overflow: 'hidden' }}>
    <View onLayout={event => setHeight(event.nativeEvent.layout.height)}>{children}</View>
  </Animated.View> : id ? <View nativeID={id} style={{ display: "none" }} /> : null;
}

export interface KjunCollapseProps {
  open: boolean;
  id?: string;
  /** Keep the content mounted after its first opening. */
  keepMounted?: boolean;
  onAfterOpen?: () => void;
  onAfterClose?: () => void;
  children: ReactNode;
}

/** The app owns the trigger and open state. Only completed transitions notify it. */
export function KjunCollapse({ onAfterOpen, onAfterClose, ...props }: KjunCollapseProps) {
  return <Collapse {...props} onSettled={open => (open ? onAfterOpen : onAfterClose)?.()} />;
}
