# KjunInline

요소를 가로로 배치하고 사이 간격을 토큰 단계로 정합니다. 좁은 화면에서는 줄바꿈합니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/inline?platform=react
- 다른 이름: 가로 배치, HStack, Group, Row
- 쓰임: 버튼 묶음, 라벨과 값 한 줄 배치

## 동작과 책임

gap으로 간격 단계(xs·sm·md·lg는 space.inline)를, align으로 세로 정렬, justify로 가로 분배(between은 양 끝 정렬)를 고릅니다. wrap 기본값은 true라 좁은 화면에서 가로로 넘치지 않습니다. Stack과 같은 direction·padding·divider·responsive를 받아, 좁은 화면에서 세로로 바꾸거나 툴바 버튼 묶음 사이에 세로 구분선을 넣을 수 있습니다. 묶음을 양 끝으로 나누려면 KjunSpacer를 넣습니다. Inline 자체는 KJUN 마크업으로 취급하지 않으므로, 안에 넣은 앱 요소는 Inline이 없을 때와 같은 스타일을 받습니다.

## 상태·크기

padding을 주지 않으면 바깥 여백이 없고 자식 사이 간격만 갖습니다. 기본 gap은 sm(8px), 기본 정렬은 세로 가운데입니다. 구분선은 세로 1px입니다.

## 플랫폼 차이

세 플랫폼 모두 gap·align·justify·wrap·divider·direction·padding·responsive를 사용합니다. as는 웹 전용입니다. Native는 문자열 자식을 본문 글자로 감쌉니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunInline } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function save() {
    setState(state => ({ ...state, result: "저장했습니다" }));
  }
  return (
    <div>
      <KjunInline gap={"sm"} justify={"end"}>
        <KjunButton variant={"secondary"}>
          {"취소"}
        </KjunButton>
        <KjunButton onClick={save}>
          {"저장"}
        </KjunButton>
      </KjunInline>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `gap` · `InlineGapValue | undefined` · 기본값 `"sm"` — 자식 사이 가로·줄 간격 단계입니다. xs·sm·md·lg는 space.inline(4·8·12·16px)이고 none은 0입니다. Stack처럼 화면 폭별 객체를 받습니다.
- `rowGap` · `InlineRowGapValue | undefined` — 여러 줄로 넘어갔을 때 줄 사이 간격입니다. xs·sm·smMd·md·lg는 space.stack(4·8·12·16·24px), none은 0이고, 생략하면 gap과 같습니다. 가로(row)로 놓일 때만 쓰며, 화면 폭별 객체를 받습니다.
- `align` · `InlineAlignValue | undefined` · 기본값 `"center"` — 자식의 세로 정렬(start·center·end·baseline·stretch)입니다. 화면 폭별 객체를 받습니다.
- `wrap` · `boolean | undefined` · 기본값 `true` — 줄 폭이 모자라면 다음 줄로 넘깁니다. false이면 한 줄을 유지합니다.
- `direction` · `DirectionValue | undefined` · 기본값 `"row"` — 자식을 가로(row)로 놓을지 세로(column)로 쌓을지 정합니다. { base: "column", medium: "row" }처럼 객체를 주면 화면 폭에 따라 바뀌어, 좁으면 세로·넓으면 가로인 카드를 컴포넌트 하나로 그립니다. 방향이 바뀌면 구분선도 따라 눕습니다.
- `padding` · `PaddingValue | undefined` — 안쪽 여백 단계입니다. sm·md·lg는 space.inset(12·16·24px)이고 none은 0입니다. 네 방향에 같은 값을 주며 gap처럼 화면 폭별 객체를 받습니다. 배경과 모서리는 앱이 정합니다.
- `paddingX` · `PaddingValue | undefined` — 좌우 여백 단계입니다. padding의 좌우만 바꿉니다.
- `paddingY` · `PaddingValue | undefined` — 위아래 여백 단계입니다. padding의 위아래만 바꿉니다.
- `divider` · `StackDivider | undefined` · 기본값 `false` — 자식 사이에 세로 구분선을 넣습니다. 종류와 간격 규칙은 Stack과 같습니다.
- `dividerInset` · `InsetStep | undefined` · 기본값 `"md"` — divider="inset"인 선이 시작하는 거리입니다. space.inset(sm 12·md 16·lg 24px) 단계입니다.
- `responsive` · `ResponsiveBasis | undefined` · 기본값 `"viewport"` — 화면 폭별 객체가 무엇을 기준으로 바뀔지 정합니다. viewport는 화면(창) 폭이라 첫 화면부터 정확합니다. container는 Stack 자기 폭을 재서(웹 ResizeObserver, Native onLayout) 좁은 사이드바·Drawer 안에서도 맞는 단계를 고르며, 재기 전 첫 그림은 base입니다.
- `justify` · `JustifyValue | undefined` · 기본값 `"start"` — 가로 분배(start·center·end·between)입니다. between은 양 끝에 붙입니다. 화면 폭별 객체를 받습니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `as` · `T | undefined` · 기본값 `"div"` — 웹 태그입니다. Stack과 같은 태그를 받으며, ul·ol은 목록 기호와 들여쓰기를 지웁니다.
- `autoFocus` · `ComponentPropsWithRef<T>["autoFocus"] | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `id` · `ComponentPropsWithRef<T>["id"] | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `onChange` · `ComponentPropsWithRef<T>["onChange"] | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `ComponentPropsWithRef<T>["onKeyDown"] | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `ComponentPropsWithRef<T>["onClick"] | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
