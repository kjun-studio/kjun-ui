import { useKjunMessages } from "../../../shared/package-runtime/messages-context";
import { LayerScope, useLayer } from "../../../shared/package-runtime/use-layer";
import { useAfterCloseRef } from "../../../shared/package-runtime/use-after-close";
import { usePresence } from "../../../shared/package-runtime/use-presence";
import { useReducedMotion } from "./use-reduced-motion";
import { tokens,type ButtonVariant,type InputSize } from "@kjun-ui/tokens";
import { useId,useLayoutEffect,useRef,type ReactNode } from "react";
import { observeFormActions } from "../../../shared/package-runtime/form-actions";
import { Dialog,Heading,Modal,ModalOverlay } from "react-aria-components";
import { KjunButton,KjunIcon } from "./button";
import { useActionSize } from "../../../shared/package-runtime/action-size";
import { FeedbackLayerOutlet } from "./overlay-host";
import { useKjunPortalContainer } from "./provider";
import { resolveFocusReturn, type FocusReturn } from "./floating-panel";
import { hasContent } from "../../../shared/package-runtime/content-presence";
import { modalCloseStyle } from "../../../shared/package-runtime/modal-geometry";
export interface KjunFormActionsProps {
  size?: InputSize;
  cancelText?: string;
  confirmText?: string;
  showCancel?: boolean;
  showConfirm?: boolean;
  cancelDisabled?: boolean;
  /** The id of a form elsewhere on the page: the confirm button then submits it (Enter in a field submits it too), so a form in a
   * modal body needs no hidden submit button. Handle the save in the form's submit event. */
  form?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  variant?: Extract<ButtonVariant, "primary" | "danger" | "success">;
  cancelVariant?: "ghost" | "secondary";
  /** The buttons fill the row: true gives each the same width, "primary" makes the confirm button twice as wide as cancel.
   * Stacked rows are full width either way. */
  fill?: boolean | "primary";
  onCancel?: () => void;
  onConfirm?: () => void;
}
export function KjunFormActions({
  size: requested,
  cancelText,
  confirmText,
  showCancel = true,
  showConfirm = true,
  cancelDisabled = false,
  form,
  confirmDisabled = false,
  loading = false,
  variant = "primary",
  cancelVariant = "ghost",
  fill = false,
  onCancel,
  onConfirm,
}: KjunFormActionsProps) {
  const m = useKjunMessages();
  // Unset, the buttons take the size of the container they sit in (a Popover, an Alert), else lg.
  const size = useActionSize(requested, "lg");
  cancelText ??= m.cancel;
  confirmText ??= m.save;
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => observeFormActions(ref.current!), []);
  return (
    <div className="kjun-form-actions" ref={ref} data-fill={fill === "primary" ? "primary" : fill ? "equal" : undefined}>
      {showCancel && (
        <KjunButton
          size={size}
          variant={cancelVariant}
          disabled={cancelDisabled}
          onClick={onCancel}
        >
          {cancelText}
        </KjunButton>
      )}
      {showConfirm && (
        <KjunButton
          size={size}
          variant={variant}
          disabled={confirmDisabled}
          loading={loading}
          type={form ? "submit" : "button"}
          form={form}
          onClick={onConfirm}
        >
          {confirmText}
        </KjunButton>
      )}
    </div>
  );
}
export interface KjunModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose?: () => void;
  /** Called once after the close finishes and the layer has left the screen (not when it mounts closed or reopens during the exit). */
  onAfterClose?: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  closable?: boolean;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  showHeader?: boolean;
  showFooter?: boolean;
  showConfirmButton?: boolean;
  showCancelButton?: boolean;
  confirmText?: string;
  cancelText?: string;
  /** The id of a form elsewhere on the page: the confirm button then submits it (Enter in a field submits it too), so a form in a
   * modal body needs no hidden submit button. Handle the save in the form's submit event. */
  form?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  noPadding?: boolean;
  height?: string;
  confirmVariant?: "primary" | "danger" | "success";
  footerSize?: InputSize;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
  /** Id of the element that describes the dialog (e.g. its message), read after its name. */
  ariaDescribedBy?: string;
  /** "alertdialog" for a window that asks the user to confirm or acknowledge something (a confirmation, a warning). */
  role?: "dialog" | "alertdialog";
  /** Read after the exit finishes; a missing target falls back to the opener or parent window. */
  returnFocus?: FocusReturn;
}
export function KjunModal({
  open,
  onOpenChange,
  onClose,
  onAfterClose,
  onCancel,
  onConfirm,
  title = "",
  size = "md",
  closable = true,
  closeOnOverlay = true,
  closeOnEsc = true,
  showHeader = true,
  showFooter = false,
  showConfirmButton = true,
  showCancelButton = true,
  confirmText,
  cancelText,
  form,
  confirmDisabled = false,
  loading = false,
  noPadding = false,
  height,
  confirmVariant = "primary",
  footerSize = "md",
  header,
  footer,
  children,
  ariaLabel,
  ariaDescribedBy,
  role = "dialog",
  returnFocus,
}: KjunModalProps) {
  const m = useKjunMessages();
  confirmText ??= m.confirm;
  cancelText ??= m.cancel;
  const motion = usePresence(open, useReducedMotion());
  const afterCloseRef = useAfterCloseRef(open, onAfterClose);
  const portalContainer = useKjunPortalContainer();
  const id = "kjun-" + useId();
  const explicitLabel = ariaLabel?.trim();
  // Without a title or header only the close button remains: no title band, no empty heading.
  const custom = hasContent(header), titled = showHeader && (custom || !!title.trim());
  const labelledByHeading = titled && !explicitLabel;
  const close = () => {
    // While the confirm action runs the window stays open (as Confirm and Prompt do while busy).
    if (!open || loading) return;
    onOpenChange(false);
    onClose?.();
  };
  const layer = useLayer(open, motion.present, "window", () => { if (closeOnEsc) close(); }, undefined, resolveFocusReturn(returnFocus));
  if (portalContainer === null) return null;
  return (
    <LayerScope.Provider value={layer.id}>
    <ModalOverlay
      ref={afterCloseRef}
      style={{ zIndex: layer.zIndex }}
      // Retain inactive content without retaining its focus trap or outside isolation.
      isOpen={motion.present && layer.active}
      isExiting={motion.present && !layer.active}
      onOpenChange={(value) => {
        if (value) onOpenChange(true);
        else close();
      }}
      isDismissable={closeOnOverlay}
      isKeyboardDismissDisabled={layer.keyboardManaged || !closeOnEsc}
      className="kjun-scope kjun-modal-overlay"
      data-motion="modal" data-motion-open={String(motion.active)}
      inert={!open || !layer.active}
      UNSTABLE_portalContainer={portalContainer}
    >
      <Modal
        className="kjun-modal"
        data-size={size}
        data-fixed={!!height}
        style={{
          zIndex: layer.state.zIndex(layer.id, "content"),
          width:
            size === "full" ? "calc(100vw - 2 * var(--_kjun-geometry-modal-mobile-inset))" : tokens.modal.widths[size],
          height:
            height || (size === "full" ? "calc(100dvh - 2 * var(--_kjun-geometry-modal-mobile-inset))" : undefined),
        }}
      >
        <Dialog
          className="kjun-modal-dialog"
          ref={node => { const entry = layer.state.entries.get(layer.id); if (entry) entry.root = node; }}
          aria-label={explicitLabel || (labelledByHeading ? undefined : title.trim() || m.dialog)}
          aria-labelledby={labelledByHeading ? id : undefined}
          aria-describedby={ariaDescribedBy}
          role={role}
        >
          {showHeader && (titled || closable) && (
            <div className="kjun-modal-header" data-bare={titled ? undefined : ""}>
              {/* A header slot may hold buttons or badges, so it gets a plain labelled box, not the heading. */}
              {titled && (custom
                ? <div id={id} className="kjun-modal-title">{header}</div>
                : <Heading slot="title" id={id} className="kjun-modal-title">{title}</Heading>)}
              {closable && (
                <KjunButton size="sm" variant="ghost" ariaLabel={m.close} onClick={close} disabled={loading}
                  className="kjun-modal-close" style={modalCloseStyle}>
                  <KjunIcon name="x" size={tokens.modal.closeIconSize} />
                </KjunButton>
              )}
            </div>
          )}
          <div
            className="kjun-modal-body"
            data-no-padding={noPadding ? "" : undefined}
          >
            {children}
          </div>
          {(showFooter || hasContent(footer)) && (
            <div className="kjun-modal-footer">
              {hasContent(footer) ? footer : (
                <KjunFormActions
                  size={footerSize}
                  cancelVariant="secondary"
                  showCancel={showCancelButton}
                  showConfirm={showConfirmButton}
                  cancelText={cancelText}
                  confirmText={confirmText}
                  cancelDisabled={loading}
                  form={form}
                  confirmDisabled={confirmDisabled}
                  loading={loading}
                  variant={confirmVariant}
                  onConfirm={onConfirm}
                  onCancel={() => {
                    onCancel?.();
                    close();
                  }}
                />
              )}
            </div>
          )}
          <FeedbackLayerOutlet />
        </Dialog>
      </Modal>
    </ModalOverlay>
    </LayerScope.Provider>
  );
}
