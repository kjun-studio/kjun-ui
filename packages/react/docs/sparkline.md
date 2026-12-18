# KjunSparkline

작은 공간에 값의 추세를 표시합니다. 의미와 색상은 입력으로 연결합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/sparkline?platform=react
- 다른 이름: 스파크라인, 작은 차트
- 쓰임: 반응형 데이터 화면

## 동작과 책임

시간 순서로 정렬한 data를 전달합니다. null·숫자가 아닌 값은 빈 자리로 선을 끊습니다. variant="bar"는 값마다 막대를 기준값(또는 0)에서 그리고, baseline은 점선 기준선과 방향 색의 기준이 됩니다. 여러 행이 같은 눈금을 쓰려면 min·max를 함께 넘깁니다. 값 조회나 시계열 정렬은 하지 않습니다.

## 상태·크기

전달된 점들을 같은 영역에 정규화합니다. 데이터가 없으면 같은 크기의 흐린 점선을 그리고, ariaLabel이 있으면 이름 뒤에 ‘데이터가 없습니다’를 읽습니다. 값이 모두 같으면 가운데에 선을 그리고, 값 하나만 남은 구간은 점으로 그립니다. stretch는 부모 너비를 채우되 선 굵기·점·점선 간격은 화면 크기를 유지합니다. 값 조회·보간 데이터 생성은 프로젝트 책임입니다.

## 플랫폼 차이

세 플랫폼 모두 ariaLabel로 설명을 제공할 수 있습니다. Native는 SVG 기반으로 표시합니다.

## 기본 사용법

```jsx
import { KjunSparkline } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunSparkline
      data={[
        1,
        4,
        3,
        7,
        5,
        8
      ]}
      width={240}
      height={64}
      semantic={"price"}
      baseline={3}
      ariaLabel={"추세, 기준 3에서 8로 상승"} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `data` · `SparklineData | undefined` · 기본값 `[]` — 시간 순서대로 연결할 값 배열입니다. null·undefined·숫자가 아닌 값은 빈 자리로, 선을 그 자리에서 끊습니다. 데이터 정렬은 소비자가 합니다.
- `width` · `number | undefined` — 컨테이너 또는 표시 영역의 너비입니다.
- `height` · `number | undefined` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `color` · `string | undefined` — 표시 색상 또는 의미 색상 역할을 선택합니다. 허용 형식은 타입을 따릅니다.
- `semantic` · `"price" | "status" | undefined` · 기본값 `"price"` — 스파크라인에 의미 색상 규칙을 적용합니다.
- `variant` · `"line" | "bar" | undefined` · 기본값 `"line"` — 시각적 강조 방식을 선택합니다. 허용값은 타입을 따릅니다.
- `fill` · `boolean | undefined` · 기본값 `true` — 스파크라인 아래 영역을 채웁니다.
- `strokeWidth` · `number | undefined` — 스파크라인 선의 두께입니다.
- `stretch` · `boolean | undefined` · 기본값 `false` — 부모 너비를 채웁니다. 선 굵기·점·점선 간격은 화면 크기를 유지하고, 막대는 모서리를 둥글리지 않습니다.
- `baseline` · `number | undefined` — 기준값(예: 전일 종가)입니다. 점선으로 그리고 등락색과 채움의 기준이 됩니다.
- `min` · `number | undefined` — 값 범위의 최솟값입니다.
- `max` · `number | undefined` — 값 범위의 최댓값입니다.
- `endDot` · `boolean | undefined` · 기본값 `true` — 마지막 값에 점을 표시합니다.
- `ariaLabel` · `string | undefined` — 차트를 스크린리더에 알리는 이름입니다. 없으면 장식으로 숨깁니다. 데이터가 없으면 이름 뒤에 ‘데이터가 없습니다’를 붙여 읽습니다.
- `className` · `string | undefined` — svg 요소의 class입니다.
- `style` · `CSSProperties | undefined` — svg 요소의 style입니다.
- `id` · `string | undefined` — svg 요소의 id입니다.
