import { event } from "./helpers.mjs";

export function longPressContract(name, platform) {
  const scope = {
    KjunCard: "pressable 또는 href로 카드 전체를 누를 수 있을 때만 동작합니다.",
    KjunButton: "loading 중에는 동작하지 않습니다. 길게 눌러도 폼을 제출하거나 초기화하지 않습니다.",
    KjunListRow: "행 본문에서만 동작합니다. actions와 순서 변경 조작은 독립적이며 busy 중에는 실행되지 않습니다.",
    KjunPressable: "pressEffect가 none이어도 동작합니다.",
  }[name];
  return event(
    "길게 눌러 보조 동작을 한 번 실행합니다." + (platform === "vue3" ? " 템플릿에서는 @long-press로 연결합니다." : ""),
    "기본 500ms 동안 누르면 실행되고, 스크롤하거나 누름을 취소하면 실행되지 않습니다. " +
      (platform === "native" ? "기기에서는 React Native의 누름 판정을 따릅니다. Native Web에서는 마우스 오른쪽 클릭이나 Shift+Enter로도 실행할 수 있습니다." : "마우스 오른쪽 클릭이나 Shift+Enter로도 실행할 수 있습니다.") + " " + scope,
    platform === "native" ? "GestureResponderEvent" : "없음",
    "반환값은 사용하지 않습니다.",
    "손을 떼도 일반 누름을 다시 실행하지 않습니다. disabled이면 두 동작을 모두 막습니다. 중요한 행동은 화면의 별도 버튼이나 메뉴로도 제공하세요.",
  );
}
