# KjunChartSkeleton

차트 영역의 높이를 유지하며 조회 중인 상태를 표시합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/chart-skeleton?platform=react
- 다른 이름: 차트 로딩
- 쓰임: 로딩 표시

## 동작과 책임

데이터 모양은 그리지 않습니다. 선·막대·캔들 차트는 kind="frame"으로 격자선과 축 라벨 자리만, 원형 차트는 donut(글자 없는 고리), 히트맵은 matrix를 씁니다. 격자와 라벨 위치는 KJUN이 알 수 없으므로 앱 차트와 같은 gridLines·xTicks·axisWidth를 넘기면 로딩 전후 자리가 맞습니다(기본 5·6·40px). 표시 여부는 소비자가 요청 상태에 따라 정합니다.

## 상태·크기

문구는 화면에 그리지 않고 status 역할로만 알리므로, 그림이 height 전체를 써서 격자가 앱 차트와 같은 자리에 놓입니다. 라벨 막대·고리·칸만 skeleton에서 skeletonShine 색으로 깜빡이고 격자는 움직이지 않습니다. skeleton=false이면 스피너와 문구를, loadingDelay 동안은 높이만 유지한 빈 영역을 표시합니다.

## 플랫폼 차이

세 플랫폼 모두 kind·height·loadingText·skeleton·loadingDelay·rows·columns·gridLines·xTicks·axisWidth를 받습니다.

## 기본 사용법

```jsx
import { KjunChartSkeleton } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunChartSkeleton kind={"frame"} skeleton={true} loadingText={"차트를 불러오는 중"} height={180} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `kind` · `KjunChartSkeletonKind | undefined` · 기본값 `"frame"` — frame은 격자선과 축 라벨 자리, donut은 글자 없는 고리, matrix는 rows×columns 셀을 그립니다. 데이터 모양을 흉내 내는 시리즈는 그리지 않습니다.
- `height` · `Property.Height<string | number> | undefined` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `loadingText` · `string | undefined` · 기본값 `"차트를 불러오는 중"` — 화면에는 그리지 않고 status 역할로 알리는 로딩 문구입니다(skeleton=false이면 스피너 아래에 표시). 빈 문자열이면 알림을 생략하므로, DataState 안에 넣을 때는 빈 문자열로 중복 알림을 피합니다.
- `skeleton` · `boolean | undefined` · 기본값 `true` — false이면 자리 표시 대신 같은 높이 안에 스피너와 loadingText를 표시합니다.
- `loadingDelay` · `number | undefined` · 기본값 `0` — 최초 로딩이 이 시간(ms)보다 길어질 때만 로딩 표시를 보여 줍니다. 그전에는 같은 공간을 비워 두어 빠른 응답에서 깜빡임과 레이아웃 이동이 없습니다. 기본값 0은 바로 표시합니다.
- `rows` · `number | undefined` · 기본값 `8` — matrix의 행 수입니다. 1–100 사이 정수로 내림합니다.
- `columns` · `number | undefined` · 기본값 `14` — matrix의 열 수입니다. 1–100 사이 정수로 내림합니다.
- `gridLines` · `number | undefined` — 프레임 스켈레톤의 가로 격자선 수(위에서 기준선까지)입니다. 앱 차트와 같은 값을 넘기면 로딩 전후 위치가 맞습니다.
- `xTicks` · `number | undefined` — 프레임 스켈레톤의 가로축 눈금 라벨 수입니다.
- `axisWidth` · `number | undefined` — 프레임 스켈레톤의 세로축 라벨 폭(px)입니다. 라벨 막대는 이 폭에서 라벨 간격을 뺀 길이입니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다. 컴포넌트가 정하는 크기(width·height) 위에 합칩니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다.
