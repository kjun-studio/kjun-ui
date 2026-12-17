// Web scrolling for a reorder: the moved row stays in view, and a drag held at the edge of a scroll area scrolls it.

/** Pointer distance from an edge where scrolling starts (px), at most a quarter of the area, and its top speed (px/s). */
const EDGE = 48, SPEED = 720;

/** Signed speed for a pointer between the visible edges of a scroll area: faster toward the edge, 0 away from both. */
export function edgeScrollSpeed(pointer: number, top: number, bottom: number) {
  const zone = Math.min(EDGE, (bottom - top) / 4);
  if (!(zone > 0)) return 0;
  const depth = pointer < top + zone ? pointer - top - zone : pointer > bottom - zone ? pointer - bottom + zone : 0;
  return Math.max(-1, Math.min(1, depth / zone)) * SPEED;
}

/** The least scrolling that shows the row; a row taller than its scroll area still shows the control that moved it. */
export function revealMoved(control: HTMLElement) {
  const row = control.closest<HTMLElement>(".kjun-list-row, .kjun-reorder-item, tr, [role=listitem], [role=row]");
  for (const element of [row, control]) element?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}

/** Scroll areas around a list, nearest first. A fixed layer (a modal) never scrolls the page behind it. */
function scrollAreas(list: HTMLElement) {
  const doc = list.ownerDocument, view = doc.defaultView!, areas: HTMLElement[] = [];
  for (let node: HTMLElement | null = list; node && node !== doc.body && node !== doc.documentElement; node = node.parentElement) {
    const style = view.getComputedStyle(node);
    if (/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight) areas.push(node);
    if (style.position === "fixed") return areas;
  }
  const page = doc.scrollingElement as HTMLElement | null;
  const locked = [doc.documentElement, doc.body].some(node => /hidden|clip/.test(view.getComputedStyle(node).overflowY));
  return page && !locked ? [...areas, page] : areas;
}

/** Scrolls while a drag is held near an edge, only toward where the pointer went and only until the list's end shows. */
export function createEdgeScroll(list: HTMLElement, startY: number, slop: number) {
  const view = list.ownerDocument.defaultView!, areas = scrollAreas(list), page = list.ownerDocument.scrollingElement;
  let pointer = startY, frame = 0, last = 0;
  // Scroll anchoring follows a row that steps, which scrolls on, which steps it again. It is off while dragging.
  const anchor = list.style.overflowAnchor;
  list.style.overflowAnchor = "none";
  const tick = (now: number) => {
    frame = 0;
    const elapsed = last ? Math.min(now - last, 50) : 16, box = list.getBoundingClientRect();
    last = now;
    for (const area of areas) {
      const rect = area === page ? { top: 0, bottom: view.innerHeight } : area.getBoundingClientRect();
      const top = Math.max(0, rect.top), bottom = Math.min(view.innerHeight, rect.bottom);
      const speed = edgeScrollSpeed(pointer, top, bottom);
      if (!speed || (speed < 0 ? pointer > startY - slop || box.top >= top : pointer < startY + slop || box.bottom <= bottom)) continue;
      const before = area.scrollTop, distance = speed * elapsed / 1000;
      // At least one pixel: a smaller step is rounded away.
      area.scrollBy({ top: distance < 0 ? Math.min(-1, distance) : Math.max(1, distance), behavior: "instant" });
      // An area already at its end leaves the scrolling to the one around it.
      if (area.scrollTop !== before) { frame = view.requestAnimationFrame(tick); return; }
    }
    last = 0;
  };
  return {
    move(y: number) { pointer = y; frame ||= view.requestAnimationFrame(tick); },
    stop() { view.cancelAnimationFrame(frame); frame = 0; list.style.overflowAnchor = anchor; },
  };
}
