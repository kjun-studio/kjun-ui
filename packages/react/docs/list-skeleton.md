# KjunListSkeleton

목록의 자산 식별 영역과 숫자 영역, 또는 KjunListRow 행의 자리를 유지합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/list-skeleton?platform=react
- 다른 이름: 목록 로딩
- 쓰임: 로딩 표시

## 동작과 책임

rows·variant·avatar·quote로 목록의 자리를 구성합니다. market·compact·notification은 시세 목록 행, row는 KjunListRow 행(제목·설명 줄, 글자 시작선부터 긋는 구분선, 아바타는 avatar로 켤 때만)을 따르며, description으로 설명 줄을, trailing으로 행 끝 자리(value·switch·chevron)를 고릅니다. 단독으로 쓸 때는 loadingText로 화면 낭독기에 로딩을 알립니다. 조회 완료 후 실제 목록으로 교체하는 책임은 소비자에게 있습니다.

## 상태·크기

rows·variant·avatar·quote로 반복 항목 모양을 설정합니다. 입력·선택 상태는 없습니다.

## 플랫폼 차이

세 플랫폼에서 목록 구성은 같은 prop을 사용합니다. 별도 animated prop은 없으므로 이를 로딩 on/off 조절기로 사용하지 마세요.

## 기본 사용법

```jsx
import { KjunListSkeleton } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunListSkeleton rows={3} variant={"row"} avatar={true} trailing={"value"} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `rows` · `number | undefined` · 기본값 `8` — 자리 표시자로 출력할 행 수입니다. 0–100 정수로 내림합니다.
- `variant` · `"compact" | "row" | "market" | "notification" | undefined` · 기본값 `"market"` — market·compact·notification은 시세 목록 행, row는 KjunListRow 행(제목·설명 줄, 글자 시작선부터 긋는 구분선)입니다.
- `avatar` · `boolean | undefined` — 목록 스켈레톤에 아바타 자리 표시자를 추가합니다. 기본값은 true이고 row 변형만 false입니다.
- `avatarSize` · `Property.Width<string | number> | undefined` — 아바타 자리 표시자의 크기입니다.
- `quote` · `boolean | undefined` · 기본값 `true` — 목록 스켈레톤에 시세 영역(row 변형은 행 끝 값 자리)을 표시합니다.
- `description` · `boolean | undefined` · 기본값 `true` — row 변형에서 설명 줄을 그립니다.
- `trailing` · `"value" | "switch" | "chevron" | undefined` · 기본값 `"value"` — row 변형의 행 끝 자리입니다. value는 값, switch는 스위치, chevron은 화살표 자리이며 quote=false면 비웁니다.
- `loadingText` · `string | undefined` — 화면 낭독기에 알릴 로딩 문구입니다. 주면 status 역할로 한 번 알리고 화면에는 보이지 않습니다. DataState 안에서는 중복 알림을 피하도록 생략합니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다. 컴포넌트가 정하는 크기(width·height) 위에 합칩니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다.
