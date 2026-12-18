# KjunStack

요소를 세로로 쌓고 사이 간격을 토큰 단계로 정합니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/stack?platform=react
- 다른 이름: 세로 쌓기, 간격, VStack, Stack
- 쓰임: 화면 구획 간격, 폼 항목 간격

## 동작과 책임

gap으로 간격 단계(xs·sm·smMd·md·lg는 space.stack, sectionSm·sectionMd·sectionLg는 space.section)를, align으로 가로 정렬을, justify로 남는 높이의 분배를 고릅니다. 함께 읽히는 제목과 설명은 안쪽 Stack(xs·sm·smMd)으로 묶고, 행동 버튼은 바깥 Stack에서 한 단계 떨어뜨리세요. 카드 안 제목·본문·메타처럼 8은 빽빽하고 16은 흩어지는 거리에는 smMd(12)를 씁니다. gap·direction·padding에 { base: "sm", medium: "lg" }처럼 객체를 주면 화면 폭(compact 640·medium 768·wide 1024px 이상)에 따라 바뀝니다. direction={{ base: "column", medium: "row" }}이면 좁은 화면에서는 세로, 넓은 화면에서는 가로로 놓아 상품 카드나 설정 행을 컴포넌트 하나로 그립니다. 사이드바·Drawer처럼 화면보다 좁은 자리에서는 responsive="container"로 Stack 자기 폭을 기준으로 삼습니다. padding(paddingX·paddingY)은 space.inset 단계로 안쪽 여백을 주므로 카드마다 px를 직접 쓰지 않아도 글자 시작선이 맞습니다. divider는 자식 사이에 구분 요소를 넣습니다. 선(true·full·inset)은 gap 가운데에 그려 간격이 늘지 않고, inset은 dividerInset만큼 들여 시작하며, strong은 구획을 나누는 바탕색 띠입니다. 메뉴를 위에, 프로필을 아래에 두려면 사이에 KjunSpacer를 넣습니다. 기본 align=stretch에서 블록은 폭을 채우고 버튼·배지·칩처럼 내용 폭인 컨트롤은 제 폭을 유지하므로, 전체 폭 버튼은 block으로 지정하고 앱이 감싼 컨트롤에는 data-kjun-intrinsic을 줍니다. Stack 자체는 KJUN 마크업으로 취급하지 않으므로, 안에 넣은 앱 요소는 Stack이 없을 때와 같은 스타일을 받고 몇 겹 겹쳐도 같습니다. 바로 안의 FormGroup은 자체 아래 여백 대신 gap만 따릅니다. 앱 CSS로 margin을 더하지 말고 gap 단계를 바꿉니다.

## 상태·크기

padding을 주지 않으면 바깥 여백이 없고 자식 사이 간격만 갖습니다. 기본 gap은 md(16px)이고 가장 작은 xs는 4px입니다. 선은 divider 색 1px, strong 띠는 바탕색 8px(tokens.border.dividerStrongWidth)이며 첫 자식 앞과 마지막 자식 뒤, KjunSpacer 옆에는 없습니다. 가로로 놓이면 선도 세로로 섭니다.

## 플랫폼 차이

세 플랫폼 모두 gap·align·justify·divider·dividerInset·direction·padding·responsive를 사용합니다. as(div·section·ul·ol·nav·header·footer·main·article·aside·form·fieldset)는 웹 전용이며 ul·ol의 자식은 li로 줍니다. React는 as에 따라 태그의 속성(form의 onSubmit 등)과 ref 타입을 받고, Vue 3는 같은 속성을 그대로 넘깁니다. 화면 폭 기준은 웹이 미디어 쿼리로, Native가 창 폭으로 고르고, container 기준은 웹이 ResizeObserver로, Native가 onLayout으로 잽니다. 웹에서 내용 폭을 유지하는 컨트롤은 Button·Badge·Chip·CopyButton·ExternalLink·MenuButton·Spinner·FilterGroup과 숫자 표시 컴포넌트이고, Native는 Button·Badge·Chip이 align을 따릅니다. Native는 문자열 자식을 본문 글자로 감싸고, testID·accessibilityRole 같은 View 속성을 그대로 넘깁니다. 웹에서 문자열을 본문 서체로 쓰려면 KjunText로 감싸세요.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunText, KjunStack, KjunButton } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function save() {
    setState(state => ({ ...state, result: "저장했습니다" }));
  }
  return (
    <div>
      <KjunStack gap={"lg"}>
        <KjunStack gap={"smMd"}>
          <KjunText variant={"cardTitle"}>
            {"알림 설정"}
          </KjunText>
          <KjunText tone={"secondary"}>
            {"받을 알림을 고르세요."}
          </KjunText>
        </KjunStack>
        <KjunButton onClick={save}>
          {"저장"}
        </KjunButton>
      </KjunStack>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `gap` · `StackGapValue | undefined` · 기본값 `"md"` — 자식 사이 간격 단계입니다. xs·sm·smMd·md·lg는 space.stack(4·8·12·16·24px), sectionSm·sectionMd·sectionLg는 space.section(32·48·64px)이고 none은 0입니다. section-sm처럼 쓰던 이전 이름도 동작하며 개발 모드에서 한 번 알립니다. { base: "sm", medium: "lg" }처럼 객체를 주면 화면 폭에 따라 바뀝니다(compact 640·medium 768·wide 1024px 이상, 가장 넓은 단계가 이깁니다).
- `align` · `StackAlignValue | undefined` · 기본값 `"stretch"` — 자식의 가로 정렬입니다. stretch는 블록 자식이 폭을 채우고 버튼·배지·칩처럼 내용 폭인 컨트롤은 제 폭을 유지합니다(전체 폭 버튼은 block, 앱이 감싼 요소는 data-kjun-intrinsic). start·center·end는 모든 자식을 내용 폭으로 둡니다. { base: "stretch", medium: "center" }처럼 객체를 주면 화면 폭에 따라 바뀌어, direction과 함께 가로로 놓일 때의 정렬을 따로 정합니다.
- `direction` · `DirectionValue | undefined` · 기본값 `"column"` — 자식을 세로(column)로 쌓을지 가로(row)로 놓을지 정합니다. { base: "column", medium: "row" }처럼 객체를 주면 화면 폭에 따라 바뀌어, 좁으면 세로·넓으면 가로인 카드를 컴포넌트 하나로 그립니다. 방향이 바뀌면 구분선도 따라 눕습니다.
- `padding` · `PaddingValue | undefined` — 안쪽 여백 단계입니다. sm·md·lg는 space.inset(12·16·24px)이고 none은 0입니다. 네 방향에 같은 값을 주며 gap처럼 화면 폭별 객체를 받습니다. 배경과 모서리는 앱이 정합니다.
- `paddingX` · `PaddingValue | undefined` — 좌우 여백 단계입니다. padding의 좌우만 바꿉니다.
- `paddingY` · `PaddingValue | undefined` — 위아래 여백 단계입니다. padding의 위아래만 바꿉니다.
- `divider` · `StackDivider | undefined` · 기본값 `false` — 자식 사이에 구분 요소를 넣습니다. true와 full은 divider 색 1px 선, inset은 dividerInset만큼 들여 시작하는 선, strong은 구획을 나누는 8px 바탕색 띠입니다. 선은 gap 가운데에 그려 자식 사이 거리가 gap 그대로이고, 띠는 gap에 두께를 더합니다. KjunSpacer 옆에는 그리지 않으며, 선은 Stack의 요소라 앱 자식의 스타일은 바뀌지 않습니다.
- `dividerInset` · `InsetStep | undefined` · 기본값 `"md"` — divider="inset"인 선이 시작하는 거리입니다. space.inset(sm 12·md 16·lg 24px) 단계입니다.
- `responsive` · `ResponsiveBasis | undefined` · 기본값 `"viewport"` — 화면 폭별 객체가 무엇을 기준으로 바뀔지 정합니다. viewport는 화면(창) 폭이라 첫 화면부터 정확합니다. container는 Stack 자기 폭을 재서(웹 ResizeObserver, Native onLayout) 좁은 사이드바·Drawer 안에서도 맞는 단계를 고르며, 재기 전 첫 그림은 base입니다.
- `justify` · `JustifyValue | undefined` · 기본값 `"start"` — Stack이 자식보다 길 때 남는 길이의 분배(start·center·end·between)입니다. between은 첫 자식을 시작, 마지막 자식을 끝에 붙입니다. 묶음 사이를 벌리려면 KjunSpacer를 넣습니다. align처럼 화면 폭별 객체를 받습니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `as` · `T | undefined` · 기본값 `"div"` — 웹 태그(div·section·ul·ol·nav·header·footer·main·article·aside·form·fieldset)입니다. ul·ol은 목록 기호와 들여쓰기를, fieldset은 테두리를 지우며 자식은 li로 주세요. React에서는 태그의 속성(form의 onSubmit, fieldset의 disabled 등)과 ref 타입이 as를 따릅니다.
- `autoFocus` · `ComponentPropsWithRef<T>["autoFocus"] | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `id` · `ComponentPropsWithRef<T>["id"] | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `onChange` · `ComponentPropsWithRef<T>["onChange"] | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `ComponentPropsWithRef<T>["onKeyDown"] | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `ComponentPropsWithRef<T>["onClick"] | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
