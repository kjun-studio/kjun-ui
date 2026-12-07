// The execution status badge's states, shared by Vue 3, React and Native: which tone, words and dot a status draws.
import type { KjunMessages } from "./messages/ko";

export type KjunExecutionStatus = "queued" | "starting" | "running" | "stopping" | "stopped" | "completed" | "completed_with_errors" | "failed";
export type KjunExecutionVariant = "default" | "secondary" | "primary" | "success" | "warning" | "danger" | "info";
/** An app's own state, or a change to a built-in one: its tone, words and whether it carries the dot. */
export interface KjunExecutionStateSpec {
  variant?: KjunExecutionVariant;
  label?: string;
  dot?: boolean;
}
export type KjunExecutionStates = Partial<Record<string, KjunExecutionStateSpec>>;
/** Which states carry the dot: "running" alone (default), the three in progress ("active"), or every state ("all"). */
export type KjunExecutionIndicator = "running" | "active" | "all";

type MessageKey = "statusQueued" | "statusStarting" | "statusRunning" | "statusStopping" | "statusStopped" | "statusCompleted" | "statusCompletedWithErrors" | "statusFailed";
export const executionStates: Readonly<Record<KjunExecutionStatus, readonly [KjunExecutionVariant, MessageKey]>> = {
  queued: ["secondary", "statusQueued"],
  starting: ["primary", "statusStarting"],
  running: ["primary", "statusRunning"],
  stopping: ["warning", "statusStopping"],
  stopped: ["secondary", "statusStopped"],
  completed: ["success", "statusCompleted"],
  completed_with_errors: ["warning", "statusCompletedWithErrors"],
  failed: ["danger", "statusFailed"],
};
const inProgress = new Set<string>(["starting", "running", "stopping"]);
const own = <T extends object>(map: T | undefined, key: string) => map && Object.prototype.hasOwnProperty.call(map, key) ? (map as Record<string, unknown>)[key] : undefined;

export interface ExecutionStatusInput {
  status?: string | null;
  label?: string;
  states?: KjunExecutionStates;
  indicator?: KjunExecutionIndicator;
}
type StatusMessages = Pick<KjunMessages, MessageKey | "statusUnknown" | "statusNoRuns">;
/**
 * What the badge draws. The app's label wins, then its own state's label, then the built-in words; a status nobody
 * knows reads "unknown" and no status reads "no runs yet". Only the status's own keys count, never inherited ones.
 */
export function executionStatusBadge({ status, label, states, indicator = "running" }: ExecutionStatusInput, messages: StatusMessages) {
  const spec = status ? own(states, status) as KjunExecutionStateSpec | undefined : undefined;
  const builtIn = status ? own(executionStates, status) as (typeof executionStates)[KjunExecutionStatus] | undefined : undefined;
  const variant: KjunExecutionVariant = spec?.variant || builtIn?.[0] || "secondary";
  const text = label || spec?.label || (builtIn ? messages[builtIn[1]] : undefined) || (status ? messages.statusUnknown : messages.statusNoRuns);
  // A running job carries a dot so it reads apart from queued at a glance; the app may mark more.
  const dot = spec?.dot ?? (indicator === "all" || (!!status && (indicator === "active" ? inProgress.has(status) : status === "running")));
  return { variant, text, dot };
}
