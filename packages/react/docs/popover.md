# KjunPopover

트리거 가까이에 추가 정보나 작업 영역을 엽니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/popover?platform=react
- 다른 이름: 팝오버, 추가 정보

## 동작과 책임

트리거와 본문을 연결하고 필요하면 열림 상태를 동기화합니다. manualTrigger이면 소비자가 열기 동작을 직접 연결합니다.

## 상태·크기

1px 테두리와 모서리 12px, 메뉴·알림과 같은 떠 있는 패널 그림자를 사용합니다. 기본 폭 240px, 내부 여백 16px, 콘텐츠 간격 12px, 본문 14px·줄 높이 20px입니다. 크기를 지정하지 않은 KjunButton과 KjunFormActions는 sm(32px)으로 그립니다. header 아래 간격은 8px이고, 본문이 스크롤되면 header 아래에 구분선이 생기며 아래에 내용이 더 있는 동안 본문 끝이 흐려집니다(Native는 구분선만). 웹에서는 열린 동안 트리거 버튼이 눌린 색을 유지합니다. 열림·닫힘을 제어하거나 내부 상태로 관리하며 manualTrigger·배치·뒤집기·트리거 폭 맞춤·최대 높이를 조합합니다.

## 플랫폼 차이

Vue는 v-model:open과 trigger 슬롯으로, React·Native는 open·onOpenChange와 trigger prop으로 연결합니다. Native 팝업은 Modal 기반이며 웹 배치 속성의 동작 범위는 API 타입을 따릅니다. returnFocus는 React·Vue에만 있고, Native는 모달이 닫힐 때 플랫폼이 접근성 초점을 돌려줍니다. Native의 modal=false는 화면 판독기 가둠만 끄며 Tab 동작은 해당 없습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunFormActions, KjunPopover } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "popoverOpen": false,
    "result": ""
  });
  function run() {
    setState(state => ({ ...state, result: "팝오버 실행" }));
  }
  return (
    <div>
      <KjunPopover
        noPadding={false}
        ariaLabel={"추가 정보"}
        open={state.popoverOpen}
        onOpenChange={value => setState(state => ({ ...state, popoverOpen: value }))}
        trigger={<>
          <KjunButton variant={"ghost"}>
            {"추가 정보"}
          </KjunButton>
        </>}
        footer={<>
          <KjunFormActions showCancel={false} confirmText={"실행"} onConfirm={run} />
        </>}>
        {"팝오버 내용"}
      </KjunPopover>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `noPadding` · `boolean | undefined` · 기본값 `false` — 기본 16px 패딩과 12px 콘텐츠 간격을 제거합니다. 직접 구성하는 콘텐츠에 사용합니다.
- `open` · `boolean | undefined` — 현재 열림 여부입니다. 생략 시 내부 상태를 사용하는지는 개별 계약을 따릅니다.
- `onOpenChange` · `((v: boolean) => void) | undefined` — 요청된 다음 열림 여부를 전달합니다. 제어형 사용 시 open에 반영하세요.
- `manualTrigger` · `boolean | undefined` · 기본값 `false` — 트리거 자동 처리 대신 소비자가 팝업 열림 상태를 제어합니다.
- `matchTriggerWidth` · `boolean | undefined` · 기본값 `false` — 팝업 너비를 트리거 너비에 맞춥니다.
- `width` · `"sm" | "md" | "lg" | undefined` · 기본값 `md` — 패널 너비 단계입니다. sm 192px·md 240px·lg 320px이며, matchTriggerWidth를 켜면 트리거 너비를 따릅니다.
- `maxHeight` · `Property.MaxHeight<string | number> | undefined` — 콘텐츠 영역의 최대 높이입니다. 넘는 콘텐츠는 내부에서 스크롤합니다.
- `flip` · `boolean | undefined` · 기본값 `true` — 공간이 부족하면 팝업의 반대 방향 배치를 허용합니다.
- `focusOnOpen` · `boolean | undefined` · 기본값 `false` — 팝업을 열 때 내부로 포커스를 이동합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `placement` · `PopoverPlacement | undefined` · 기본값 `"bottom"` — 트리거 기준 위치입니다. top·bottom·left·right는 트리거 가운데에 맞추고, -start·-end는 가장자리를 맞춥니다(위·아래는 시작·끝 가장자리, left·right의 -start는 위끝, -end는 아래끝). 공간이 부족하면 반대쪽으로 뒤집습니다.
- `returnFocus` · `HTMLElement | RefObject<HTMLElement | null> | (() => HTMLElement | null) | undefined` — 닫힌 뒤 초점을 보낼 요소입니다. 요소·ref·요소를 돌려주는 함수를 받습니다. 대상이 없거나 문서에서 사라졌으면 트리거로 돌아갑니다.
- `header` · `ReactNode | ((close: () => void) => ReactNode)` — 고정 머리글입니다. 본문만 스크롤하며 maxHeight는 머리글을 포함한 높이입니다. 웹에서는 ariaLabel이 없으면 대화상자 이름이 되고, Native는 ariaLabel을 지정해야 합니다. Vue는 header 슬롯을 씁니다.
- `footer` · `ReactNode | ((close: () => void) => ReactNode)` — 본문 아래 고정 바닥글입니다. 적용·초기화 같은 동작 버튼(KjunFormActions 등)을 두며, 본문만 스크롤하고 아래에 더 있으면 본문 끝이 흐려집니다. 구분선은 그리지 않습니다. 함수로 넘기면 close를 받습니다. Vue는 footer 슬롯을 씁니다.
- `modal` · `boolean | undefined` · 기본값 `true` — false이면 페이지를 막지 않고, 열릴 때 초점을 가져가지 않습니다(focusOnOpen이면 가져감). 마지막 항목에서 Tab은 닫고 트리거 다음으로, 첫 항목에서 Shift+Tab은 트리거로 갑니다. 바깥을 누르거나 초점이 밖으로 나가면 닫히며 초점을 되돌리지 않고, Escape는 트리거로 돌아갑니다.
- `anchorRect` · `AnchorSource | undefined` — 트리거 대신 붙을 화면(viewport) 사각형 { x, y, width?, height? }입니다. 값이 바뀌면 위치를 다시 잡고, 함수로 넘기면 열려 있는 동안 매 프레임 읽으며 null이면 마지막 위치를 유지합니다. 이때 트리거는 선택이며, 트리거 안의 누름·초점 이동은 비모달 Popover를 닫지 않습니다(편집기를 트리거로 두면 커서 위치 팝오버가 됩니다). 트리거가 없으면 닫힌 뒤 초점은 열 때 있던 요소로 돌아갑니다. 웹 전용입니다.
- `trigger` · `ReactNode | ((open: boolean) => ReactNode)` — 팝오버를 여는 단일 버튼 또는 open을 받아 버튼을 반환하는 함수입니다. aria-haspopup·aria-expanded·aria-controls를 실제 트리거에 전달합니다. KjunButton·KjunTooltip·Fragment·표시용 DOM wrapper를 지원하며 사용자 정의 버튼은 받은 DOM 속성과 ref를 실제 버튼에 전달해야 합니다.
- `children` · `ReactNode | ((close: () => void) => ReactNode)` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
