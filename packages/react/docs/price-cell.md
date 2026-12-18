# KjunPriceCell

가격 포맷과 이전 값 표시를 분리해 표현합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/price-cell?platform=react
- 다른 이름: 가격, 가격 셀
- 쓰임: 자산 목록

## 동작과 책임

숫자 가격과 stale 여부를 외부에서 전달합니다. formatter는 표시 문자열만 반환하며 가격 조회·최신 여부 판정은 소비자가 합니다.

## 상태·크기

값이 없으면 Skeleton과 화면 낭독기용 '로딩 중'을 표시합니다. stale은 가격을 약하게 표시하므로 지연 같은 뜻은 status 배지로 함께 알립니다. status에 넣은 앱의 상태 표시(xs KjunBadge 권장)는 가격 셀 뒤 6px에 세로 가운데로 놓입니다. formatter는 가격 표시만 담당합니다.

## 플랫폼 차이

flash는 세 플랫폼이 이전 값과 비교해 깜빡입니다. 웹은 price-motion 키프레임을, Native는 같은 시간의 겹친 층을 흐리게 합니다. flashClass는 웹 전용이며 더 이상 권장하지 않습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunPriceCell, KjunButton } from "@kjun-ui/react";

function formatPrice(value) {
  return value == null || !Number.isFinite(Number(value)) ? "—" : new Intl.NumberFormat("ko-KR").format(Number(value)) + "원";
}

export default function Example() {
  const [state, setState] = useState({
    "price": 84200
  });
  function rise() {
    setState(state => ({ ...state, price: state.price + 100 }));
  }
  function fall() {
    setState(state => ({ ...state, price: state.price - 100 }));
  }
  return (
    <div>
      <KjunPriceCell value={state.price} formatter={formatPrice} stale={false} flash={true} />
      <KjunButton onClick={rise}>
        {"오름"}
      </KjunButton>
      <KjunButton onClick={fall}>
        {"내림"}
      </KjunButton>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `value` · `number | null | undefined` — 가격입니다. null이면 status가 있을 때 — 와 상태를, 없으면 불러오는 중으로 보고 스켈레톤과 화면 낭독기용 '로딩 중'(메시지 loading)을 표시합니다.
- `formatter` · `((value: number) => string) | undefined` — 현재 숫자·표시 값을 문자열로 변환하는 함수입니다.
- `stale` · `boolean | undefined` · 기본값 `false` — 가격을 옅은 글자색으로 표시합니다. 색만 바뀌므로 '지연' 같은 뜻은 status 배지로 함께 알립니다.
- `status` · `ReactNode` — 가격 뒤에 둘 상태 표시입니다. 문구와 배지 색은 앱이 정하고, KJUN은 가격 셀 뒤 6px 간격과 세로 가운데 정렬만 맡습니다(flash="background"인 단독 가격 셀은 배경용 좌우 8px 여백이 있어 숫자에서 14px, 그 밖에는 6px). 목록·표에는 xs KjunBadge를 권장합니다.
- `flash` · `PriceFlash | undefined` · 기본값 `false` — 값이 바뀌면 이전 값과 비교해 오르면 상승색, 내리면 하락색으로 잠깐 깜빡입니다. true·"text"는 숫자 색이 motion.priceFlash(800ms) 동안 돌아오고, "background"는 가격 셀의 알약 배경이 motion.priceBackground(1000ms) 동안 옅어집니다. 배경을 담을 좌우 8px·위아래 2px 여백은 "background"일 때만 생기고, 그 밖의 가격은 주변 글자와 같은 선에서 시작합니다. 시세 목록·표 안의 가격 셀은 여백이 0이라 배경이 숫자에 붙습니다. 움직임 줄이기 설정에서는 깜빡이지 않습니다.
- `flashClass` · `string | undefined` · 기본값 `""` — 더 이상 권장하지 않습니다. flash를 쓰세요. 소비자가 직접 넣고 빼는 웹 강조 클래스이며 가격 변화를 감지하지 않습니다.
- `fromPrevious` · `boolean | undefined` · 기본값 `true` — 값이 바뀌면 이전 값에서 새 값으로 애니메이션을 시작합니다.
