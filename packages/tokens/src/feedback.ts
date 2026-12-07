export type FeedbackTone = "success" | "warning" | "danger" | "info";
/** Why a toast left: its time ran out, its close button or a swipe, its action, or the API
 * (dismiss, clearAll, a full stack or the Provider going away). */
export type ToastDismissReason = "timeout" | "close" | "action" | "api";
export interface ToastOptions {
  title?: string;
  message: string;
  type?: FeedbackTone | "error";
  /** ms before the toast closes itself; 0 keeps it until dismissed. Errors stay by default. */
  duration?: number;
  /** @deprecated Toasts no longer draw a countdown; the option is ignored. */
  showProgress?: boolean;
  closable?: boolean;
  /** One short line in a capsule with no close button; ignored when the toast has a title. */
  compact?: boolean;
  /** A toast with the same key replaces the one on screen instead of stacking another. */
  key?: string;
  /** Runs once when the toast leaves, with the reason; replacing it by key or update does not count. */
  onDismiss?: (reason: ToastDismissReason) => void;
  action?: { label: string; onClick: () => void };
  /** A registered icon name in place of the type's status icon, or false for none. The type still sets the colour,
   * the default time and how screen readers hear it; a loading toast shows its spinner instead. */
  icon?: string | false;
}
export interface ConfirmOptions {
  title?: string;
  message?: string;
  type?: FeedbackTone;
  confirmText?: string;
  cancelText?: string;
  /** Runs before the dialog closes; an error it throws stays in the dialog, so the user can retry or cancel. */
  onConfirm?: () => void | Promise<void>;
  /** Closes the request from outside (a route change, data changed elsewhere): it ends as if cancelled, even while onConfirm runs. */
  signal?: AbortSignal;
}
/** A message the user only acknowledges: one button, no cancel. Escape and the backdrop acknowledge it too. */
export interface AlertOptions extends Omit<ConfirmOptions, "cancelText"> {}
export interface PromptOptions extends Omit<ConfirmOptions, "onConfirm"> {
  /** Starting text; it opens fully selected so typing replaces it (renaming). */
  initialValue?: string;
  placeholder?: string;
  /** Checks the value: true passes, false shows the generic error, a string shows that error; it may be async. */
  validator?: (value: string) => boolean | string | Promise<boolean | string>;
  /** "submit" (default) checks on confirm; "change" also checks once typing pauses, and an error keeps confirm off. */
  validateOn?: "submit" | "change";
  /** Lets confirm run with an empty value (default false: an empty prompt keeps confirm off). */
  allowEmpty?: boolean;
  /** The on-screen keyboard and browser hint for the value. */
  inputMode?: "text" | "numeric" | "decimal" | "email" | "url" | "tel" | "search";
  /** Browser/OS autofill hint, e.g. "name" or "email". */
  autoComplete?: string;
  /** A multi-line field (Textarea); Enter adds a line and confirm is the button. */
  multiline?: boolean;
  /** Field label above the input; without it the title names the field. */
  label?: string;
  /** Character limit; a count shows beside the label. */
  maxLength?: number;
  /** Confirm stays off until the value matches this (ignoring surrounding spaces and Hangul composition), e.g. the name of what will be deleted. */
  requiredValue?: string;
  /** Runs with the value before the dialog closes; an error it throws stays in the dialog as the field error. */
  onConfirm?: (value: string) => void | Promise<void>;
}
export interface ToastItem extends ToastOptions {
  id: number;
  remaining: number;
  startedAt: number;
  paused: boolean;
  /** Shown by toast.loading and toast.promise while it waits: a spinning icon and no timer. */
  loading?: boolean;
  /** Beyond KjunFeedbackProvider's maxToasts: it waits behind the shown toasts with its time paused. */
  hidden?: boolean;
}
export type ToastPatch = Partial<Omit<ToastOptions, "key">> & { loading?: boolean };
export interface ToastPromiseMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
}
export interface FeedbackRequest {
  id: number;
  kind: "confirm" | "prompt" | "alert";
  options: ConfirmOptions | PromptOptions | AlertOptions;
}
export interface KjunFeedback {
  toast: {
    success(message: string, options?: Partial<ToastOptions>): number;
    error(message: string, options?: Partial<ToastOptions>): number;
    warning(message: string, options?: Partial<ToastOptions>): number;
    info(message: string, options?: Partial<ToastOptions>): number;
    dismiss(id: number): void;
    clearAll(): void;
    /** Changes a shown toast in place and restarts its time; a new type without a duration takes that type's default. */
    update(id: number, patch: ToastPatch): void;
    /** Shows a loading toast that stays until update turns it into a result (or dismiss removes it); returns its id.
     * An update that clears loading without a duration takes the new type's default time. */
    loading(message: string, options?: Partial<Omit<ToastOptions, "duration">>): number;
    /** Shows a loading toast, then turns it into a success or an error toast; returns the same promise. */
    promise<T>(promise: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>, options?: Partial<ToastOptions>): Promise<T>;
  };
  confirm(options: string | ConfirmOptions): Promise<boolean>;
  prompt(options: string | PromptOptions): Promise<string | null>;
  /** One-button notice; resolves once it is acknowledged (or closed by its signal). */
  alert(options: string | AlertOptions): Promise<void>;
}
/** What a request ends with when it is cancelled, dismissed or the controller goes away. */
const cancelValue = (kind: FeedbackRequest["kind"]) => kind === "confirm" ? false : kind === "prompt" ? null : undefined;
function developmentMode() {
  try { return !!process.env.NODE_ENV && process.env.NODE_ENV !== "production"; } catch { return false; }
}
/** external: an app-made controller (createKjunFeedback) may have no Provider for a while, so it warns and holds toasts then.
 * A Provider's own controller is always drawn by that Provider and keeps the earlier behavior. */
// Fields a toast keeps when a call with the same key replaces it.
const kept = new Set(["id", "key", "remaining", "startedAt", "paused", "hidden"]);
const defaultDuration = (type: ToastOptions["type"]) =>
  type === "danger" || type === "error" ? 0 : type === "warning" ? 3000 : 2000;
export function createFeedbackController({ external = false } = {}) {
  let sequence = 0,
    // How many toasts are shown at once; KjunFeedbackProvider's maxToasts sets it. Older ones wait behind.
    limit = 3,
    disposed = false,
    // Providers currently drawing this controller; an app-made controller may have none for a while.
    attached = 0,
    warnedUnattached = false,
    warnedShared = false;
  // Checked after the current task: React runs a child's mount effect before the Provider's attach effect.
  const warnUnattached = () => {
    if (!external || attached || warnedUnattached || !developmentMode()) return;
    queueMicrotask(() => {
      if (attached || warnedUnattached) return;
      warnedUnattached = true;
      console.warn("KJUN feedback: no KjunFeedbackProvider is showing this controller yet; the request waits until one mounts.");
    });
  };
  // Toasts wait while no Provider shows them, so their time starts once they are visible.
  const unattached = Symbol("unattached");
  let current: FeedbackRequest | null = null;
  let toasts: ToastItem[] = [];
  const listeners = new Set<() => void>();
  const pending: FeedbackRequest[] = [];
  const resolvers = new Map<
    number,
    { resolve: (value: any) => void; reject: (reason: unknown) => void }
  >();
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const pauseReasons = new Map<number, Set<string | symbol>>();
  // Pauses that cover the whole stack (a pointer or focus on any toast), so new toasts start held too.
  const holds = new Set<string | symbol>();
  const queued = Symbol("queued");
  let snapshot = { current, toasts } as {
    current: FeedbackRequest | null;
    toasts: ToastItem[];
  };
  // One change may pause, resume and rebalance several toasts; listeners hear it once, when the outermost step ends.
  let depth = 0, dirty = false;
  const emit = () => {
    if (depth) { dirty = true; return; }
    dirty = false;
    snapshot = { current, toasts: [...toasts] };
    listeners.forEach((listener) => listener());
  };
  const batch = <T>(step: () => T): T => {
    depth++;
    try { return step(); } finally { if (!--depth && dirty) emit(); }
  };
  const remove = (id: number, reason: ToastDismissReason) => {
    const toast = toasts.find((t) => t.id === id);
    if (!toast) return;
    batch(() => {
    clearTimeout(timers.get(id));
    timers.delete(id);
    pauseReasons.delete(id);
    toasts = toasts.filter((t) => t.id !== id);
    rebalance();
    emit();
    });
    toast.onDismiss?.(reason);
  };
  const dismiss = (id: number) => remove(id, "api");
  // Starts a toast's time from now; a toast hovered or waiting for a Provider stays paused with its full time.
  const schedule = (id: number, duration: number) => {
    clearTimeout(timers.get(id));
    timers.delete(id);
    if (duration <= 0 || pauseReasons.get(id)?.size) return;
    if (attached || !external) {
      timers.set(id, setTimeout(() => remove(id, "timeout"), duration));
      for (const reason of holds) pauseToast(id, reason);
      return;
    }
    // No Provider shows it yet: it waits with its whole time, none of it spent.
    pauseReasons.set(id, new Set([unattached]));
    toasts = toasts.map((t) => (t.id === id ? { ...t, paused: true, remaining: duration } : t));
    emit();
  };
  // `limit` toasts are shown: danger ones first, then the newest; the rest wait behind them, paused, and come back
  // as room frees up, so an error is never queued behind newer, quieter toasts.
  const rebalance = () => {
    const newest = [...toasts].reverse(), danger = (t: ToastItem) => t.type === "danger" || t.type === "error";
    const shown = new Set([...newest.filter(danger), ...newest.filter((t) => !danger(t))].slice(0, limit).map((t) => t.id));
    for (const toast of [...toasts]) {
      const hidden = !shown.has(toast.id);
      if (!!toast.hidden !== hidden) toasts = toasts.map((t) => (t.id === toast.id ? { ...t, hidden } : t));
      if (hidden) pauseToast(toast.id, queued);
      else resumeToast(toast.id, queued);
    }
  };
  const add = (
    type: ToastOptions["type"],
    message: string,
    options: Partial<ToastOptions> = {}
  ) => {
    if (disposed) return -1;
    warnUnattached();
    const same = options.key === undefined ? undefined : toasts.find((t) => t.key === options.key);
    if (same) {
      // A key replaces the toast's content: options it had and the new call leaves out (title, action, icon, onDismiss,
      // loading…) are dropped rather than carried over. Only its id and place in the stack stay.
      const cleared = Object.fromEntries(Object.keys(same).filter((name) => !kept.has(name)).map((name) => [name, undefined]));
      update(same.id, { ...cleared, loading: false, ...options, type, message, duration: options.duration ?? defaultDuration(type) });
      return same.id;
    }
    const id = ++sequence;
    const duration = options.duration ?? defaultDuration(type);
    toasts = [
      ...toasts,
      {
        ...options,
        duration,
        id,
        type,
        message,
        remaining: duration,
        startedAt: Date.now(),
        paused: false,
      },
    ];
    emit();
    schedule(id, duration);
    rebalance();
    emit();
    return id;
  };
  const update = (id: number, patch: ToastPatch) => {
    const toast = toasts.find((t) => t.id === id);
    if (!toast || disposed) return;
    const type = patch.type === "error" ? "danger" : patch.type ?? toast.type;
    // A new type, or a loading toast that has finished, starts that type's default time unless a duration is given.
    const settled = !!toast.loading && patch.loading === false;
    const duration = patch.duration ?? (type !== toast.type || settled ? defaultDuration(type) : toast.duration ?? 0);
    const held = duration > 0 && !!pauseReasons.get(id)?.size;
    if (!duration) pauseReasons.delete(id);
    toasts = toasts.map((t) => t.id === id
      ? { ...t, ...patch, type, duration, remaining: duration, startedAt: Date.now(), paused: held }
      : t);
    schedule(id, duration);
    emit();
  };
  const pauseToast = (id: number, reason: string | symbol = "manual") => {
    const toast = toasts.find((item) => item.id === id);
    if (!toast || !toast.duration) return;
    const reasons = pauseReasons.get(id) || new Set<string | symbol>();
    reasons.add(reason);
    pauseReasons.set(id, reasons);
    if (toast.paused) return;
    clearTimeout(timers.get(id));
    timers.delete(id);
    toasts = toasts.map((item) =>
      item.id === id
        ? {
            ...item,
            paused: true,
            remaining: Math.max(
              0,
              item.remaining - (Date.now() - item.startedAt)
            ),
          }
        : item
    );
    emit();
  };
  const resumeToast = (id: number, reason: string | symbol = "manual") => {
    const reasons = pauseReasons.get(id);
    if (!reasons?.delete(reason) || reasons.size) return;
    pauseReasons.delete(id);
    const toast = toasts.find((item) => item.id === id);
    if (!toast || !toast.paused) return;
    toasts = toasts.map((item) =>
      item.id === id ? { ...item, paused: false, startedAt: Date.now() } : item
    );
    timers.set(
      id,
      setTimeout(() => remove(id, "timeout"), toast.remaining)
    );
    emit();
  };
  // Removes an aborted signal's listener once its request ends.
  const detachSignal = new Map<number, () => void>();
  const enqueue = <T>(
    kind: FeedbackRequest["kind"],
    value: string | ConfirmOptions | PromptOptions | AlertOptions
  ): Promise<T> => {
    const options = typeof value === "string" ? { message: value } : value;
    if (disposed || options.signal?.aborted)
      return Promise.resolve(cancelValue(kind) as T);
    warnUnattached();
    const request = { id: ++sequence, kind, options };
    const result = new Promise<T>((resolve, reject) =>
      resolvers.set(request.id, { resolve, reject })
    );
    pending.push(request);
    if (options.signal) {
      const signal = options.signal;
      const abort = () => {
        if (current?.id === request.id) return settle(cancelValue(kind), undefined, request.id);
        const at = pending.findIndex((item) => item.id === request.id);
        if (at < 0) return;
        pending.splice(at, 1);
        const handler = resolvers.get(request.id);
        resolvers.delete(request.id);
        detachSignal.get(request.id)?.();
        handler?.resolve(cancelValue(kind));
        emit();
      };
      signal.addEventListener("abort", abort, { once: true });
      detachSignal.set(request.id, () => { signal.removeEventListener("abort", abort); detachSignal.delete(request.id); });
    }
    if (!current) current = pending.shift()!;
    emit();
    return result;
  };
  const settle = (
    value: boolean | string | null | undefined,
    error?: unknown,
    requestId = current?.id
  ) => {
    if (!current || current.id !== requestId) return;
    const handler = resolvers.get(current.id);
    resolvers.delete(current.id);
    detachSignal.get(current.id)?.();
    // An alert resolves with nothing, whatever closed it.
    const result = current.kind === "alert" ? undefined : value;
    error === undefined ? handler?.resolve(result) : handler?.reject(error);
    current = pending.shift() || null;
    emit();
  };
  const api: KjunFeedback = {
    toast: {
      success: (message, options) => batch(() => add("success", message, options)),
      error: (message, options) => batch(() => add("danger", message, options)),
      warning: (message, options) => batch(() => add("warning", message, options)),
      info: (message, options) => batch(() => add("info", message, options)),
      dismiss,
      clearAll: () => {
        const cleared = toasts;
        if (!cleared.length) return;
        for (const t of cleared) { clearTimeout(timers.get(t.id)); timers.delete(t.id); pauseReasons.delete(t.id); }
        toasts = [];
        emit();
        for (const t of cleared) t.onDismiss?.("api");
      },
      update: (id, patch) => batch(() => update(id, patch)),
      loading: (message, options = {}) => batch(() => add("info", message, { ...options, duration: 0, loading: true } as Partial<ToastOptions>)),
      promise: (value, messages, options = {}) => {
        // A function that throws before returning a promise ends as the error toast, like a rejected promise.
        const running = (() => {
          try { return Promise.resolve(typeof value === "function" ? value() : value); } catch (error) { return Promise.reject(error); }
        })();
        const id = batch(() => add("info", messages.loading, { ...options, duration: 0, loading: true } as Partial<ToastOptions>));
        const text = <V>(message: string | ((value: V) => string), result: V) => typeof message === "function" ? message(result) : message;
        running.then(
          (result) => batch(() => update(id, { type: "success", message: text(messages.success, result), loading: false, duration: options.duration })),
          (error) => batch(() => update(id, { type: "danger", message: text(messages.error, error), loading: false, duration: options.duration })),
        );
        return running;
      },
    },
    confirm: (value) => enqueue<boolean>("confirm", value),
    prompt: (value) => enqueue<string | null>("prompt", value),
    alert: (value) => enqueue<void>("alert", value),
  };
  return {
    api,
    settle,
    pauseToast,
    resumeToast,
    /** Closes a toast from its own controls: the close button or a swipe ("close"), or its action ("action"). */
    closeToast: (id: number, reason: "close" | "action") => remove(id, reason),
    /** KjunFeedbackProvider's maxToasts: how many toasts are shown at once; the rest wait behind them. */
    setToastLimit(value: number) {
      limit = Math.max(1, Math.floor(value) || 1);
      batch(() => { rebalance(); emit(); });
    },
    /** Pauses every toast, including ones that arrive meanwhile, until the same reason is released. */
    holdAll(reason: string | symbol) {
      if (holds.has(reason)) return;
      holds.add(reason);
      batch(() => { for (const toast of [...toasts]) pauseToast(toast.id, reason); });
    },
    releaseAll(reason: string | symbol) {
      if (!holds.delete(reason)) return;
      batch(() => { for (const toast of [...toasts]) resumeToast(toast.id, reason); });
    },
    getSnapshot: () => snapshot,
    /** Marks a mounted Provider; returns the detach call. Two at once share one queue, which KJUN does not support. */
    attach() {
      if (!attached++ && external) batch(() => [...toasts].forEach((toast) => resumeToast(toast.id, unattached)));
      if (attached > 1 && !warnedShared && developmentMode()) {
        warnedShared = true;
        console.warn("KJUN feedback: one controller is attached to more than one KjunFeedbackProvider at once; give each Provider its own controller.");
      }
      return () => {
        attached = Math.max(0, attached - 1);
        if (!attached && external && !disposed) [...toasts].forEach((toast) => pauseToast(toast.id, unattached));
      };
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      for (const request of [current, ...pending])
        if (request)
          resolvers
            .get(request.id)
            ?.resolve(cancelValue(request.kind));
      resolvers.clear();
      detachSignal.forEach((detach) => detach());
      pending.length = 0;
      current = null;
      timers.forEach(clearTimeout);
      timers.clear();
      pauseReasons.clear();
      holds.clear();
      const cleared = toasts;
      toasts = [];
      emit();
      listeners.clear();
      for (const t of cleared) t.onDismiss?.("api");
    },
  };
}

export type KjunFeedbackController = ReturnType<typeof createFeedbackController>;
const controllers = new WeakMap<KjunFeedback, KjunFeedbackController>();
/** An app-owned feedback API that plain functions can call; pass it to KjunFeedbackProvider's controller. */
export function createKjunFeedback(): KjunFeedback {
  const controller = createFeedbackController({ external: true });
  controllers.set(controller.api, controller);
  return controller.api;
}
/** The controller behind createKjunFeedback(); Providers use it to draw requests. */
export function feedbackControllerOf(feedback: KjunFeedback): KjunFeedbackController {
  const controller = controllers.get(feedback);
  if (!controller) throw Error("KJUN feedback: pass a value created by createKjunFeedback().");
  return controller;
}
