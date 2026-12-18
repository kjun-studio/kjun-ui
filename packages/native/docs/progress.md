# KjunProgress

범위를 벗어난 값을 제한하여 완료 비율을 표시합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/progress?platform=native
- 다른 이름: 진행률, 프로그레스
- 쓰임: 데이터 갱신, 로딩 표시

## 동작과 책임

진행률을 알면 value와 양수 max를 전달합니다. 작업 중이지만 진행률을 모르면 indeterminate를 켜세요. 데이터가 없을 때는 value에 null을 전달합니다. value를 생략하면 0으로 표시합니다.

## 상태·크기

0~100%로 제한한 진행 비율을 표시합니다. max는 양수로 제공하고 showLabel로 백분율 문구를 표시합니다.

## 플랫폼 차이

Vue는 label·subLabel 슬롯으로도 제목을 바꿀 수 있고 React·Native는 label·subLabel prop을 사용합니다. 세 플랫폼 모두 label만으로 제목을 표시하고 showLabel은 백분율 표시를 더합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunProgress, KjunButton } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "progress": 42
  });
  function advance() {
    setState(state => ({ ...state, progress: (state.progress + 10) % 101 }));
  }
  return (
    <View>
      <KjunProgress value={state.progress} showLabel={true} label={"완료율"} />
      <KjunButton onPress={advance}>
        <Text>{"진행"}</Text>
      </KjunButton>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `number | null` · 기본값 `0` — 진행 값입니다. null·유한하지 않은 값·유효하지 않은 max는 데이터 없음이며 0%로 바꾸지 않습니다. 생략 또는 undefined는 기존 기본값 0을 유지합니다.
- `indeterminate` · `boolean | undefined` · 기본값 `false` — 실행 중이지만 진행률을 모를 때 사용합니다. 수치와 aria-valuenow를 생략하고 진행 중 상태를 표시합니다. 데이터 없음(null)과 구분합니다.
- `max` · `number | undefined` · 기본값 `100` — 값 범위의 최댓값입니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `variant` · `KjunProgressVariant | undefined` · 기본값 `"primary"` — 채움 색입니다. primary는 브랜드 색, success·warning·danger·info는 각 상태 색, neutral은 3차 글자색입니다. neutral은 이전 측정값이나 참고용 값처럼 주의를 끌지 않아야 하는 막대에 씁니다.
- `showLabel` · `boolean | undefined` · 기본값 `false` — 진행 값의 텍스트 라벨을 표시합니다.
- `valueText` · `string | undefined` — 값을 알 때 반올림한 백분율 대신 보여 주고 읽어 줄 문구입니다(예: "37.4%", "3.2 / 8 GB"). 막대 길이는 value와 max로 정합니다.
- `marker` · `number | undefined` — 막대를 가로지르는 기준 눈금의 위치입니다. value와 같은 척도(0–max)로 줍니다(예: 예산 막대에서 오늘까지의 기준 비율). 눈금은 글자색 세로선이며 variant와 관계없이 색이 같습니다. Progress의 원형과 indeterminate·값 없음 상태에서는 그리지 않습니다.
- `markerLabel` · `string | undefined` — 눈금의 뜻을 화면 낭독기에 알리는 문구입니다(예: "오늘 기준 53%"). 화면에는 보이지 않으므로, 보이는 설명은 subLabel이나 주변 글에 씁니다.
- `label` · `ReactNode` — 진행률의 제목입니다. showLabel과 관계없이 표시하며 showLabel은 백분율을 더합니다.
- `ariaLabel` · `string | undefined` — 화면에 보이지 않는 진행률 이름입니다(예: "업로드 진행률"). 화면 낭독기가 label 대신 이 값을 이름으로 읽습니다. 보이는 제목이 필요하면 label을 씁니다.
- `subLabel` · `ReactNode` — 진행 표시의 보조 라벨입니다.
- `shape` · `"circle" | "bar" | undefined` · 기본값 `bar` — bar는 막대, circle은 원형입니다. 원형 지름·선 굵기는 progress.circle 토큰(sm 24·md 48·lg 64)이고, label·subLabel은 원 아래 가운데에 둡니다. showLabel 퍼센트는 md 이상에서 원 가운데에만 표시합니다.
