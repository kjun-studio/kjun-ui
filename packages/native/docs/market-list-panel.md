# KjunMarketListPanel

조회 조건과 시장 목록 사이의 간격·구분선을 구성합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/market-list-panel?platform=native
- 다른 이름: 시세 목록 패널
- 쓰임: 자산 목록

## 동작과 책임

조회 조건 영역과 시장 목록의 간격·구분선을 배치합니다. 값·조회·선택·오류 상태는 자식 컴포넌트와 소비자가 관리합니다.

## 상태·크기

조건 영역과 목록 영역의 간격을 구성하는 레이아웃입니다. 자체 조회·선택·오류 상태는 가지지 않습니다.

## 플랫폼 차이

Vue controls·default 슬롯과 React·Native controls·children으로 두 영역을 구성합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunMarketSimpleList, KjunFilterGroup, KjunMarketListPanel } from "@kjun-ui/native";
import { Text, View } from "react-native";

const rows = [
  {
    "id": "a",
    "name": "긴 한국어 자산 이름",
    "symbol": "AAA",
    "price": 1234567,
    "change": 2.35
  },
  {
    "id": "b",
    "name": "두 번째 자산",
    "symbol": "BBB",
    "price": 98400,
    "change": -1.25
  },
  {
    "id": "c",
    "name": "세 번째 자산",
    "symbol": "CCC",
    "price": 6500,
    "change": 0
  }
];

const primaryLabel = row => row.name;

const subMeta = row => row.symbol;

function formatPrice(value) {
  return value == null || !Number.isFinite(Number(value)) ? "—" : new Intl.NumberFormat("ko-KR").format(Number(value)) + "원";
}

const priceValue = row => row.price;

const changeValue = row => row.change;

const options = [
  {
    "value": "a",
    "label": "사과"
  },
  {
    "value": "b",
    "label": "배",
    "disabled": true
  },
  {
    "value": "c",
    "label": "체리"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "result": "",
    "filter": "a"
  });
  function selectRow(row) {
    setState(state => ({ ...state, result: row.name }));
  }
  return (
    <View>
      <KjunMarketListPanel
        controls={<>
          <KjunFilterGroup
            value={state.filter}
            onValueChange={value => setState(state => ({ ...state, filter: value }))}
            options={options} />
        </>}>
        <KjunMarketSimpleList
          rows={rows}
          primaryLabel={primaryLabel}
          subMeta={subMeta}
          totalCount={rows.length}
          hasLoadedOnce={true}
          loading={false}
          error={null}
          priceFormatter={formatPrice}
          onRowClick={selectRow}
          priceValue={priceValue}
          changeValue={changeValue} />
      </KjunMarketListPanel>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `controls` · `ReactNode` — 목록 패널의 제어 영역에 배치할 콘텐츠입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
