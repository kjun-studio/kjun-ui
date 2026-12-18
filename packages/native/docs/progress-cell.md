# KjunProgressCell

표 안에서 수치와 진행 비율을 함께 보여줍니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/progress-cell?platform=native
- 다른 이름: 진행률 셀

## 동작과 책임

value/max의 백분율을 표시하고 범위를 벗어난 막대 폭은 제한합니다. valueText로 백분율 대신 "12/20건" 같은 문구를 보이고 읽히게 하며, ariaLabel로 막대 이름을 줍니다.

## 상태·크기

max 대비 value를 0~100% 폭으로 제한합니다. showLabel은 백분율 문구, color=auto는 비율 구간의 색상을 선택합니다.

## 플랫폼 차이

세 플랫폼에서 color·customColor로 막대 색상을 선택합니다. Native의 customColor는 Native 색상 타입을 따릅니다.

## 기본 사용법

```jsx
import { KjunProgressCell } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunProgressCell value={42} max={100} showLabel={true} ariaLabel={"A팀 진척"} />
      <KjunProgressCell value={12} max={20} valueText={"12/20건"} ariaLabel={"B팀 진척"} />
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `number | undefined` · 기본값 `0` — 표시·계산에 사용할 숫자 값입니다. 입력 편집이나 변경 통지는 제공하지 않습니다.
- `max` · `number | undefined` · 기본값 `100` — 값 범위의 최댓값입니다.
- `showLabel` · `boolean | undefined` · 기본값 `true` — 진행 값의 텍스트 라벨을 표시합니다.
- `color` · `ProgressCellColor | undefined` · 기본값 `"auto"` — 막대 색입니다. auto는 30% 미만 danger, 70% 미만 warning, 그 이상 success입니다. custom은 customColor를 쓰고, customColor만 주어도(color가 auto일 때) custom으로 봅니다. custom인데 customColor가 없으면 auto 색을 씁니다.
- `customColor` · `ColorValue | undefined` — color가 custom일 때 사용하는 직접 지정 색상입니다.
- `height` · `number | undefined` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `valueText` · `string | undefined` — 반올림한 백분율 대신 보여 주고 읽어 줄 문구입니다(예: "12/20건"). 막대 길이는 value와 max로 정합니다. 라벨 칸은 최소 32px이고 문구가 길면 넓어지므로, 한 열에서 막대 길이를 맞추려면 문구 길이를 맞춥니다.
- `ariaLabel` · `string | undefined` — 막대의 접근성 이름입니다(예: "A팀 진척"). 표 행마다 무엇의 진행률인지 화면 낭독기가 읽도록 줍니다.
- `marker` · `number | undefined` — 막대를 가로지르는 기준 눈금의 위치입니다. value와 같은 척도(0–max)로 줍니다(예: 예산 막대에서 오늘까지의 기준 비율). 눈금은 글자색 세로선이며 variant와 관계없이 색이 같습니다. Progress의 원형과 indeterminate·값 없음 상태에서는 그리지 않습니다.
- `markerLabel` · `string | undefined` — 눈금의 뜻을 화면 낭독기에 알리는 문구입니다(예: "오늘 기준 53%"). 화면에는 보이지 않으므로, 보이는 설명은 subLabel이나 주변 글에 씁니다.
