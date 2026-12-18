# KjunKpiHero

대표 수치와 증감, 보조 지표를 한 영역에서 표시합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/kpi-hero?platform=native
- 다른 이름: 대표 지표, 핵심 수치
- 쓰임: 반응형 데이터 화면

## 동작과 책임

주요 값·증감·보조 지표를 외부에서 계산해 전달합니다. loading은 숫자 공간을 대체하는 표시이며 데이터 요청을 시작하지 않습니다.

## 상태·크기

loading에서 값과 보조 지표의 공간을 Skeleton으로 유지합니다. 숫자 서체·포맷터와 delta의 양수·음수 역할을 독립적으로 연결합니다.

## 플랫폼 차이

Vue의 aside·secondary 슬롯은 React·Native의 aside·renderSecondary에 대응합니다. 숫자와 증감 포맷터는 별도로 연결합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunIconToggle, KjunKpiHero } from "@kjun-ui/native";

const formatNumber = value => new Intl.NumberFormat("ko-KR").format(value);

export default function Example() {
  const [state, setState] = useState({
    "hidden": false
  });
  function toggleHidden() {
    setState(state => ({ ...state, hidden: !state.hidden }));
  }
  return (
    <KjunKpiHero
      label={"총 평가 금액"}
      value={123456789}
      suffix={"원"}
      deltaAbsolute={2345678}
      deltaPercent={1.9}
      deltaDescription={"전일 대비"}
      loading={false}
      animated={false}
      formatter={formatNumber}
      secondary={[
        {
          "label": "수익률",
          "value": 12.3,
          "suffix": "%",
          "decimals": 1,
          "semantic": "price"
        }
      ]}
      masked={state.hidden}
      labelAside={<>
        <KjunIconToggle
          active={state.hidden}
          activeIcon={"eye-off"}
          inactiveIcon={"eye"}
          size={"xs"}
          ariaLabel={"금액 가리기"}
          onToggle={toggleHidden} />
      </>} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `label` · `string` · 필수 — 사용자에게 표시할 주된 라벨입니다.
- `value` · `string | number | null` · 필수 — 핵심 값입니다. null·undefined 또는 유한하지 않은 숫자면 missingText(기본 —)를 표시합니다. 숫자는 KjunProvider locale의 자릿수 형식을 따릅니다.
- `missingText` · `string | undefined` · 기본값 `"—"` — value가 없을 때 대신 표시할 글자입니다. 보조 지표 항목도 같은 missingText 필드를 받습니다.
- `prefix` · `string | undefined` · 기본값 `""` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `string | undefined` · 기본값 `""` — 값이나 입력 뒤에 배치할 내용입니다.
- `decimals` · `number | undefined` · 기본값 `0` — 기본 숫자 형식의 소수 자릿수입니다.
- `deltaAbsolute` · `number | null | undefined` — 기준 대비 절대 증감 값입니다.
- `deltaPercent` · `number | null | undefined` — 기준 대비 증감률입니다. 상승·하락 방향의 옅은 면을 깐 칩으로 표시하고, 표시 자릿수로 반올림해 0이면 중립 면과 중립 색을 씁니다.
- `deltaPercentDecimals` · `number | undefined` · 기본값 `1` — 증감률의 소수 자릿수입니다. 증감 방향과 색은 이 자릿수로 반올림한 값으로 정하므로 0.04%는 기본값에서 중립, 2자리에서는 상승입니다.
- `deltaDescription` · `string | undefined` · 기본값 `""` — 증감 값의 맥락을 설명하는 보조 문구입니다.
- `secondary` · `KpiValue[] | undefined` · 기본값 `[]` — 주요 지표의 보조 값·라벨 구성입니다.
- `animated` · `boolean | undefined` · 기본값 `true` — 표시 값 또는 스켈레톤의 애니메이션을 사용합니다.
- `size` · `"sm" | "md" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `surface` · `"none" | "card" | undefined` · 기본값 `"card"` — none이면 자체 카드 배경·패딩·반경을 그리지 않습니다. 카드·모달 안이나 모바일 전폭 목록에 넣을 때 표면이 겹치지 않게 합니다.
- `aside` · `ReactNode` — 주요 지표 옆에 배치할 보조 콘텐츠입니다.
- `labelAside` · `ReactNode` — 라벨 바로 뒤에 두는 앱 컨트롤입니다(금액 가리기 토글, 지표 설명 툴팁 등). 라벨 줄 높이를 지키며, 더 큰 컨트롤은 줄 가운데에 맞춰 위아래로 고르게 넘칩니다. Vue 3는 labelAside 슬롯입니다.
- `asideMobile` · `"below" | "hidden" | undefined` · 기본값 `"below"` — 좁은 화면(640px 이하)에서 aside를 변동선 아래 전폭으로 내립니다. hidden이면 숨깁니다.
- `deltaIcon` · `boolean | undefined` · 기본값 `false` — 첫 번째 증감 숫자(deltaAbsolute, 없으면 deltaPercent) 앞에 방향 삼각형을 그리고 그 숫자의 부호를 뺍니다. 부호는 스크린 리더에 그대로 읽힙니다. deltaFormatter의 글자는 바꾸지 않습니다.
- `masked` · `boolean | undefined` · 기본값 `false` — 핵심 값·증감·보조 지표의 금액을 •••• 로 가리고 방향 색과 삼각형을 그리지 않습니다. 스크린 리더는 '숨김'(메시지 hiddenValue)을 읽습니다.
- `formatter` · `((value: number) => string) | undefined` — 현재 숫자·표시 값을 문자열로 변환하는 함수입니다.
- `deltaFormatter` · `((value: number, kind: "absolute" | "percent") => string) | undefined` — 증감 값을 표시 문자열로 변환하는 함수입니다.
- `renderSecondary` · `((item: KpiValue, index: number) => ReactNode) | undefined` — 주요 지표 아래 보조 내용을 렌더링합니다.
