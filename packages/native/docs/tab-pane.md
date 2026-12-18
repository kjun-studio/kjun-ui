# KjunTabPane

Tabs의 제목과 연결된 본문을 구성합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/tab-pane?platform=native
- 다른 이름: 탭 패널, 탭 내용
- 쓰임: 화면 이동

## 동작과 책임

Tabs에 name·label과 본문을 제공하는 하위 구성입니다. 자체 value는 없으며 활성 선택값은 부모 Tabs에 연결합니다.

## 상태·크기

name으로 선택값과 연결합니다. 세 플랫폼 모두 자식을 함께 마운트하고 탭 전환 중에도 내부 상태를 유지합니다. Tabs에 lazy를 주면 패널 내용은 그 탭을 처음 고를 때 그리고, 그 뒤로는 숨긴 채 유지합니다. 선택되지 않은 패널은 화면·키보드·접근성 탐색에서 숨깁니다. 패널 제거 또는 페이지 이탈 시 자식이 해제됩니다. 숨겨진 자식의 효과·타이머는 유지되므로 프로젝트가 선택값에 따라 요청·구독을 제어합니다.

## 플랫폼 차이

세 플랫폼 모두 부모 Tabs가 자식 TabPane의 props(name·label·badge·badgeVariant 등)로 탭을 구성합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunTabPane, KjunTabs } from "@kjun-ui/native";
import { Text } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "tab": "one"
  });
  return (
    <KjunTabs
      value={state.tab}
      onValueChange={value => setState(state => ({ ...state, tab: value }))}
      variant={"underline"}
      density={"comfortable"}>
      <KjunTabPane name={"one"} label={"첫 탭"}>
        <Text>{"첫 내용"}</Text>
      </KjunTabPane>
      <KjunTabPane name={"two"} label={"둘째 탭"}>
        <Text>{"둘째 내용"}</Text>
      </KjunTabPane>
      <KjunTabPane name={"blocked"} label={"비활성 탭"} disabled={true}>
        <Text>{"비활성 내용"}</Text>
      </KjunTabPane>
    </KjunTabs>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `name` · `string` · 필수 — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `label` · `string` · 필수 — 사용자에게 표시할 주된 라벨입니다.
- `icon` · `string | undefined` — 콘텐츠와 함께 표시할 아이콘 이름입니다.
- `badge` · `string | number | undefined` — 탭 라벨 옆 배지의 내용입니다.
- `badgeVariant` · `"secondary" | "danger" | "success" | "warning" | "info" | "primary" | "default" | undefined` — 탭 배지의 강조 스타일입니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
