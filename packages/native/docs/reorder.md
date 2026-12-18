# KjunReorder

카드나 입력 폼을 같은 목록 안에서 위아래로 옮깁니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/reorder?platform=native
- 다른 이름: 순서 변경, 드래그 정렬, 순서 이동, Sortable
- 쓰임: 카드 정렬, 중첩 편집

## 동작과 책임

겹치지 않는 문자열이나 숫자 ID를 order에 넣고, 새 순서 요청을 즉시 반영합니다. 이동을 마치면 reorder로 받은 order를 저장합니다. 각 항목의 입력값은 위치 대신 ID로 관리합니다. 정해진 행 구성에는 ListSection의 reorderable을 사용하세요.

## 상태·크기

fixedValues에 넣은 항목은 움직이지 않으며 다른 카드도 그 위치를 넘어갈 수 없습니다. 웹에서 손잡이를 끌거나 Enter·Space로 잡고 방향키로 이동합니다. 스크롤 영역 가장자리까지 끌면 자동으로 스크롤하고, 키보드나 버튼으로 옮긴 항목은 화면 안에 보이도록 스크롤합니다. 손잡이만 표시할 때 handlePress="menu"를 주면 짧게 눌러도 이동 방향을 고를 수 있습니다. Enter·Space로 놓고 Escape로 취소합니다. 첫 항목은 위로, 마지막 항목은 아래로 옮길 수 없습니다. ID가 중복되면 이동을 잠급니다. 중첩 목록은 각각 따로 정렬합니다.

## 플랫폼 차이

Vue는 v-model:order와 item 슬롯, React와 Native는 order·onOrderChange와 renderItem을 사용합니다. controlsPlacement="custom"이면 moveControls를 카드 헤더 등 버튼 바깥에 한 번 넣습니다. Native는 controls와 관계없이 위·아래 버튼을 제공합니다. 기기에서는 앱의 ScrollView가 옮긴 항목 위치로 스크롤하도록 onReorder에서 처리하세요.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunCard, KjunReorder } from "@kjun-ui/native";

export default function Example() {
  const [state, setState] = useState({
    "order": [
      "자료 수집",
      "초안 작성",
      "최종 검토"
    ]
  });
  return (
    <KjunReorder
      controls={"both"}
      disabled={false}
      order={state.order}
      onOrderChange={value => setState(state => ({ ...state, order: value }))}
      controlsPlacement={"end"}
      gap={"md"}
      ariaLabel={"작업 순서"}
      disabledText={"저장하는 동안 순서를 변경할 수 없습니다."}
      renderItem={({ value }) => (
      <KjunCard title={value} surface={"muted"} padding={"sm"} />
      )} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `order` · `readonly ReorderKey[]` · 필수 — 현재 순서대로 나열한 고유한 문자열 또는 숫자 ID입니다. 중복되면 이동할 수 없습니다.
- `onOrderChange` · `((order: ReorderKey[]) => void) | undefined` — 새 순서를 요청합니다.
- `onReorder` · `((move: ReorderMove) => void) | undefined` — 이동을 마친 항목과 순서를 전달합니다.
- `renderItem` · `(item: KjunReorderItem) => ReactNode` · 필수 — 항목의 내용을 그립니다.
- `itemLabel` · `((value: ReorderKey, index: number) => string) | undefined` — ID와 현재 위치로 이동 버튼과 안내에 쓸 이름을 반환합니다. 생략하면 ID를 읽습니다.
- `controls` · `KjunReorderControls | undefined` · 기본값 `"both"` — buttons는 위·아래 버튼, handle은 손잡이, both는 둘 다 표시합니다. Native에서는 항상 버튼을 사용합니다.
- `handlePress` · `"menu" | undefined` — 웹에서 controls="handle"과 함께 "menu"를 지정하면 손잡이를 짧게 눌러 위·아래 이동 메뉴를 엽니다. 끌기와 키보드 이동도 유지합니다. Native는 위·아래 버튼을 씁니다.
- `fixedValues` · `readonly ReorderKey[] | undefined` — 위치를 고정할 ID 배열입니다. 고정한 항목은 자물쇠와 고정 문구로 표시하며 다른 항목도 그 자리를 넘어갈 수 없습니다. 본문은 계속 편집할 수 있습니다.
- `controlsPlacement` · `"custom" | "end" | undefined` · 기본값 `"end"` — end는 항목 끝에 배치합니다. custom은 항목 안에서 moveControls를 한 번 직접 배치합니다.
- `gap` · `StackGap | undefined` · 기본값 `"md"` — 항목 사이의 세로 간격을 Stack의 간격 단계로 지정합니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `disabledText` · `string | undefined` — 이동할 수 없는 이유를 목록 아래에 표시하고 조작부에 연결합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.

## 상태 소유

- 앱이 겹치지 않는 문자열 또는 숫자 ID의 순서를 관리합니다. 이동할 때마다 새 순서를 반영하고, 저장은 이동이 끝날 때 한 번 처리하세요.
- 항목에 입력한 값은 ID별로 보관합니다. 중첩 목록마다 별도 순서를 사용하며 목록 사이로 옮길 수 없습니다.
- Native는 controls 설정과 관계없이 위·아래 버튼을 표시합니다.

## 관련 타입

### KjunReorderMove

순서 변경을 마친 결과입니다.

- `value` · `string | number` — 옮긴 항목의 ID입니다.
- `from` · `number` — 처음 위치입니다. 첫 항목은 0입니다.
- `to` · `number` — 마지막 위치입니다. 첫 항목은 0입니다.
- `order` · `(string | number)[]` — 이동을 반영한 전체 순서입니다.
