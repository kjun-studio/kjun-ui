# KjunZoneGauge

구간으로 나눈 고정된 축 위에서 현재 값의 위치를 보여줍니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/zone-gauge?platform=react
- 다른 이름: 구간 게이지, 게이지, 백분위, 밸류에이션 위치, Gauge
- 쓰임: 반응형 데이터 화면

## 동작과 책임

읽기 전용 표시입니다. 포커스를 받지 않고 값을 바꾸지 않습니다. 구간의 경계·이름·색은 앱이 zones로 넘기고, KJUN은 축의 높이, 구간 사이 간격, 표식의 모양과 위치를 정합니다. 값을 사용자가 고르게 하려면 Slider를 쓰세요.

## 상태·크기

값이 null이거나 숫자가 아니면 값 자리에 missingText(기본 —)를 보이고, 축과 구간 이름은 색과 표식 없이 남겨 높이를 지키며, 0은 실제 값이라 표식이 축의 시작에 그대로 보입니다. 축을 벗어난 값은 가까운 끝에 붙습니다. 경계에 놓인 값은 위쪽 구간에 속합니다. 구간이 축 끝까지 닿지 않으면 남은 구간을 이름 없는 중립 구간으로 그립니다. 색이 없는 구간은 중립 트랙색입니다. size md·sm은 트랙 10·8px이고 표식은 위아래로 6px 더 나옵니다. zoneLabels는 구간 이름을 축 아래에 그려 색만으로 구분하지 않게 합니다. 트랙은 표식 양옆 2px을 비워 두므로 선택된 행이나 채운 카드 위에서도 표식 둘레에 흰 테두리가 생기지 않습니다.

## 플랫폼 차이

웹과 Native 모두 하나의 이미지로 알리며 이름·값·값이 속한 구간을 한 문장으로 읽습니다(예: PER 백분위, 72, 고평가). Native의 구간 색은 ColorValue로 받습니다.

## 기본 사용법

```jsx
import { KjunZoneGauge } from "@kjun-ui/react";

const zones = [
  { to: 30, label: "저평가", color: "var(--kjun-info)" },
  { to: 70, label: "중립" },
  { to: 100, label: "고평가", color: "var(--kjun-warning)" },
];

export default function Example() {
  return (
    <KjunZoneGauge label={"PER 백분위"} value={72} zones={zones} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `number | null` · 필수 — 표식이 놓일 값입니다. null·undefined·숫자가 아닌 값은 데이터 없음입니다. 축과 구간 이름은 그대로 두고 구간 색과 표식만 뺍니다. 0은 실제 값입니다. 축을 벗어난 값은 가까운 끝에 붙습니다.
- `min` · `number | undefined` · 기본값 `0` — 축의 시작 값입니다.
- `max` · `number | undefined` · 기본값 `100` — 축의 끝 값입니다. min보다 커야 하며, 그렇지 않으면 축을 그리지 않습니다.
- `zones` · `{ to: number; label?: string; color?: string }[]` · 필수 — 축을 나누는 구간 목록입니다.
- `label` · `string | undefined` — 축 위에 보이는 이름입니다. 스크린리더가 가장 먼저 읽습니다.
- `ariaLabel` · `string | undefined` — 보이는 label이 없거나 더 자세한 이름이 필요할 때의 접근성 이름입니다. 있으면 label 대신 읽습니다.
- `size` · `"sm" | "md"` · 기본값 `"md"` — md는 10px, sm은 8px 트랙입니다. 표식은 트랙 위아래로 6px씩 더 나오고, 트랙은 표식 양옆 2px을 비워 어떤 배경 위에서도 표식이 구간 색과 떨어져 보입니다.
- `zoneLabels` · `boolean | undefined` · 기본값 `true` — 구간 이름을 축 아래에 그립니다. 이름이 있는 구간이 하나도 없으면 그리지 않습니다.
- `showValue` · `boolean | undefined` · 기본값 `true` — 이름 줄 끝에 값과 값이 속한 구간 이름을 보입니다(예: 72 · 고평가). false여도 스크린리더는 값을 읽고, 데이터가 없을 때의 missingText는 그대로 보입니다.
- `formatValue` · `(value: number) => string` — 값의 표시 문구를 만듭니다.
- `missingText` · `string | undefined` · 기본값 `"—"` — 데이터가 없을 때 값 자리에 보일 문구입니다. 주면 스크린리더도 이 문구를 읽고, 생략하면 ‘데이터가 없습니다’를 읽습니다.
- `className` · `string | undefined` — 루트에 더할 클래스입니다. 막대의 높이는 size로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백이나 폭 제한에 사용하세요. 막대는 부모 폭을 채웁니다.
- `id` · `string | undefined` — 루트의 ID입니다.

## 상태 소유

- 읽기 전용 표시입니다. 포커스를 받지 않고 값을 바꾸지 않습니다. 구간의 경계·이름·색은 앱이 zones로 넘기고, KJUN은 축의 높이, 구간 사이 간격, 표식의 모양과 위치를 정합니다. 값을 사용자가 고르게 하려면 Slider를 쓰세요.
- 웹과 Native 모두 하나의 이미지로 알리며 이름·값·값이 속한 구간을 한 문장으로 읽습니다(예: PER 백분위, 72, 고평가). Native의 구간 색은 ColorValue로 받습니다.
