import { createCollapseMotion } from "../../../shared/package-runtime/collapse-motion";
import { useCollapse } from "../../../shared/package-runtime/use-collapse";
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from './use-reduced-motion';

/** keepMounted: once opened, the body stays mounted (inert, hidden from assistive technology) while closed. */
/** onSettled reports a finished change of state (opened or closed), once its height motion has ended; not the first render,
 * a change that was reversed before it finished, or the body resizing while open. */
export function Collapse({ open, id, keepMounted = false, onSettled, children }: {
  open: boolean; id?: string; keepMounted?: boolean; onSettled?: (open: boolean) => void; children: ReactNode;
}) {
  const { present, visible, settle } = useCollapse(open, keepMounted, onSettled);
  const reduced = useReducedMotion();
  const [motion] = useState(() => createCollapseMotion(open));
  const root = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (visible && root.current && body.current) return motion(root.current, body.current, open, reduced, settle);
  }, [visible, open, reduced, motion, settle]);
  return present ? <div id={id} ref={root} className="kjun-motion-collapse" hidden={!visible} inert={!open} aria-hidden={!open || undefined}>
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
