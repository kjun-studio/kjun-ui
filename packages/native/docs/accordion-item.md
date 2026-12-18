# KjunAccordionItem

제목을 눌러 설명 영역을 펼치거나 접습니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/accordion-item?platform=native
- 다른 이름: 아코디언 항목

## 동작과 책임

Accordion 아래에서 제목과 본문을 구성합니다. defaultOpen은 초기값이고, open을 주면 그 값만 따르며 onOpenChange(Vue update:open)로 변경을 요청합니다. 제어하지 않는 항목도 이웃 때문에 닫힐 때를 포함해 실제 변경마다 알립니다.

## 상태·크기

56px 헤더와 16px 화살표로 펼침 상태를 표시합니다. description은 제목 아래 둘째 줄, icon은 앞쪽 열입니다. 긴 제목은 줄바꿈하고 화살표 크기는 유지합니다. 활성 헤더를 실행하면 가장 가까운 Accordion의 규칙에 따라 상태가 바뀝니다.

## 플랫폼 차이

Vue header 슬롯과 React·Native header prop으로 제목 영역을 바꿉니다. 글자가 아닌 header에는 ariaLabel로 이름을 주세요. disabled는 이 항목의 토글을 막고 부모 multiple 규칙은 유지합니다. keepMounted는 처음 연 뒤 본문을 남겨 입력 상태를 지킵니다.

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

- `title` · `string | undefined` · 기본값 `""` — 헤더·알림·패널의 제목입니다.
- `description` · `string | undefined` — 제목 아래 보조 설명 한 줄입니다(caption, 보조 글자색).
- `icon` · `string | undefined` — 앞쪽 40px 열에 그릴 아이콘 이름입니다(ListRow와 같은 20px 보조색). 본문과 구분선이 제목 시작선부터 시작합니다.
- `defaultOpen` · `boolean | undefined` · 기본값 `false` — 최초 마운트 시 펼침 여부입니다. 이후 상태를 제어하는 값은 아닙니다.
- `open` · `boolean | undefined` — 열림 상태를 앱이 제어합니다(Vue v-model:open). 넘기면 항목은 이 값만 따르고 Accordion의 하나만 펼침 규칙에 참여하지 않습니다.
- `onOpenChange` · `((open: boolean) => void) | undefined` — 제어 항목에서는 제목을 누를 때 변경을 요청하고, 제어하지 않는 항목에서는 열림 상태가 실제로 바뀔 때(형제가 열려 닫힌 경우 포함) 알립니다.
- `onAfterOpen` · `(() => void) | undefined` — 펼침 애니메이션이 끝나 패널이 제 높이를 갖춘 뒤 한 번 호출합니다. 패널 안의 결과로 스크롤을 맞출 때 씁니다. 처음 그릴 때와, 끝나기 전에 다시 접은 경우에는 호출하지 않습니다.
- `onAfterClose` · `(() => void) | undefined` — 접힘 애니메이션이 끝난 뒤 한 번 호출합니다.
- `keepMounted` · `boolean | undefined` · 기본값 `false` — 처음 연 뒤로는 접혀도 본문을 지우지 않고 숨깁니다. 안의 입력값·스크롤이 남고, 닫힌 동안에는 Tab과 화면 낭독기에서 빠집니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `header` · `ReactNode` — 기본 헤더 대신 배치할 콘텐츠입니다.
- `ariaLabel` · `string | undefined` — 헤더의 접근성 이름입니다. header에 글자가 아닌 내용을 넣을 때 주세요. 생략하면 보이는 헤더를 읽습니다.
- `value` · `string | undefined` — Accordion의 value·defaultValue·onValueChange에서 이 항목을 가리키는 이름입니다.
- `trailing` · `ReactNode` — 헤더 끝, 셰브론 앞에 두는 정보입니다(상태 배지·금액·건수). 행 세로 가운데에 보조 글자색 label로 그리고 최대 폭은 35%입니다. 헤더 버튼의 일부이므로 버튼·링크는 넣지 말고, 글자는 헤더 이름에 함께 읽힙니다(Vue는 trailing 슬롯).
- `style` · `StyleProp<ViewStyle>` — 항목 바깥 View의 style입니다.
- `testID` · `string | undefined` — 항목 바깥 View의 testID입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
