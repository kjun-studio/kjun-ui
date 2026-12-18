# KjunExternalLink

외부 문서나 서비스를 여는 링크를 표시합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/external-link?platform=react
- 다른 이름: 외부 링크, 새 창
- 쓰임: 화면 이동

## 동작과 책임

href로 외부 주소를 제공하고 mode로 아이콘·텍스트 표현을 선택합니다. 텍스트 링크는 보이는 글자에 새 창 안내를 더해 이름을 만들고, 아이콘 링크는 label(기본 "외부 링크")을 이름으로 씁니다. 열 때 onClick(Vue click, Native onPress)을 호출합니다.

## 상태·크기

외부 주소와 레이블을 표시합니다. 텍스트 모드는 레이블 뒤에 새 창 아이콘을 붙이고, 웹에서 포인터를 올리면 밑줄을 표시합니다. 웹은 링크를, Native는 프로젝트의 openUrl 콜백을 사용합니다.

## 플랫폼 차이

웹은 안전한 HTTP(S) 링크를 열고 Native는 주입한 openUrl을 사용합니다. Native 연동 없이 실제 기기 URL 열림을 보장하지 않습니다. 주소가 안전하지 않으면 링크 대신 일반 글자로 표시하고, 아이콘은 이름을 읽을 수 있는 글자로 남깁니다.

## 기본 사용법

```jsx
import { KjunExternalLink } from "@kjun-ui/react";

function openUrl(url) {
  // 프로젝트의 브라우저 또는 Linking 연결 지점입니다.
  console.log("링크 열기:", url);
}

export default function Example() {
  return (
    <KjunExternalLink href={"https://example.com"} openUrl={openUrl}>
      {"외부 페이지"}
    </KjunExternalLink>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `href` · `string | undefined` · 기본값 `""` — 이동할 외부 HTTP(S) 주소입니다. 유효하지 않은 주소는 이동하지 않습니다.
- `mode` · `"text" | "icon" | undefined` · 기본값 `"text"` — 표시 또는 동작 모드를 선택합니다. 허용값은 타입을 따릅니다.
- `label` · `string | undefined` — 아이콘 링크(mode="icon")의 이름이며 기본값은 "외부 링크"입니다. 텍스트 링크는 보이는 글자가 이름이므로 label은 children이 없을 때 보이는 글자로만 씁니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onClick` · `((event: MouseEvent<HTMLAnchorElement>) => void) | undefined` — 링크를 열 때 호출합니다(분석 기록 등). 클릭은 부모로 전달되지 않습니다. 다른 a 속성(id·className·data-*)은 링크에 전달하며 href·target·rel은 KJUN이 정합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onKeyDown` · `KeyboardEventHandler<HTMLAnchorElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
