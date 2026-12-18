# KjunCarousel

슬라이드를 가로로 한 장씩 넘기며 보여줍니다. 스스로 넘어가지 않습니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/carousel?platform=react
- 다른 이름: 캐러셀, 슬라이더 배너, 배너, 카드 줄, Carousel
- 쓰임: 모바일 화면 구성

## 동작과 책임

현재 슬라이드는 직접 관리하거나 index와 onIndexChange(Vue v-model:index)로 앱이 관리합니다. 넘기기는 손가락·트랙패드 스크롤, 마우스 드래그, 화살표 키, 이전·다음 버튼, 표시 점으로 합니다. 버튼·점·키로 옮기면 스크린리더가 ‘4개 중 2번째’처럼 위치를 읽습니다. 자동 넘김과 무한 반복은 제공하지 않습니다. 섹션 제목이 필요하면 title(수준은 titleAs)을 쓰고, 이때 버튼은 제목 오른쪽으로 옮겨집니다. 오른쪽에서 왼쪽으로 쓰는 문서(RTL)는 아직 지원하지 않습니다.

## 상태·크기

slideSize full은 슬라이드를 영역 폭에 맞추고, peek은 다음 슬라이드를 24px 보이게 하며, auto는 슬라이드가 자기 폭을 정합니다. 간격은 none·sm·md·lg(0·8·12·16px)입니다. indicators="count"는 점 대신 "3 / 24" 숫자를 보조 글자색 캡션으로 보여줍니다. 표시 점은 6px이고 현재 점은 16px 너비로 글자색, 나머지는 강한 테두리색이며 점마다 20×24px 누르는 영역이 있습니다. title이 없으면 이전·다음 버튼은 슬라이드 아래 끝 8px 안쪽의 둥근 띠 하나에 모입니다(점이 없으면 가운데에 "2 / 4" 위치). 사진 배너는 반투명 바탕에 흰 글자, 카드 줄은 표면색 바탕에 1px 테두리와 그림자이며 처음·끝에서는 그쪽 버튼이 꺼집니다. 띠가 슬라이드 아래 끝을 덮으므로 배너 글자는 위쪽이나 시작 쪽에 두세요. title이 있으면 버튼은 제목 오른쪽에 항상 보이고 처음·끝에서 비활성입니다. 키보드 포커스 링은 12px 둥근 모서리로 슬라이드 영역을 감쌉니다. 슬라이드가 하나면 점과 버튼을 그리지 않습니다. snapAlign="center"와 peek을 함께 쓰면 현재 슬라이드를 가운데 두고 양옆이 24px씩 보입니다. bleed는 화면 여백만큼(12·16·24px) 양옆으로 넓어지고 첫 슬라이드는 콘텐츠 시작선에 맞춥니다. indicatorPlacement="overlay"는 위치 표시를 슬라이드 아래쪽 8px 안에 반투명 바탕의 둥근 띠로 겹칩니다. 카드 줄처럼 여러 장이 함께 보이면 점은 실제로 멈출 수 있는 위치마다 하나씩만 그립니다. 화면에 전혀 보이지 않는 슬라이드는 Tab과 스크린리더에서 빠집니다. 이전·다음 버튼과 화살표 키도 그 멈추는 위치 단위로 움직이므로 더 갈 곳이 없으면 버튼이 꺼집니다. minSlideWidth를 정하면 그 폭 이상을 지키는 만큼 여러 장을 한 줄에 나눠 놓아 잘린 카드가 남지 않습니다. action은 제목 줄 끝, 버튼 앞에 놓입니다.

## 플랫폼 차이

웹은 브라우저 스크롤과 CSS scroll-snap을 쓰고, 마우스처럼 올려 둘 수 있는 포인터에서만 이전·다음 버튼과 드래그를 씁니다. 마우스 휠로는 넘어가지 않습니다. Native는 ScrollView의 snap으로 넘기며 버튼을 그리지 않고, title은 제목만 표시합니다. 기기 스크린리더에서는 표시 영역이 하나의 조절 컨트롤이 되어 위·아래로 쓸어 슬라이드를 옮깁니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunImage, KjunCard, KjunCarousel } from "@kjun-ui/react";

const images = [
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20width%3D%22640%22%20height%3D%22360%22%20fill%3D%22%23E2EDE8%22%2F%3E%3Ccircle%20cx%3D%22480%22%20cy%3D%2290%22%20r%3D%2236%22%20fill%3D%22%23F5C77A%22%2F%3E%3Cpath%20d%3D%22M0%20360L180%20100L360%20360Z%22%20fill%3D%22%23678B82%22%2F%3E%3Cpath%20d%3D%22M240%20360L460%20150L640%20360Z%22%20fill%3D%22%23456D68%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20width%3D%22640%22%20height%3D%22360%22%20fill%3D%22%23E3EBF5%22%2F%3E%3Ccircle%20cx%3D%22480%22%20cy%3D%2290%22%20r%3D%2236%22%20fill%3D%22%23F5C77A%22%2F%3E%3Cpath%20d%3D%22M0%20360L180%20100L360%20360Z%22%20fill%3D%22%23678B82%22%2F%3E%3Cpath%20d%3D%22M240%20360L460%20150L640%20360Z%22%20fill%3D%22%23456D68%22%2F%3E%3C%2Fsvg%3E"
];

export default function Example() {
  const [state, setState] = useState({
    "slide": 0
  });
  return (
    <div>
      <KjunCarousel
        ariaLabel={"추천 콘텐츠"}
        slideSize={"full"}
        gap={"md"}
        controls={true}
        snapAlign={"start"}
        bleed={"none"}
        indicatorPlacement={"below"}
        mouseDrag={true}
        index={state.slide}
        onIndexChange={value => setState(state => ({ ...state, slide: value }))}>
        <KjunCard
          title={"이번 주 추천"}
          subtitle={"새로 나온 템플릿을 확인하세요"}
          border={true}
          media={"\u003cKjunImage src={images[0]} decorative={true} aspectRatio={2} />"} />
        <KjunCard
          title={"팀 공간"}
          subtitle={"동료와 문서를 함께 정리합니다"}
          border={true}
          media={"\u003cKjunImage src={images[1]} decorative={true} aspectRatio={2} />"} />
        <KjunCard
          title={"알림 정리"}
          subtitle={"중요한 소식만 받아 보세요"}
          border={true}
          media={"\u003cKjunImage src={images[0]} decorative={true} aspectRatio={2} />"} />
        <KjunCard
          title={"보관함"}
          subtitle={"지난 작업을 다시 찾습니다"}
          border={true}
          media={"\u003cKjunImage src={images[1]} decorative={true} aspectRatio={2} />"} />
      </KjunCarousel>
      {"현재 슬라이드: " + (state.slide + 1)}
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `ariaLabel` · `string | undefined` — 캐러셀 영역의 이름입니다(예: 추천 상품). title이 없으면 필요합니다. 영역은 ‘캐러셀’, 슬라이드는 ‘2 / 4’처럼 순서를 함께 읽습니다.
- `title` · `string | undefined` — 슬라이드 위에 놓는 섹션 제목(h2)입니다. 영역 이름이 되고, 웹의 이전·다음 버튼은 슬라이드 양쪽 대신 제목 오른쪽에 항상 보이며 처음·끝에서 비활성입니다. 작은 카드 여러 장을 보여 주는 카드 줄에 씁니다.
- `titleAs` · `CarouselTitleTag | undefined` · 기본값 `"h2"` — title의 제목 수준입니다(h2~h6, 기본값 h2). 화면의 문서 구조에 맞춥니다. Native에는 없습니다.
- `action` · `ReactNode` — 제목 줄 끝, 이전·다음 버튼 앞에 놓는 행동입니다(예: ghost sm KjunButton "전체 보기"). 터치 화면에서는 버튼이 숨으므로 이 행동만 남습니다. Vue는 action 슬롯입니다.
- `children` · `ReactNode` — 슬라이드 목록입니다. 직접 자식 하나가 슬라이드 하나입니다.
- `slideSize` · `CarouselSlideSize | undefined` · 기본값 `"full"` — full은 슬라이드를 영역 폭에 맞추고, peek은 다음 슬라이드를 24px 보이게 하며, auto는 슬라이드 내용이 폭을 정합니다(카드 줄).
- `minSlideWidth` · `number | undefined` — 슬라이드의 최소 폭(px)입니다. 정하면 이 폭 이상을 지키는 만큼 여러 장을 한 줄에 나눠 놓아 끝에 잘린 카드가 남지 않고, 폭이 바뀌면 장 수를 다시 셉니다(예: 180이면 720px에서 3장, 400px에서 2장). 한 장보다 적어지지는 않습니다. 정하면 slideSize 대신 씁니다.
- `gap` · `CarouselGap | undefined` · 기본값 `"md"` — 슬라이드 사이 간격입니다. none·sm·md·lg = 0·8·12·16px이며 기본값은 md입니다.
- `index` · `number | undefined` — 제어할 때의 현재 슬라이드 번호(0부터)입니다. 바꾸면 그 슬라이드로 스크롤하며 범위를 벗어나면 처음·끝으로 맞춥니다.
- `defaultIndex` · `number | undefined` · 기본값 `0` — 제어하지 않을 때 처음 보여 줄 슬라이드 번호(0부터)입니다. 애니메이션 없이 바로 그 위치에서 시작합니다.
- `onIndexChange` · `((index: number) => void) | undefined` — 현재 슬라이드가 바뀌었음을 알립니다.
- `indicators` · `CarouselIndicators | undefined` · 기본값 `true` — 슬라이드 아래 표시입니다. true 또는 "dots"는 표시 점, "count"는 "3 / 24" 같은 숫자 표시(슬라이드가 많을 때), false는 없음입니다. 기본값 true이며 슬라이드가 하나면 그리지 않습니다. Native 스크린리더에는 하나의 조절 컨트롤로 보여, 위·아래로 쓸어 슬라이드를 옮깁니다.
- `controls` · `boolean | undefined` · 기본값 `true` — 이전·다음 버튼을 그립니다. 기본값 true이며 웹에서 마우스처럼 올려 둘 수 있는 포인터일 때만 씁니다. title이 없으면 두 버튼이 슬라이드 아래 끝 8px 안쪽의 둥근 띠 하나에 모이고, 점이 없으면(indicators="count" 또는 false) 그 사이에 "2 / 4" 위치를 보여 줍니다. 사진 배너(full·peek)는 반투명 바탕(overlay 색)에 흰 글자, 카드 줄(auto·minSlideWidth)은 표면색 바탕에 테두리와 그림자입니다. 처음·끝에서는 그쪽 버튼이 꺼지고 초점은 다른 버튼으로 갑니다. 버튼과 화살표 키는 실제로 멈추는 위치 단위로 움직여, 카드 줄 끝처럼 여러 장이 한 위치에 멈추면 그 장들을 한 번에 건너뜁니다. 버튼·표시 점·mouseDrag를 모두 끄면 마우스로 넘길 수 없어 개발 모드에서 경고합니다. Native는 버튼 없이 넘깁니다.
- `snapAlign` · `CarouselSnapAlign | undefined` · 기본값 `"start"` — 슬라이드가 멈추는 기준입니다. start(기본)는 시작 가장자리, center는 가운데입니다. slideSize="peek"와 함께 쓰면 현재 슬라이드를 가운데 두고 양옆 슬라이드가 24px씩 보입니다.
- `bleed` · `CarouselBleed | undefined` · 기본값 `"none"` — 화면 여백 밖까지 슬라이드를 펼칩니다. none(기본)·sm·md·lg = 0·12·16·24px만큼 양옆으로 넓어지고, 첫 슬라이드는 원래 콘텐츠 시작선에 맞춰 멈춥니다. 부모의 좌우 여백과 같은 값을 고르세요.
- `indicatorPlacement` · `CarouselIndicatorPlacement | undefined` · 기본값 `"below"` — 위치 표시를 놓는 곳입니다. below(기본)는 슬라이드 아래, overlay는 슬라이드 위에 반투명 바탕(overlay 색 역할)의 둥근 띠로 겹칩니다. 점은 아래 가운데, 숫자는 아래 끝에 놓여 사진 위에서도 읽힙니다.
- `mouseDrag` · `boolean | undefined` · 기본값 `true` — 마우스로 슬라이드를 끌어 넘깁니다. 기본값 true이며 화면 폭의 1/5보다 길게 끌면 한 장 넘어가고, 짧으면 제자리로 돌아갑니다. 입력창 안에서 시작한 드래그는 글자 선택으로 남습니다. 마우스 휠로는 넘어가지 않습니다. Native에는 없습니다.
- `className` · `string | undefined` — 루트 section에 더할 클래스입니다. 크기·간격은 slideSize·gap으로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백이나 폭 제한에 사용하세요.
- `id` · `string | undefined` — 루트 section의 ID입니다.

## 상태 소유

- 현재 슬라이드는 직접 관리하거나 index와 onIndexChange(Vue v-model:index)로 앱이 관리합니다. 넘기기는 손가락·트랙패드 스크롤, 마우스 드래그, 화살표 키, 이전·다음 버튼, 표시 점으로 합니다. 버튼·점·키로 옮기면 스크린리더가 ‘4개 중 2번째’처럼 위치를 읽습니다. 자동 넘김과 무한 반복은 제공하지 않습니다. 섹션 제목이 필요하면 title(수준은 titleAs)을 쓰고, 이때 버튼은 제목 오른쪽으로 옮겨집니다. 오른쪽에서 왼쪽으로 쓰는 문서(RTL)는 아직 지원하지 않습니다.
- 웹은 브라우저 스크롤과 CSS scroll-snap을 쓰고, 마우스처럼 올려 둘 수 있는 포인터에서만 이전·다음 버튼과 드래그를 씁니다. 마우스 휠로는 넘어가지 않습니다. Native는 ScrollView의 snap으로 넘기며 버튼을 그리지 않고, title은 제목만 표시합니다. 기기 스크린리더에서는 표시 영역이 하나의 조절 컨트롤이 되어 위·아래로 쓸어 슬라이드를 옮깁니다.
