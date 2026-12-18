# KjunText

제목·본문·보조 문구의 글자 역할을 이름으로 고릅니다. 크기·줄 높이·굵기는 토큰이 정합니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/text?platform=react
- 다른 이름: 텍스트, 제목, 본문, Typography, Heading
- 쓰임: 페이지 제목, 보조 설명 문구

## 동작과 책임

variant로 글자 역할(pageTitle·sectionTitle·cardTitle·bodyLg·body·bodyLong·label·labelStrong·meta·caption·captionStrong·숫자 역할)을, tone으로 색 역할(기본·보조·흐림·비활성, brand·danger·success·warning·info, 채운 면 위 글자 onBrand·onDanger·onSuccess·onWarning)을 고릅니다. 크기는 variant가, 문서 구조는 as가 정하므로 제목 수준이 다르면 as만 바꿉니다. 문장 일부만 색을 바꿀 때는 안쪽에 variant="inherit"를 씁니다. 세로로 나열하는 금액에는 numeric을, 할인 전 가격에는 decoration="lineThrough"를 씁니다. maxLines로 줄 수를 제한하면 말줄임표로 줄이고 전체 문장은 유지합니다. 앱 CSS로 글자 크기·색을 덮어쓰지 않습니다.

## 상태·크기

역할별 크기·줄 높이·굵기는 tokens.typography를 따르고 숫자 역할은 숫자 글꼴과 고정폭 숫자를 씁니다. 웹에서 제목 역할은 어절 단위로 줄을 바꾸고 줄 길이를 고르게 나누며, 숫자 역할은 자릿수 사이에서 줄을 바꾸지 않습니다. 폭을 넘는 숫자는 더 작은 역할이나 maxLines로 맞춥니다. tone은 같은 이름의 색 역할에 연결됩니다.

## 플랫폼 차이

세 플랫폼 모두 variant·tone·align·maxLines·numeric·decoration을 사용합니다. as와 title·lang·dir은 웹 전용이며 Native는 제목 역할에 header 접근성 역할을, maxLines에 numberOfLines를 씁니다. 웹 기본 tone은 감싼 영역의 글자색을 따르고, Native 기본 tone은 text 색입니다. Native의 inherit는 다른 KjunText 안에 넣었을 때 바깥 글자의 크기·굵기·색을 따릅니다.

## 기본 사용법

```jsx
import { KjunText, KjunStack, KjunTiles } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunStack>
      <KjunStack gap={"xs"}>
        <KjunText variant={"sectionTitle"}>
          {"글자 굵기와 줄 높이"}
        </KjunText>
        <KjunText tone={"secondary"}>
          {"라벨과 보조 문구는 굵기만, 본문은 줄 높이만 달라집니다."}
        </KjunText>
      </KjunStack>
      <KjunTiles minItem={"sm"} maxColumns={2}>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"label"}
          </KjunText>
          <KjunText variant={"label"}>
            {"배송 정보"}
          </KjunText>
        </KjunStack>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"labelStrong"}
          </KjunText>
          <KjunText variant={"labelStrong"}>
            {"배송 정보"}
          </KjunText>
        </KjunStack>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"caption"}
          </KjunText>
          <KjunText variant={"caption"}>
            {"오늘 오후 2시 출고 예정"}
          </KjunText>
        </KjunStack>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"captionStrong"}
          </KjunText>
          <KjunText variant={"captionStrong"}>
            {"오늘 오후 2시 출고 예정"}
          </KjunText>
        </KjunStack>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"body"}
          </KjunText>
          <KjunText variant={"body"}>
            {"배송이 시작되면 알림을 보내 드립니다. 주문 내역에서 배송 현황과 도착 예정일을 확인할 수 있습니다."}
          </KjunText>
        </KjunStack>
        <KjunStack gap={"xs"}>
          <KjunText variant={"caption"} tone={"secondary"}>
            {"bodyLong"}
          </KjunText>
          <KjunText variant={"bodyLong"}>
            {"배송이 시작되면 알림을 보내 드립니다. 주문 내역에서 배송 현황과 도착 예정일을 확인할 수 있습니다."}
          </KjunText>
        </KjunStack>
      </KjunTiles>
      <KjunText maxLines={2} expandable={true}>
        {"주문하신 상품은 평일 오후 2시 이전에 결제하면 당일 출고됩니다. 도서산간 지역은 추가 배송비가 들 수 있고, 교환과 반품은 받은 날부터 7일 안에 신청해 주세요."}
      </KjunText>
    </KjunStack>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `variant` · `TextVariant | undefined` · 기본값 `"body"` — 글자 역할입니다. pageTitle·sectionTitle·cardTitle·bodyLg·body·bodyLong·label·labelStrong·meta·caption·captionStrong·숫자(number·display) 역할의 크기·줄 높이·굵기를 tokens.typography에서 가져옵니다. inherit는 문장 일부만 색을 바꿀 때 쓰며 둘러싼 글자의 크기·굵기를 그대로 따릅니다.
- `tone` · `TextTone | undefined` · 기본값 `"default"` — 글자색 역할입니다. default는 웹에서 감싼 영역의 글자색을 따르고 Native에서는 text 색입니다. secondary·tertiary·disabled는 같은 이름의 text 색 역할, brand·danger·success·warning·info는 같은 이름의 색 역할입니다. onBrand·onDanger·onSuccess·onWarning은 그 색으로 채운 면 위의 글자색이고, inverse는 onBrand의 이전 이름입니다.
- `as` · `TextTag | undefined` — 웹 문서 구조의 태그입니다. h1~h6·p·span·div와 dt·dd·li·label·legend·figcaption·time·strong·em을 받습니다. 생략하면 pageTitle은 h1, sectionTitle은 h2, cardTitle은 h3, 숫자 역할과 inherit는 span, 나머지는 p입니다. 크기는 variant가 정합니다.
- `align` · `TextAlign | undefined` — 글자 정렬(start·center·end)입니다. 생략하면 부모를 따릅니다.
- `maxLines` · `number | undefined` — 이 줄 수를 넘으면 말줄임표로 줄입니다. 전체 문장은 그대로 남아 보조 기술이 읽습니다. 1보다 작은 값은 줄이지 않습니다.
- `expandable` · `boolean | undefined` · 기본값 `false` — maxLines와 함께 쓰면 글 아래에 '더보기' 버튼을 두어 나머지를 펼치고, 펼친 뒤에는 '접기'로 바뀝니다. 버튼은 글이 실제로 줄어들었을 때(또는 펼쳐 있을 때)만 보이며 aria-expanded로 상태를 알립니다. 글과 버튼을 감싸는 블록이 생기고, id·class·style·aria는 글 요소에 그대로 붙습니다. 문구는 Provider의 messages(showMoreText·showLessText)로 바꿉니다.
- `expanded` · `boolean | undefined` — expandable 글을 펼쳤는지 여부입니다. 생략하면 컴포넌트가 직접 관리하고, 주면 onExpandedChange(Vue는 v-model:expanded)와 함께 앱이 정합니다.
- `onExpandedChange` · `((expanded: boolean) => void) | undefined` — 더보기·접기 버튼을 눌러 펼침 상태가 바뀔 때 다음 값을 받습니다.
- `numeric` · `boolean | undefined` · 기본값 `false` — 숫자를 고정폭으로 그려 세로로 나열한 금액의 자릿수를 맞춥니다. 크기·굵기는 variant 그대로입니다.
- `decoration` · `"lineThrough" | undefined` — lineThrough는 할인 전 가격처럼 글자에 취소선을 긋습니다.
- `title` · `string | undefined` — 브라우저 기본 툴팁입니다. maxLines로 줄인 문장의 전체 내용을 마우스로 확인할 때 씁니다. 터치 기기에서는 보이지 않습니다.
- `lang` · `string | undefined` — 이 글자의 언어 코드입니다. 화면 언어와 다른 문장에 지정합니다.
- `dir` · `"auto" | "ltr" | "rtl" | undefined` — 글자 방향(ltr·rtl·auto)입니다.
- `ref` · `Ref<HTMLElement> | undefined` — 글자 요소의 ref입니다. 화면 전환 뒤 제목으로 포커스를 옮길 때 씁니다(tabIndex={-1}와 함께).
- `tabIndex` · `number | undefined` — 포커스 순서입니다. -1이면 Tab으로는 닿지 않고 코드로만 포커스를 줄 수 있습니다.
- `role` · `AriaRole | undefined` — 요소의 접근성 역할입니다. 상태 문구라면 status처럼 내용의 뜻에 맞는 역할을 줍니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
