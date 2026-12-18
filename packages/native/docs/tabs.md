# KjunTabs

동일 영역의 보기를 선택하고 현재 패널을 표시합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/tabs?platform=native
- 다른 이름: 탭, 탭 전환
- 쓰임: 화면 이동

## 동작과 책임

활성 탭의 name을 value에 연결합니다. 변경 통지를 반영하고 items 또는 TabPane으로 목록과 본문을 구성합니다. disabled 항목은 선택과 보조 메뉴 콜백을 차단하며, 누르는 도중 비활성화·제거되면 예약된 보조 동작을 취소합니다. 스크롤되는 모달이나 패널에서 탭 헤더를 고정하려면 stickyHeader를 주고, 위에 고정된 영역이 있으면 stickyOffset으로 그 높이만큼 띄웁니다. Native는 웹에서만 스스로 고정되며, iOS·Android에서는 탭 막대를 부모 ScrollView의 stickyHeaderIndices에 넣으세요. 탭이 폭을 넘으면 가로로 스크롤되고, 뒤에 탭이 더 있는 가장자리는 흐려집니다. 선택한 탭은 처음 그릴 때와 바뀔 때 보이는 곳으로 스크롤되며, 이때 페이지는 움직이지 않습니다. 이미 선택된 탭을 다시 누르면 변경을 알리지 않습니다.

## 상태·크기

기본 높이는 44px, compact는 32px이며 14px 글자를 사용합니다. 선택은 600, 미선택은 500 굵기와 보조 텍스트 색상으로 구분합니다. underline은 첫 탭과 본문 시작선을 맞추고 2px 선택선을 표시하며, 포커스 테두리를 라벨과 선택선 바깥에 그립니다. pills는 그림자 없는 중립 배경으로 선택을, hover 배경으로 포인터 위치를 표시합니다. Native의 compact 탭은 32px 높이를 유지하면서 44px 터치 영역을 사용합니다. 웹에서 방향키·Home/End로 이동하고 비활성 항목은 건너뜁니다.

## 플랫폼 차이

Vue v-model과 actions 슬롯·tab-menu에 대응해 React·Native는 value·onValueChange·actions·onTabMenu를 제공합니다. 웹 키보드 이동과 Native 누름 조작을 구분합니다.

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

- `value` · `string` · 필수 — 활성 탭 이름은 소비자가 소유하며 변경 요청을 value에 반영합니다.
- `items` · `TabItem[] | undefined` · 기본값 `[]` — 표시할 항목과 항목별 레이블·값·구성 정보입니다.
- `density` · `"compact" | "comfortable" | undefined` · 기본값 `"comfortable"` — underline은 comfortable 44px·compact 32px, pills는 36px·28px 높이입니다. 두 변형 모두 14px 라벨을 사용합니다.
- `variant` · `"underline" | "pills" | undefined` · 기본값 `"underline"` — underline은 라벨 아래 2px 선택선, pills는 둥근 칩 모양으로 선택된 칩이 글자색으로 채워집니다.
- `fullWidth` · `boolean | undefined` · 기본값 `false` — 탭이 가로 폭을 똑같이 나눠 갖습니다. underline 선택선도 탭 폭 전체로 그어집니다.
- `actions` · `ReactNode` — 탭 목록 끝에 배치할 추가 행동 영역입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `stickyHeader` · `boolean | undefined` · 기본값 `false` — Native Web에서 가장 가까운 스크롤 영역에 탭 헤더를 고정합니다. iOS·Android에는 스스로 고정되는 뷰가 없으므로 탭 막대를 부모 ScrollView의 stickyHeaderIndices에 넣으세요.
- `stickyOffset` · `number` · 기본값 `0` — Native Web 고정 헤더의 위쪽 간격(pt)입니다. 기본값은 0이며 stickyHeader=true일 때 적용합니다.
- `lazy` · `boolean | undefined` · 기본값 `false` — 각 TabPane의 내용을 그 탭을 처음 고를 때 그립니다. 한 번 그린 패널은 다른 탭으로 가도 숨긴 채 상태를 지킵니다. 차트·표처럼 무거운 탭이 여럿일 때 첫 화면 비용을 줄입니다. 기본값 false는 모든 패널을 처음부터 그립니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `onValueChange` · `((value: string) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: string) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onTabMenu` · `((event: { name: string; x: number; y: number; pointer: "mouse" | "touch"; }) => void) | undefined` — 탭의 보조 메뉴 행동을 전달합니다.
