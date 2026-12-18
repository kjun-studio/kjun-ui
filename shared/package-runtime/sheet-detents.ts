// Sheet detents: the heights a sheet rests at, and where a released drag settles. Shared by every platform.

/** auto: the content's own height. half: half the window. full: the height limit (a sheet gap short of the top). */
export type SheetDetent = "auto" | "half" | "full";
export const sheetDetentNames: readonly SheetDetent[] = ["auto", "half", "full"];

export interface SheetDetentSizes {
  /** Height the content needs: header, the whole body and footer. */
  content: number;
  /** Window height that a half detent takes a share of. */
  window: number;
  /** The sheet's height limit. */
  full: number;
  /** Share of the window a half detent takes (tokens sheet.halfRatio). */
  halfRatio: number;
}
export interface SheetStop { detent: SheetDetent; height: number }

/** Valid detents in the order given, duplicates dropped; none means ["auto"]. */
export function sheetDetentList(detents: readonly string[] | undefined): SheetDetent[] {
  const list = (detents ?? []).filter((name, index, all): name is SheetDetent =>
    sheetDetentNames.includes(name as SheetDetent) && all.indexOf(name) === index);
  return list.length ? list : ["auto"];
}

/** The detent a sheet opens at: the requested one when listed, otherwise the first. */
export function sheetInitialDetent(detents: readonly SheetDetent[], requested?: string): SheetDetent {
  return detents.includes(requested as SheetDetent) ? requested as SheetDetent : detents[0] ?? "auto";
}

/** Each detent's height, lowest first, none above the limit. Detents that land on the same height keep the first named. */
export function sheetStops(detents: readonly SheetDetent[], sizes: SheetDetentSizes): SheetStop[] {
  const full = Math.max(0, sizes.full);
  const height = (detent: SheetDetent) => Math.round(Math.min(full, Math.max(0,
    detent === "full" ? full : detent === "half" ? sizes.window * sizes.halfRatio : sizes.content)));
  const stops: SheetStop[] = [];
  for (const detent of detents) {
    const next = { detent, height: height(detent) };
    if (!stops.some(stop => Math.abs(stop.height - next.height) < 1)) stops.push(next);
  }
  return stops.sort((a, b) => a.height - b.height);
}

/** The rest height of a detent, or the closest stop when it collapsed into another. */
export function sheetStopHeight(stops: readonly SheetStop[], detent: SheetDetent) {
  return stops.find(stop => stop.detent === detent)?.height ?? stops[0]?.height ?? 0;
}

/** Downward speed in px per ms at which a short flick still moves the sheet a step (or dismisses it). */
export const sheetFlickVelocity = 0.5;

export interface SheetReleaseInput {
  stops: readonly SheetStop[];
  /** Visible height when the pointer let go. */
  height: number;
  /** Pointer speed in px per ms; positive is downward. */
  velocity: number;
  /** How far below the lowest stop a release dismisses (tokens sheet.dismissDistance). */
  distance: number;
  dismissible: boolean;
}

/**
 * Where a released drag settles. A flick moves one stop past the released height in its direction (or dismisses from the
 * lowest); a slow release settles on the nearest stop, or dismisses once dragged the dismiss distance below the lowest.
 */
export function sheetRelease({ stops, height, velocity, distance, dismissible }: SheetReleaseInput): SheetDetent | "dismiss" {
  if (!stops.length) return "dismiss";
  const lowest = stops[0], highest = stops[stops.length - 1];
  if (velocity >= sheetFlickVelocity) {
    const below = [...stops].reverse().find(stop => stop.height < height - 1);
    if (below) return below.detent;
    return dismissible && height < lowest.height ? "dismiss" : lowest.detent;
  }
  if (velocity <= -sheetFlickVelocity) return (stops.find(stop => stop.height > height + 1) ?? highest).detent;
  if (dismissible && lowest.height - height >= distance) return "dismiss";
  return stops.reduce((best, stop) => Math.abs(stop.height - height) < Math.abs(best.height - height) ? stop : best).detent;
}

/** Visible height while dragged: follows the pointer between nothing and the highest stop. */
export function sheetDragHeight(start: number, delta: number, highest: number) {
  return Math.max(0, Math.min(highest, start - delta));
}

/** How much of the backdrop remains while the sheet sinks below its lowest stop (1 at or above it). */
export function sheetDragFade(height: number, lowest: number) {
  return lowest > 0 ? Math.max(0, Math.min(1, height / lowest)) : 1;
}

/** The next stop up from the current one, wrapping from the highest to the lowest (the handle button cycles through them). */
export function sheetNextDetent(stops: readonly SheetStop[], current: SheetDetent): SheetDetent {
  const index = stops.findIndex(stop => stop.detent === current);
  return stops[(index + 1) % stops.length]?.detent ?? current;
}

/**
 * Whether the sheet dims what is behind it and acts as a modal window at this detent: always without dimFrom, otherwise
 * once it rests at least as high as dimFrom would (dimFrom need not be listed in detents). Below that the backdrop stays
 * clear and the screen behind keeps working.
 */
export function sheetDimmed(detent: SheetDetent, dimFrom: SheetDetent | undefined, sizes: SheetDetentSizes) {
  if (!dimFrom || !sheetDetentNames.includes(dimFrom)) return true;
  const height = (name: SheetDetent) => sheetStops([name], sizes)[0]?.height ?? 0;
  return height(detent) >= height(dimFrom) - 1;
}
