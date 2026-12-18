# KjunPagination

현재 페이지, 이동 가능한 페이지와 페이지 크기를 표시합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/pagination?platform=native
- 다른 이름: 페이지 이동, 페이지네이션
- 쓰임: 검색 필터, 화면 이동

## 동작과 책임

현재 페이지·전체 범위·페이지 크기를 외부에서 제공합니다. 이동 통지를 받은 소비자가 실제 데이터와 페이지 값을 함께 갱신합니다.

## 상태·크기

페이지 크기는 채움 없는 글자 버튼이 여는 단일 선택 메뉴로 고릅니다. 좁은 화면에서는 현재 페이지를 굵게 표시하고 이전·다음 이동을 한 그룹으로 유지하며, layout으로 화면 폭과 관계없이 짧은 형태(compact)나 번호 목록(full)을 고릅니다. 번호 목록은 어느 페이지에서나 칸 수가 같아 화살표가 움직이지 않습니다. 처음·끝 페이지에서 불가능한 이동과 disabled 중의 이동은 비활성으로 표시하고, 현재 페이지는 채움을 유지합니다.

## 플랫폼 차이

Vue v-model:page·v-model:pageSize·change에 대응해 React·Native는 onPageChange·onChange·onPageSizeChange를 제공합니다. 세 플랫폼 모두 formatter로 표시 범위의 시작·끝 행과 전체 개수 표시를 바꿉니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunPagination } from "@kjun-ui/native";

export default function Example() {
  const [state, setState] = useState({
    "page": 1,
    "pageSize": 20
  });
  return (
    <KjunPagination
      currentPage={state.page}
      onPageChange={value => setState(state => ({ ...state, page: value }))}
      pageSize={state.pageSize}
      onPageSizeChange={value => setState(state => ({ ...state, pageSize: value }))}
      totalPages={10}
      totalRows={195}
      showInfo={true}
      showSizeSelector={true} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `currentPage` · `number | undefined` — 현재 페이지 번호입니다. 페이지 이동 결과를 이 값에 반영합니다.
- `page` · `number | undefined` — 현재 페이지 번호입니다.
- `totalPages` · `number` · 필수 — 전체 페이지 수입니다.
- `totalRows` · `number | undefined` · 기본값 `0` — 전체 행 수입니다.
- `pageSize` · `number | undefined` · 기본값 `20` — 페이지당 표시할 행 수입니다.
- `pageSizeOptions` · `number[] | undefined` · 기본값 `[10, 20, 50, 100]` — 페이지당 행 수 선택기에 제공할 값 목록입니다.
- `siblingCount` · `number | undefined` · 기본값 `1` — 현재 페이지 양옆에 둘 페이지 수입니다. 첫·마지막 페이지와 말줄임을 더해 목록 칸 수가 어느 페이지에서나 같아서 화살표 위치가 바뀌지 않습니다. 한 페이지만 빠지는 자리는 말줄임 대신 그 번호를 보여 줍니다.
- `showInfo` · `boolean | undefined` · 기본값 `false` — 전체 행이 있으면 현재 표시 범위와 전체 행 수를 한 줄로 표시합니다. 한 페이지일 때도 유지하고, 좁아지면 줄을 나누지 않고 컨트롤을 다음 줄로 보냅니다.
- `showSizeSelector` · `boolean | undefined` · 기본값 `false` — 페이지당 항목 수 버튼을 표시합니다. 채움 없는 글자 버튼("20개씩 ▾")이 pageSizeOptions를 단일 선택 메뉴로 엽니다. 전체 페이지가 0개나 1개여도 유지합니다.
- `showFirstLast` · `boolean | undefined` · 기본값 `true` — 처음·마지막 페이지 이동 버튼을 표시합니다.
- `layout` · `"auto" | "full" | "compact"` · 기본값 `"auto"` — auto는 화면 폭이 pagination 기준보다 좁으면 이전·현재/전체·다음의 짧은 형태로 바뀝니다. 넓은 화면의 좁은 카드·Drawer·SplitPane 안처럼 놓을 자리를 알면 compact, 항상 번호 목록이 필요하면 full을 씁니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 모든 이동 버튼과 페이지당 항목 수 버튼을 비활성화합니다. 다음 페이지를 불러오는 동안 요청이 겹치지 않게 할 때 씁니다. 현재 페이지 채움은 유지합니다.
- `formatter` · `((value: number) => string) | undefined` — 표시 범위의 시작·끝 행과 전체 행 수에 함께 적용합니다. 예: 1,001 - 1,020 / 12,345개.
- `onPageChange` · `((page: number) => void) | undefined` — 이동할 페이지 번호를 전달합니다.
- `onChange` · `((page: number) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onPageSizeChange` · `((size: number) => void) | undefined` — 변경된 페이지당 행 수를 전달합니다.
