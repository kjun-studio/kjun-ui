import { addsTooManyDigits, formatNumberEdit, numberTextChange, type ResolvedNumberInput } from "./number-input";

/** Put a regrouped digit edit in the browser's undo history before the unformatted edit is applied. */
export function regroupBeforeInput(element: HTMLInputElement, event: InputEvent, options: ResolvedNumberInput) {
  const { data, inputType, isComposing, cancelable, defaultPrevented } = event;
  if (!options.grouping || defaultPrevented || !cancelable || isComposing || inputType !== "insertText" || !data || !/^[0-9]$/.test(data)) return;
  const { value, selectionStart: start, selectionEnd: end, selectionDirection: direction, ownerDocument } = element;
  if (element.disabled || element.readOnly || ownerDocument.activeElement !== element || start === null || end === null) return;
  const typed = value.slice(0, start) + data + value.slice(end);
  if (addsTooManyDigits(value, typed, options)) return;
  const next = formatNumberEdit(typed, start + 1, options);
  if (next.caret === null || next.raw !== typed.replace(/,/g, "")) return;
  if (next.text === value) {
    event.preventDefault();
    element.setSelectionRange(next.caret, next.caret);
    return;
  }
  if (typeof ownerDocument.execCommand !== "function") return;

  const change = numberTextChange(value, next.text);
  // The editing command sends the usual input event and preserves browser undo. A direct value assignment loses that history.
  element.setSelectionRange(change.start, change.endBefore);
  if (ownerDocument.execCommand("insertText", false, next.text.slice(change.start, change.endAfter))) {
    event.preventDefault();
    element.setSelectionRange(next.caret, next.caret);
  } else {
    // Let the original input run against the original selection when the editing command is unavailable.
    element.setSelectionRange(start, end, direction ?? undefined);
  }
}
