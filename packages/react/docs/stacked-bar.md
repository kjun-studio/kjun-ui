# KjunStackedBar

전체를 이루는 항목들의 구성 비율을 한 줄의 막대로 보여줍니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/stacked-bar?platform=react
- 다른 이름: 누적 막대, 분포 막대, 구성 비율, 컨센서스, Stacked bar
- 쓰임: 반응형 데이터 화면

## 동작과 책임

읽기 전용 표시입니다. 포커스를 받지 않습니다. 앱은 항목별 수치와 색만 넘기고 비율은 KJUN이 계산합니다. 비율은 정수 퍼센트로 반올림하되 합이 항상 100이 되게 맞춥니다. 한 값이 얼마나 찼는지는 Progress, 축 위의 위치는 ZoneGauge를 쓰세요. valueText를 주면 이름 줄 끝에 앱의 요약(예: 20명 · 강세 우위)을 보이고 이름 다음에 읽습니다.

## 상태·크기

항목이 없거나 값이 모두 없으면 missingText(기본 —)와 빈 트랙만 보이고 범례는 그리지 않습니다. 값의 합이 0이면 빈 트랙과 범례를 그립니다(0이라는 실제 값). 0보다 큰 항목은 아무리 작아도 최소 8px로 그리고, 0인 항목은 막대에는 없지만 범례에는 남습니다. 값이 없는 항목은 범례에 missingText로 표시하고 비율 계산에서 뺍니다. 음수는 0으로 셉니다. 색이 없는 항목은 중립 트랙색입니다. size md·sm은 트랙 10·8px입니다.

## 플랫폼 차이

웹과 Native 모두 하나의 이미지로 알리며 이름과 항목별 수치·비율을 한 문장으로 읽습니다. Native의 항목 색은 ColorValue로 받습니다.

## 기본 사용법

```jsx
import { KjunStackedBar } from "@kjun-ui/react";

const opinions = [
  { key: "bull", label: "강세", value: 12, color: "var(--kjun-danger)" },
  { key: "flat", label: "중립", value: 6 },
  { key: "bear", label: "약세", value: 2, color: "var(--kjun-info)" },
];

export default function Example() {
  return (
    <KjunStackedBar label={"애널리스트 의견"} items={opinions} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `{ key?: string; label: string; value: number | null; color?: string }[] | null` · 필수 — 전체를 이루는 항목 목록입니다.
- `label` · `string | undefined` — 막대 위에 보이는 이름입니다. 스크린리더가 가장 먼저 읽습니다.
- `ariaLabel` · `string | undefined` — 보이는 label이 없거나 더 자세한 이름이 필요할 때의 접근성 이름입니다. 있으면 label 대신 읽습니다.
- `valueText` · `string | undefined` — 이름 줄 끝에 보일 앱의 요약 문구입니다(예: 20명 · 강세 우위). 스크린리더는 이름 다음에 읽습니다. 데이터가 없으면 이 자리에 missingText를 보입니다. 길면 말줄임합니다.
- `size` · `"sm" | "md"` · 기본값 `"md"` — md는 10px, sm은 8px 트랙입니다.
- `legend` · `boolean | undefined` · 기본값 `true` — 막대 아래에 항목별 색 칸·이름·수치·비율을 그립니다. 색만으로 구분하지 않게 하므로 끄면 앱이 같은 정보를 따로 보여 주세요. 꺼도 스크린리더는 항목을 모두 읽습니다.
- `formatValue` · `(value: number) => string` — 항목 수치의 표시 문구를 만듭니다(예: 12명).
- `missingText` · `string | undefined` · 기본값 `"—"` — 데이터가 없을 때와 값이 없는 항목에 보일 문구입니다. 주면 스크린리더도 이 문구를 읽고, 생략하면 데이터가 없을 때 ‘데이터가 없습니다’를 읽습니다.
- `className` · `string | undefined` — 루트에 더할 클래스입니다. 막대의 높이는 size로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백이나 폭 제한에 사용하세요. 막대는 부모 폭을 채웁니다.
- `id` · `string | undefined` — 루트의 ID입니다.

## 상태 소유

- 읽기 전용 표시입니다. 포커스를 받지 않습니다. 앱은 항목별 수치와 색만 넘기고 비율은 KJUN이 계산합니다. 비율은 정수 퍼센트로 반올림하되 합이 항상 100이 되게 맞춥니다. 한 값이 얼마나 찼는지는 Progress, 축 위의 위치는 ZoneGauge를 쓰세요. valueText를 주면 이름 줄 끝에 앱의 요약(예: 20명 · 강세 우위)을 보이고 이름 다음에 읽습니다.
- 웹과 Native 모두 하나의 이미지로 알리며 이름과 항목별 수치·비율을 한 문장으로 읽습니다. Native의 항목 색은 ColorValue로 받습니다.
