# KjunListSection

제목과 설명이 있는 범용 목록 묶음입니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/list-section?platform=react
- 다른 이름: 목록 섹션, 목록 그룹
- 쓰임: 범용 목록

## 동작과 책임

목록 콘텐츠를 배치하며 정렬·요청 상태를 소유하지 않습니다. 선택 값은 앱이 value·onValueChange(Vue는 v-model)로 넘기면 행의 value와 맞춰 그리고 바뀔 값을 알립니다. reorderable이면 order(행 value 배열)에 있는 행마다 위·아래 이동 버튼을 그리고, 누르면 새 순서를 onOrderChange(Vue v-model:order)로 알립니다. 순서의 적용과 저장은 앱이 하며, 선택 값과 순서는 서로 다른 상태입니다.

## 상태·크기

선택 값·비활성·요청 상태는 앱이 소유합니다. 제목과 설명은 카드 안쪽 16px 여백에 두되 아래는 8px만 띄워 행과 한 묶음으로 읽히게 합니다. 설명 없이 제목만 있으면 제목을 작은 보조색 그룹 라벨로 표시하고 첫 행과의 간격을 더 줄입니다. 둥근 섹션은 행만 카드로 묶고 제목·설명·actions·footer는 카드 밖에 둡니다. actions는 버튼이든 다른 컨트롤이든 제목 첫 줄 가운데에 놓이고, 그 줄보다 커 행에 닿을 때만 닿는 만큼 머리글이 늘어납니다. badge(예: KjunBadge count)는 제목 뒤 첫 줄 가운데에 붙고, 목록 이름에 제목과 함께 읽힙니다. 설명과 footer는 목록의 접근성 설명으로 읽습니다. 비어 있을 때 KjunEmpty는 행 한 개 높이(compact는 44px)의 본문 보조색 안내로 줄어들고, loading을 주면 행 대신 그 내용(예: 행 스켈레톤)을 보입니다. selectionMode="single"이면 목록이 radiogroup이 되어 화살표 키로 고르고, "multiple"이면 행마다 checkbox로 읽고 고른 행에 체크를 그립니다. reorderable 목록에서 맨 위 행의 위 버튼과 맨 아래 행의 아래 버튼은 꺼집니다. 앱이 새 순서를 적용하면 포커스는 옮긴 행의 같은 버튼에 남고(그 버튼이 꺼지면 반대 버튼), 행 이름과 새 위치를 알립니다. 앱이 적용하지 않은 이동은 알리지 않습니다. 자동 정렬 중에는 reorderDisabled로 버튼을 끄고 reorderDisabledText로 이유를 보입니다. reorderControls="handle"이면 버튼 대신 끄는 손잡이를 그립니다. 끄는 행은 hover 배경으로 표시하고, 포인터가 이웃 행의 가운데를 지날 때마다 한 칸씩 자리를 바꿉니다. 키보드에서는 손잡이에서 Enter·Space로 잡고 화살표로 옮긴 뒤 Enter로 놓거나 Escape로 되돌립니다. variant="details"는 누르지 않고 읽는 항목·값 목록(결제 정보·주문 정보·영수증)입니다. 행은 32px이고 구분선 없이 여백으로 나누며, 라벨은 보조색 본문체로 최대 40% 폭, 값은 글자색으로 남은 폭을 씁니다. 짧은 값은 끝선에 붙고 줄바꿈하는 값은 시작에서부터 읽힙니다. 누르는 행(변경·영수증 보기)은 details 안에 넣지 말고 바로 아래 기본 섹션에 둡니다. 그룹을 나눌 때는 KjunListGroup variant="flush"로 details 섹션을 여러 개 쌓습니다.

## 플랫폼 차이

웹은 section과 ul, Native는 목록 의미를 가진 View로 구성합니다. 순서 변경 안내는 웹에서 status 영역으로, Native 기기에서는 스크린리더 알림으로 읽습니다. 옮긴 뒤 포커스 유지는 웹에서만 합니다. 끄는 손잡이는 웹에서만 그리며, Native는 reorderControls 값과 관계없이 위·아래 버튼을 그립니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunListRow, KjunListSection } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "theme": "system"
  });
  return (
    <KjunListSection
      title={"화면 테마"}
      description={"앱의 색 모드를 고릅니다."}
      selectionMode={"single"}
      value={state.theme}
      onValueChange={value => setState(state => ({ ...state, theme: value }))}
      footer={<>
        {"바꾼 테마는 이 기기에만 적용됩니다."}
      </>}>
      <KjunListRow title={"밝게"} value={"light"} />
      <KjunListRow title={"어둡게"} value={"dark"} />
      <KjunListRow title={"시스템 설정"} description={"기기의 화면 모드를 따릅니다."} value={"system"} />
    </KjunListSection>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `title` · `string | undefined` — 영역이나 행의 제목입니다. 긴 문구는 줄바꿈합니다.
- `description` · `string | undefined` — 제목 또는 행동을 보충하는 설명입니다.
- `actions` · `ReactNode` — 주 콘텐츠와 분리된 보조 행동입니다.
- `children` · `ReactNode` — 영역 안에 배치할 소비자 콘텐츠입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `badge` · `ReactNode` — 섹션 제목 바로 뒤에 붙이는 짧은 표시입니다(개수·새 항목).
- `id` · `string` — 루트 section의 id입니다.
- `className` · `string` — 루트(kjun-list-section)에 더할 클래스입니다. 간격·모서리는 radius·density·KjunListGroup로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 인라인 스타일입니다. 바깥 여백이나 폭 제한에 쓰세요.
- `surface` · `boolean | "muted"` · 기본값 `true` — 섹션 바탕을 칠하는 방식입니다.
- `bleed` · `boolean` · 기본값 `false` — 섹션을 부모의 안쪽 여백 너머 가장자리까지 넓힙니다.
- `divider` · `boolean | undefined` · 기본값 `true` — 행 사이 구분선을 그립니다. 기본값 true이며 false면 선 없이 붙여 그립니다.
- `density` · `"default" | "compact" | undefined` · 기본값 `"default"` — 행 밀도입니다. 기본값 default는 높이 56, compact는 44(터치 최소 크기)에 위아래 여백 12이며 시작 여백 16은 같습니다.
- `radius` · `"sm" | "md" | "lg" | "xl" | "none" | undefined` — 행을 카드와 같은 단계(none·sm·md·lg·xl = 0·8·12·16·24)의 둥근 카드로 묶고, 행 누름 배경·구분선을 그 모서리로 잘라 냅니다. 제목·설명·actions·footer는 카드 밖에 둡니다. 기본값 none은 이전처럼 각진 모양입니다. 첫 행과 마지막 행의 누름 배경·키보드 초점 링은 카드 모서리를 따릅니다.
- `variant` · `"default" | "open" | "details"` — 행을 그리는 모양입니다.
- `titleVariant` · `"title" | "label" | undefined` — 섹션 제목 모양을 고릅니다.
- `headingLevel` · `2 | 3 | 4 | undefined` · 기본값 `3` — 섹션 제목의 제목 수준입니다.
- `empty` · `ReactNode` — 행이 없을 때 행 자리에 표시할 내용입니다.
- `footer` · `ReactNode` — 행 아래 둘 보조 안내문입니다.
- `loading` · `ReactNode` — 행을 불러오는 동안 행(과 empty) 자리에 표시할 내용입니다.
- `selectionMode` · `"none" | "single" | "multiple"` · 기본값 `"none"` — 행이 고르는 선택지인지, 몇 개를 고르는지 정합니다.
- `value` · `string | number | null | (string | number)[]` — 고른 행들의 value입니다.
- `onValueChange` · `((value: ListChoiceValue | ListChoiceValue[]) => void) | undefined` — 고른 행 값의 변경을 요청합니다.
- `reorderable` · `boolean | undefined` · 기본값 `false` — 행 순서를 사용자가 바꿀 수 있게 합니다. order에 있는 value를 가진 행마다 위·아래 이동 버튼을 행의 actions 뒤에 그립니다. 순서는 앱이 관리하며 KJUN은 행을 직접 옮기지 않습니다. 기본값 false입니다.
- `order` · `readonly ListChoiceValue[] | undefined` — 보이는 순서대로 나열한 행 value 배열입니다. 앱이 이 순서로 행을 그립니다. 배열에 없는 value의 행과 value가 없는 행은 이동 버튼이 없습니다. reorderable에 필요합니다.
- `onOrderChange` · `((order: ListChoiceValue[]) => void) | undefined` — 행을 옮긴 뒤의 새 순서를 알립니다.
- `onReorder` · `((move: KjunListReorderMove) => void) | undefined` — 같은 이동을 자세히 알립니다.
- `reorderControls` · `KjunListReorderControls | undefined` · 기본값 `"buttons"` — 이동 컨트롤의 종류입니다. buttons(기본값)는 위·아래 버튼, handle은 끄는 손잡이, both는 둘 다입니다. 손잡이는 포인터로 끌면 이웃 행의 가운데를 지날 때마다 한 칸씩 옮기고, 키보드에서는 Enter·Space로 잡은 뒤 위·아래 화살표로 옮기고 Enter로 놓으며 Escape로 처음 자리에 되돌립니다. 끌거나 잡은 동안에는 한 칸마다 onOrderChange만, 놓을 때 onReorder가 한 번 발생합니다. 스크린리더의 누르기로도 잡고 놓을 수 있지만, 탐색 모드에서는 화살표 키를 스크린리더가 먼저 쓰므로 스크린리더 사용자를 위해서는 버튼이 함께 있는 both를 권합니다. 앱이 한 칸 이동을 적용하지 않으면 그 칸에서 멈추고, 놓을 때는 마지막 요청이 적용되기를 잠시 기다린 뒤 알립니다. Native는 손잡이를 그리지 않고 항상 위·아래 버튼을 그립니다.
- `reorderDisabled` · `boolean | undefined` · 기본값 `false` — 이동 버튼을 모두 끕니다. 가격순처럼 자동 정렬 중일 때 켜세요. 기본값 false입니다.
- `reorderDisabledText` · `string | undefined` — 이동을 끈 이유입니다. reorderDisabled일 때 행 아래에 보이고 이동 버튼의 설명으로 함께 읽습니다.

## 상태 소유

- 목록 콘텐츠를 배치하며 정렬·요청 상태를 소유하지 않습니다. 선택 값은 앱이 value·onValueChange(Vue는 v-model)로 넘기면 행의 value와 맞춰 그리고 바뀔 값을 알립니다. reorderable이면 order(행 value 배열)에 있는 행마다 위·아래 이동 버튼을 그리고, 누르면 새 순서를 onOrderChange(Vue v-model:order)로 알립니다. 순서의 적용과 저장은 앱이 하며, 선택 값과 순서는 서로 다른 상태입니다.
- 웹은 section과 ul, Native는 목록 의미를 가진 View로 구성합니다. 순서 변경 안내는 웹에서 status 영역으로, Native 기기에서는 스크린리더 알림으로 읽습니다. 옮긴 뒤 포커스 유지는 웹에서만 합니다. 끄는 손잡이는 웹에서만 그리며, Native는 reorderControls 값과 관계없이 위·아래 버튼을 그립니다.
