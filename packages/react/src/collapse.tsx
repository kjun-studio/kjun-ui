import { tokens } from "@kjun-ui/tokens";
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from './use-reduced-motion';

/** keepMounted: once opened, the body stays mounted (inert, hidden from assistive technology) while closed. */
/** onSettled reports a finished change of state (opened or closed), once its height motion has ended; not the first render,
 * a change that was reversed before it finished, or the body resizing while open. */
export function Collapse({ open, id, keepMounted = false, onSettled, children }: {
  open: boolean; id?: string; keepMounted?: boolean; onSettled?: (open: boolean) => void; children: ReactNode;
}) {
  const settledOpen = useRef(open), notifySettled = useRef(onSettled);
  notifySettled.current = onSettled;
  const reduced = useReducedMotion();
  const [retained, setRetained] = useState(open);
  const root = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);
  const previous = useRef(open);
  const interrupted = useRef<number | null>(null);
  const opened = useRef(open);
  if (open) opened.current = true;
  const present = open || retained || (keepMounted && opened.current);
  useLayoutEffect(() => {
    const el = root.current, inner = body.current;
    if (!el || !inner) return;
    let disposed = false;
    const wasOpen = previous.current;
    previous.current = open;
    let lastHeight = inner.getBoundingClientRect().height;
    const run = (from?: number) => {
      const start = from ?? interrupted.current ?? (animation.current ? el.getBoundingClientRect().height : wasOpen ? el.getBoundingClientRect().height : 0);
      interrupted.current = null;
      animation.current?.cancel();
      const end = open ? inner.getBoundingClientRect().height : 0;
      const finish = () => {
        if (disposed) return;
        el.style.height = open ? 'auto' : '0px'; animation.current = null;
        setRetained(open);
        if (settledOpen.current !== open) { settledOpen.current = open; notifySettled.current?.(open); }
      };
      if (reduced || start === end) { finish(); return; }
      el.style.height = end + 'px';
      const transition = el.animate([{ height: start + 'px' }, { height: end + 'px' }], {
        duration: tokens.motion.collapse, easing: tokens.motion.easeOut,
      });
      animation.current = transition;
      transition.onfinish = finish;
    };
    if (open) setRetained(true);
    run(wasOpen === open && !animation.current && interrupted.current === null ? lastHeight : undefined);
    const observer = new ResizeObserver(() => {
      const height = inner.getBoundingClientRect().height;
      if (open && height !== lastHeight) run(animation.current ? undefined : lastHeight);
      lastHeight = height;
    });
    observer.observe(inner);
    return () => {
      disposed = true; observer.disconnect();
      if (animation.current) {
        const height = el.getBoundingClientRect().height;
        interrupted.current = height;
        animation.current.cancel(); animation.current = null; el.style.height = height + 'px';
      }
    };
  }, [open, reduced, present]);
  return present ? <div id={id} ref={root} className="kjun-motion-collapse" inert={!open} aria-hidden={!open || undefined}>
    <div ref={body}>{children}</div>
  </div> : id ? <div key="closed" id={id} hidden /> : null;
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
