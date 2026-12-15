import { tokens } from "@kjun-ui/tokens";
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useCollapse } from "../../../shared/package-runtime/use-collapse";
import { useReducedMotion } from './internal';
import { motionOut } from './motion';

/** keepMounted: once opened, the body stays mounted (height 0, hidden from assistive technology) while closed. */
/** onSettled reports a finished change of state (opened or closed), once its height motion has ended; not the first render,
 * a change that was reversed before it finished, or the body resizing while open. */
export function Collapse({ open, id, keepMounted = false, onSettled, children }: {
  open: boolean; id?: string; keepMounted?: boolean; onSettled?: (open: boolean) => void; children: ReactNode;
}) {
  const { present, visible, settle } = useCollapse(open, keepMounted, onSettled);
  const reduced = useReducedMotion();
  const [height, setHeight] = useState<number | null>(null);
  const [value] = useState(() => new Animated.Value(0));
  const [settled, setSettled] = useState(open);
  const first = useRef(open);
  // 닫는 중에 본문 높이가 바뀌어도 같은 목표로 진행 중인 전환을 다시 시작하지 않는다.
  const target = open ? height : 0;
  const root = useRef<View>(null);
  // React Native Web filters inert from View props. Prevent keyboard focus during exit and while retained.
  useLayoutEffect(() => {
    if (Platform.OS === "web" && root.current) (root.current as unknown as HTMLElement).inert = !open;
  }, [open, present]);
  useLayoutEffect(() => {
    if (!visible || target === null) return;
    const finish = () => {
      setSettled(open);
      settle();
    };
    const immediate = reduced || (first.current && open);
    first.current = false;
    if (immediate) {
      value.setValue(target);
      finish();
      return;
    }
    setSettled(false);
    const motion = Animated.timing(value, {
      toValue: target, duration: tokens.motion.collapse, easing: motionOut, useNativeDriver: false,
    });
    let active = true;
    motion.start(({ finished }) => { if (active && finished) finish(); });
    return () => { active = false; motion.stop(); };
  }, [visible, open, target, reduced, value, settle]);
  const expanded = settled && open;
  return present ? <Animated.View ref={root} nativeID={id}
    accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
    aria-hidden={!open || undefined}
    style={{ display: visible ? "flex" : "none", pointerEvents: open ? "auto" : "none",
      height: expanded ? undefined : value, overflow: expanded ? "visible" : "hidden" }}>
    <View onLayout={event => { if (visible) setHeight(event.nativeEvent.layout.height); }}>{children}</View>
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
