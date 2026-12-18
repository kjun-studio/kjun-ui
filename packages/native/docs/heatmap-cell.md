# KjunHeatmapCell

프로젝트 색상을 배경층에 연결하고 값의 농도만 투명도로 조절합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/heatmap-cell?platform=native
- 다른 이름: 히트맵, 열지도
- 쓰임: 자산 목록

## 동작과 책임

소비자가 제공한 value와 범위로 색 강도를 계산합니다. 배경 강도와 콘텐츠 의미가 일치하도록 라벨도 함께 제공합니다.

## 상태·크기

값을 min/max 범위로 정규화하고 배경층의 투명도로 강도를 표현합니다. diverging·price는 center(기본 min과 max의 가운데)를 기준으로 색이 갈리고, 양쪽이 같은 눈금을 씁니다. sequential은 min에서 max로 진해집니다. 값이 없거나 유한하지 않으면 채움 없이 — 를 표시합니다. price 모드에만 금융 색상을 연결합니다.

## 플랫폼 차이

Vue default 슬롯과 React·Native children으로 셀 내용을 바꿉니다. Native color는 Native 색상 값 형식을 따릅니다.

## 기본 사용법

```jsx
import { KjunHeatmapCell } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunHeatmapCell value={-4} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"-4%"}</Text>
      </KjunHeatmapCell>
      <KjunHeatmapCell value={-1} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"-1%"}</Text>
      </KjunHeatmapCell>
      <KjunHeatmapCell value={0} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"0%"}</Text>
      </KjunHeatmapCell>
      <KjunHeatmapCell value={2} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"+2%"}</Text>
      </KjunHeatmapCell>
      <KjunHeatmapCell value={6} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"+6%"}</Text>
      </KjunHeatmapCell>
      <KjunHeatmapCell value={10} min={-5} max={10} center={0} mode={"price"}>
        <Text>{"+10%"}</Text>
      </KjunHeatmapCell>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `value` · `number | null | undefined` · 기본값 `0` — 칸의 값입니다. null이거나 유한하지 않은 숫자면 채움 없이 — 를 표시합니다.
- `min` · `number | undefined` · 기본값 `0` — 값 범위의 최솟값입니다.
- `max` · `number | undefined` · 기본값 `1` — 값 범위의 최댓값입니다.
- `center` · `number | undefined` · 기본값 `(min + max) / 2` — diverging·price에서 색이 갈리는 기준점입니다. 기준보다 크면 success·상승색, 작으면 danger·하락색입니다. 양쪽은 같은 눈금(기준에서 min·max 가운데 먼 쪽까지의 거리)을 쓰므로 같은 진하기가 같은 크기를 뜻합니다. sequential에서는 쓰지 않습니다.
- `mode` · `HeatCellMode | undefined` · 기본값 `"diverging"` — 표시 또는 동작 모드를 선택합니다. 허용값은 타입을 따릅니다.
- `color` · `HeatCellColor | undefined` · 기본값 `"brand"` — 표시 색상 또는 의미 색상 역할을 선택합니다. 허용 형식은 타입을 따릅니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
