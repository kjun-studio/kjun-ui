import { View } from "react-native";
import { tokens } from "@kjun-ui/tokens";
import { useReorderBlocks, type KjunReorderProps } from "../../../shared/package-runtime/use-reorder-blocks";
import { KjunStack, KjunText } from "./layout-primitives";
import { ReorderContext, ReorderControls, useReorder } from "./reorder-controls";

export type { KjunReorderProps, KjunReorderItem, KjunReorderKey, KjunReorderMove, KjunReorderControls } from "../../../shared/package-runtime/use-reorder-blocks";

/** As in ListSection, Native gives every item an accessible pair of move buttons. */
export function KjunReorder(props: KjunReorderProps) {
  const { disabled, note, custom, blocks, fixed } = useReorderBlocks(props);
  const { context, status } = useReorder({
    order: props.order, fixed, reorderable: true, disabled, note, confirmButtons: true,
    onOrderChange: props.onOrderChange, onReorder: props.onReorder,
  });
  return <ReorderContext.Provider value={null}>
    <View>
      <KjunStack role="list" accessibilityLabel={props.ariaLabel} gap={props.gap}>
        {blocks.map(({ key, value, index, name, place }) => {
          const moves = <ReorderContext.Provider value={context}><ReorderControls place={place} value={value} name={name} /></ReorderContext.Provider>;
          return <View key={key} role="listitem" style={{ flexDirection: "row", alignItems: "flex-start", gap: tokens.space.inline.sm }}>
            <View style={{ flex: 1, minWidth: 0 }}>{props.renderItem({ value, index, moveControls: custom ? moves : null })}</View>
            {!custom && <View style={{ alignSelf: "stretch", justifyContent: "center", flexShrink: 0,
              maxHeight: tokens.button.heights.sm + 2 * tokens.space.stack.sm }}>{moves}</View>}
          </View>;
        })}
      </KjunStack>
      {note && <View nativeID={note.id} style={{ paddingTop: tokens.extensions.list.footerGap }}>
        <KjunText variant="caption" tone="tertiary">{note.text}</KjunText>
      </View>}
      {status}
    </View>
  </ReorderContext.Provider>;
}
