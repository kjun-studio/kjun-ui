# KjunFormActions

확인·취소 액션과 로딩 중 중복 실행 방지를 연결합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/form-actions?platform=react
- 다른 이름: 폼 버튼, 저장 취소
- 쓰임: 저장 폼

## 동작과 책임

확인·취소 버튼을 배치하는 컨테이너입니다. 자체 입력값은 없으며 각 행동에서 저장·취소 업무를 소비자가 실행합니다.

## 상태·크기

기본 lg는 최소 48px이며 밀도 높은 폼에는 md(40px)를 명시합니다. size를 지정하지 않으면 감싼 KjunPopover(sm)·KjunAlert의 버튼 크기를 따릅니다. 두 버튼이 한 줄에 들어가지 않으면 취소 → 확인 순서로 전체 너비의 세로 배치를 사용하고 8px 간격을 유지합니다. 긴 문구는 영역 안에서 줄바꿈합니다. loading은 확인 동작만 막고 라벨 공간과 너비·높이를 유지합니다.

## 플랫폼 차이

Vue confirm·cancel 이벤트와 React·Native onConfirm·onCancel을 연결합니다. loading은 확인 버튼에 적용하고 취소 비활성은 cancelDisabled로 별도 설정합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFormActions } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function confirm() {
    setState(state => ({ ...state, result: "확인" }));
  }
  function cancel() {
    setState(state => ({ ...state, result: "취소" }));
  }
  return (
    <div>
      <div
        style={{
          "width": "360px",
          "maxWidth": "100%",
          "display": "flex",
          "flexDirection": "column",
          "gap": "16px"
        }}>
        <div style={{
          "display": "flex",
          "flexDirection": "column",
          "gap": "16px"
        }}>
          
          <KjunFormActions
            size={"lg"}
            variant={"primary"}
            cancelVariant={"ghost"}
            confirmText={"저장"}
            cancelText={"취소"}
            showCancel={true}
            showConfirm={true}
            cancelDisabled={false}
            loading={false}
            confirmDisabled={false}
            onConfirm={confirm}
            onCancel={cancel} />
        </div>
      </div>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `lg` — 확인·취소 버튼의 최소 높이입니다. sm=32px, md=40px, lg=48px이며 긴 라벨은 줄바꿈에 따라 높이가 늘어납니다. 지정하지 않으면 감싼 Popover(sm)·Alert의 버튼 크기를 따르고, 그 밖에서는 lg입니다.
- `cancelText` · `string | undefined` — 취소 버튼의 문구입니다. 좁은 폭에서도 취소 → 확인 순서와 8px 간격을 유지합니다.
- `confirmText` · `string | undefined` — 확인 버튼의 문구입니다. 긴 문구는 영역 안에서 줄바꿈하며 두 버튼이 한 줄에 들어가지 않으면 전체 너비로 세로 배치합니다.
- `showCancel` · `boolean | undefined` · 기본값 `true` — 취소 버튼을 표시합니다.
- `showConfirm` · `boolean | undefined` · 기본값 `true` — 확인 버튼을 표시합니다.
- `cancelDisabled` · `boolean | undefined` · 기본값 `false` — 취소 버튼의 실행을 막습니다.
- `form` · `string | undefined` — 페이지의 다른 곳에 있는 <form>의 id입니다. 확인 버튼이 그 폼을 제출하고, 입력칸에서 Enter를 눌러도 제출됩니다. 모달 본문의 폼에 숨은 제출 버튼을 둘 필요가 없습니다. 저장은 폼의 submit 이벤트에서 처리하세요.
- `confirmDisabled` · `boolean | undefined` · 기본값 `false` — 확인 버튼의 실행을 막습니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 확인 버튼의 라벨 공간과 너비·높이를 유지하고 중앙에 스피너를 표시합니다. 취소 비활성은 cancelDisabled로 별도 제어합니다.
- `variant` · `"primary" | "danger" | "success" | undefined` · 기본값 `"primary"` — 확인 버튼의 강조 스타일입니다.
- `cancelVariant` · `"secondary" | "ghost" | undefined` · 기본값 `"ghost"` — 취소 버튼의 강조 스타일입니다.
- `fill` · `boolean | "primary" | undefined` · 기본값 `false` — 버튼이 줄 폭을 나눠 채웁니다. true는 두 버튼을 같은 폭으로, "primary"는 확인 버튼을 취소 버튼의 두 배 폭으로 둡니다. 두 버튼이 한 줄에 들어가지 않아 세로로 쌓이면 어느 쪽이든 각 버튼이 줄 전체를 채웁니다.
- `onCancel` · `(() => void) | undefined` — 취소 행동이 실행되면 호출합니다.
- `onConfirm` · `(() => void) | undefined` — 확인 행동이 실행되면 호출합니다. 저장 처리는 소비자가 담당합니다.
