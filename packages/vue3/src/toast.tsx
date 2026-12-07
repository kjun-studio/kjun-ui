import { toastPresentation } from "../../../shared/package-runtime/toast-presentation";
import { spinnerGlyph } from "./spinner-glyph";
import { attachToastSwipe } from "../../../shared/package-runtime/toast-swipe";
import { useKjunMessages } from "./runtime/messages";
import { onBeforeUnmount, onMounted, ref, type PropType } from "vue";
import { defineComponent } from "./runtime/component";
import { createFeedbackController, tokens, type ToastItem } from "@kjun-ui/tokens";
import { KjunIcon } from "./button";

type Controller = ReturnType<typeof createFeedbackController>;
export const ToastView = defineComponent({
  name: "KjunToastView",
  props: { toast: { type: Object as PropType<ToastItem>, required: true }, controller: { type: Object as PropType<Controller>, required: true } },
  setup(props) {
    const m = useKjunMessages();
    const card = ref<HTMLElement | null>(null);
    // Pointer and focus pauses belong to the whole stack (ToastStack); a swipe pauses only this toast.
    const reasons = { swipe: Symbol("kjunToastSwipe") };
    let detach: (() => void) | undefined;
    onMounted(() => {
      if (card.value) detach = attachToastSwipe(card.value, {
        hold: () => props.controller.pauseToast(props.toast.id, reasons.swipe),
        release: () => props.controller.resumeToast(props.toast.id, reasons.swipe),
        close: () => props.controller.closeToast(props.toast.id, "close"),
      });
    });
    onBeforeUnmount(() => {
      detach?.();
      for (const reason of Object.values(reasons)) props.controller.resumeToast(props.toast.id, reason);
    });
    return () => {
      const toast = props.toast, { tone, icon, customIcon, compact, closable, sideAction, role, live } = toastPresentation(toast);
      const action = toast.action && (
        <button type="button" class="kjun-toast-action" onClick={() => { try { toast.action?.onClick(); } finally { props.controller.closeToast(toast.id, "action"); } }}>{toast.action.label}</button>
      );
      return (
        <div ref={card} class="kjun-toast" data-tone={tone} data-title={String(!!toast.title)} data-compact={compact ? "true" : undefined}
          data-loading={toast.loading ? "true" : undefined} data-side={String(sideAction || closable)} data-icon={!icon ? "none" : customIcon ? "custom" : undefined} role={role} aria-live={live}>
          {icon && <span class="kjun-toast-icon" style={{ color: `var(--_kjun-color-${tone}-accent)` }}>{toast.loading ? spinnerGlyph({ size: tokens.extensions.toast.iconSize }) : <KjunIcon name={icon} />}</span>}
          <div class="kjun-toast-content">
            {toast.title && <strong>{toast.title}</strong>}
            <span class="kjun-toast-message">{toast.message}</span>
            {toast.action && !sideAction && <div class="kjun-toast-actions">{action}</div>}
          </div>
          {(sideAction || closable) && (
            <div class="kjun-toast-side">
              {sideAction && action}
              {closable && <button type="button" class="kjun-toast-close" aria-label={m.value.closeNotification} onClick={() => props.controller.closeToast(toast.id, "close")}><KjunIcon name="x" /></button>}
            </div>
          )}
        </div>
      );
    };
  },
});
