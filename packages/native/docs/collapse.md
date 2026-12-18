# KjunCollapse

버튼이나 스위치에 연결한 상세 영역을 접고 펼칩니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/collapse?platform=native
- 다른 이름: 접기, 펼치기, 상세 영역, Collapsible, Disclosure
- 쓰임: 필터 펼치기, 입력값 유지

## 동작과 책임

여는 버튼과 open은 앱이 관리합니다. 제목 줄까지 필요하면 Accordion을 사용하세요. 웹에서는 버튼의 aria-expanded에 open을, aria-controls에 본문의 id를 연결합니다. 안쪽에 포커스가 있는 상태에서 외부 동작으로 접을 때는 먼저 여는 버튼으로 포커스를 옮기세요.

## 상태·크기

닫기 시작부터 본문을 조작할 수 없습니다. 닫힌 뒤 본문을 제거합니다. 입력 예제에서는 본문이 검색어를 관리하므로 다시 열면 입력칸이 비어 있습니다. keepMounted를 켜면 처음 연 뒤부터 본문과 검색어가 유지됩니다. 부모가 관리하는 값은 이 설정과 관계없이 유지됩니다. 높이가 바뀌면 새 높이를 따라가며 동작 줄이기 설정에서는 즉시 전환합니다. 처음 표시할 때와 중간에 취소한 전환에는 완료 이벤트가 없습니다.

## 플랫폼 차이

Vue는 기본 슬롯과 after-open·after-close 이벤트를, React와 Native는 children과 onAfterOpen·onAfterClose를 사용합니다. Native에서는 버튼의 expanded 접근성 상태를 연결합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunText, KjunButton, KjunCard, KjunCollapse, KjunStack } from "@kjun-ui/native";
import { Text } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "expanded": true
  });
  function toggle() {
    setState(state => ({ ...state, expanded: !state.expanded }));
  }
  return (
    <KjunStack gap={"sm"}>
      <KjunButton
        variant={"secondary"}
        suffixIcon={state.expanded ? "chevron-up" : "chevron-down"}
        accessibilityState={{ expanded: state.expanded }}
        onPress={toggle}>
        <Text>{"상세 조건"}</Text>
      </KjunButton>
      <KjunCollapse open={state.expanded} id={"detail-conditions"} keepMounted={false}>
        <KjunCard surface={"muted"}>
          <KjunText>
            <Text>{"완료한 작업도 표시합니다."}</Text>
          </KjunText>
        </KjunCard>
      </KjunCollapse>
    </KjunStack>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `open` · `boolean` · 필수 — 앱이 정한 펼침 상태입니다. true이면 펼치고 false이면 접습니다.
- `id` · `string | undefined` — 본문을 가리키는 고유 ID입니다. 웹에서는 여는 버튼의 aria-controls와 연결합니다.
- `keepMounted` · `boolean | undefined` · 기본값 `false` — 처음 펼친 뒤부터 접혀 있어도 입력값 등 본문의 상태를 보존합니다.
- `onAfterOpen` · `(() => void) | undefined` — 본문을 펼친 뒤에 알립니다.
- `onAfterClose` · `(() => void) | undefined` — 본문을 접은 뒤에 알립니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.

## 상태 소유

- 앱이 여는 버튼과 open을 관리합니다. 웹에서는 버튼의 aria-expanded에 open을, aria-controls에 본문의 id를 연결합니다.
- 처음 열기 전에는 본문을 생성하지 않습니다. 접은 뒤에도 입력 상태가 필요하다면 keepMounted를 켜세요.
