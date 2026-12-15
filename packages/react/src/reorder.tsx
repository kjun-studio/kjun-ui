import { useState } from "react";
import { useReorderBlocks, type KjunReorderProps } from "../../../shared/package-runtime/use-reorder-blocks";
import { KjunStack } from "./layout-primitives";
import { ReorderContext, ReorderControls, useReorder } from "./reorder-controls";

export type { KjunReorderProps, KjunReorderItem, KjunReorderKey, KjunReorderMove, KjunReorderControls } from "../../../shared/package-runtime/use-reorder-blocks";

/** Only the move controls own a gesture. Editing a block never starts a drag. */
export function KjunReorder(props: KjunReorderProps) {
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const { disabled, note, custom, blocks, fixed } = useReorderBlocks(props);
  const { context, said } = useReorder({
    order: props.order, fixed, reorderable: true, disabled, controls: props.controls ?? "both", noteId: note?.id,
    list, selector: "[data-reorder-index]", owner: ".kjun-reorder", confirmButtons: true,
    onOrderChange: props.onOrderChange, onReorder: props.onReorder,
  });
  return <ReorderContext.Provider value={null}>
    <div className="kjun-reorder" ref={setList}>
      <KjunStack as="ul" gap={props.gap} aria-label={props.ariaLabel}>
        {blocks.map(({ key, value, index, name, place }) => {
          const moves = <ReorderContext.Provider value={context}><ReorderControls place={place} value={value} name={name} menu={props.handlePress === "menu"} /></ReorderContext.Provider>;
          return <li key={key} className="kjun-reorder-item" data-reordering={context?.grabbed === value || undefined}>
            <div className="kjun-reorder-body">{props.renderItem({ value, index, moveControls: custom ? moves : null })}</div>
            {!custom && moves}
          </li>;
        })}
      </KjunStack>
      {note && <div className="kjun-list-footer" id={note.id}>{note.text}</div>}
      <span className="kjun-sr-only" role="status">{said}</span>
    </div>
  </ReorderContext.Provider>;
}
