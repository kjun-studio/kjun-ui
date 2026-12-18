# KjunAccordion

항목별 펼침 상태를 관리하며 단일·복수 펼침을 선택합니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/accordion?platform=native
- 다른 이름: 아코디언, 접기 펼치기
- 쓰임: 설정 화면

## 동작과 책임

AccordionItem을 묶고 단일 또는 여러 항목의 펼침 규칙을 제공합니다. 각 항목은 defaultOpen으로 시작하거나 open·onOpenChange(Vue v-model:open)로 앱이 제어할 수 있으며, 제어하는 항목은 단일 펼침 규칙에서 빠집니다. 웹은 ↑↓·Home·End로 헤더 사이를 이동합니다.

## 상태·크기

기본은 보조 면(tone=muted) 위 56px 행 사이에 글자 시작선부터 구분선을 그리며(divider=false면 선 없이 높이로만 나눔), separated는 항목마다 둥근 면과 8px 간격을 줍니다. 제목은 14px·600, 설명은 12px 보조색, 화살표는 16px입니다. icon을 주면 40px 앞쪽 열이 생기고 본문과 구분선이 제목에 맞춰 시작합니다. hover와 누름은 헤더와 펼친 본문을 함께 칠합니다. 포커스 테두리는 컨테이너의 둥근 모서리를 따라 헤더 안쪽에 그립니다.

## 플랫폼 차이

Vue provide/inject와 React·Native Context가 부모 규칙을 전달합니다. 웹은 헤더를 headingLevel(기본 3) 제목으로 감싸고 펼친 본문을 region으로 알리며, region={false}로 끌 수 있습니다. Native는 헤더 누름으로 열고 닫고, 제목 수준과 화살표 키 이동은 없습니다.

## 기본 사용법

```jsx
import { KjunAccordionItem, KjunAccordion } from "@kjun-ui/native";
import { Text } from "react-native";

export default function Example() {
  return (
    <KjunAccordion tone={"muted"} multiple={false}>
      <KjunAccordionItem title={"첫 항목"} disabled={false}>
        <Text>{"첫 내용"}</Text>
      </KjunAccordionItem>
      <KjunAccordionItem title={"둘째 항목"}>
        <Text>{"둘째 내용"}</Text>
      </KjunAccordionItem>
    </KjunAccordion>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `multiple` · `boolean | undefined` · 기본값 `false` — 여러 항목을 동시에 펼치도록 허용합니다.
- `tone` · `"card" | "muted" | undefined` · 기본값 `"muted"` — 그룹의 면입니다. muted(기본)는 보조 면으로 채워 본문과 나누고 테두리를 쓰지 않습니다. card는 카드 색 위에 둘 때 씁니다.
- `divider` · `boolean | undefined` · 기본값 `true` — 항목 사이에 구분선을 텍스트 시작선부터 긋습니다(아이콘이 있으면 제목 시작선). 마지막 항목 뒤에는 긋지 않습니다. ListSection의 divider와 같은 선이며, false면 선 없이 높이로만 나눕니다.
- `separated` · `boolean | undefined` · 기본값 `false` — 항목마다 따로 둥근 면으로 나누고 사이를 8px 띄웁니다. 면 색은 tone을 따르며(기본 muted), divider는 적용되지 않습니다.
- `headingLevel` · `2 | 3 | 4 | 5 | 6 | false` · 기본값 `3` — Native Web에서 각 헤더를 감쌀 제목 수준(aria-level)입니다. 기기에서는 헤더가 하나의 버튼이라 제목 역할을 함께 줄 수 없습니다.
- `region` · `boolean | undefined` · 기본값 `true` — Native Web에서 펼친 본문을 헤더 이름의 영역(region)으로 알립니다. 항목이 많으면 false로 끄세요.
- `value` · `string[]` — 열린 항목을 앱이 제어합니다(각 항목의 value로 지정, Vue v-model). 하나만 펼침이면 마지막 값만 엽니다. 제어하면 항목의 defaultOpen은 적용하지 않습니다.
- `defaultValue` · `string[]` — value 없이 처음 열어 둘 항목들의 value입니다.
- `onValueChange` · `((value: string[]) => void) | undefined` — 제어할 때는 헤더를 누르면 바뀔 값을 요청하고, 제어하지 않을 때는 열린 항목이 바뀔 때마다 알립니다. value가 없는 항목은 내부 id로 들어갑니다.
- `style` · `StyleProp<ViewStyle>` — 바깥 View의 style입니다.
- `testID` · `string | undefined` — 바깥 View의 testID입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
