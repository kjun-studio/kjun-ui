# KjunImage

콘텐츠 이미지의 비율과 실패 대체 표현을 제공합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/image?platform=native
- 다른 이름: 이미지, 사진, 썸네일, Thumbnail
- 쓰임: 범용 목록

## 동작과 책임

이미지 주소가 바뀌면 로딩 상태를 새로 시작하고 이전 요청의 완료·실패를 무시합니다. 서버에서 그린 페이지처럼 화면에 붙기 전에 이미 받아진 이미지도 완료로 처리하고 onLoad를 한 번 부릅니다.

## 상태·크기

실패 또는 빈 주소는 fallback을 표시합니다. 글자 fallback은 사진 아이콘 아래 12px 캡션으로 놓이고, 폭 120px 미만에서는 아이콘만 남습니다. decorative 이미지에는 접근성 이름을 노출하지 않습니다. shape는 square(기본)·rounded(12px)·circle이고, aspectRatio="auto"는 불러온 이미지의 원래 비율로 높이를 정합니다(불러오기 전 높이 0, 실패하면 정사각형).

## 플랫폼 차이

웹은 lazy 로딩을 지원합니다. Native는 lazy를 받기만 하고, source로 로컬 이미지 리소스를 받을 수 있습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunImage, KjunButton } from "@kjun-ui/native";
import { Text, View } from "react-native";

const images = [
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20width%3D%22640%22%20height%3D%22360%22%20fill%3D%22%23E2EDE8%22%2F%3E%3Ccircle%20cx%3D%22480%22%20cy%3D%2290%22%20r%3D%2236%22%20fill%3D%22%23F5C77A%22%2F%3E%3Cpath%20d%3D%22M0%20360L180%20100L360%20360Z%22%20fill%3D%22%23678B82%22%2F%3E%3Cpath%20d%3D%22M240%20360L460%20150L640%20360Z%22%20fill%3D%22%23456D68%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20width%3D%22640%22%20height%3D%22360%22%20fill%3D%22%23E3EBF5%22%2F%3E%3Ccircle%20cx%3D%22480%22%20cy%3D%2290%22%20r%3D%2236%22%20fill%3D%22%23F5C77A%22%2F%3E%3Cpath%20d%3D%22M0%20360L180%20100L360%20360Z%22%20fill%3D%22%23678B82%22%2F%3E%3Cpath%20d%3D%22M240%20360L460%20150L640%20360Z%22%20fill%3D%22%23456D68%22%2F%3E%3C%2Fsvg%3E"
];

export default function Example() {
  const [state, setState] = useState({
    "imageReady": false,
    "imageVersion": 0,
    "result": ""
  });
  function loaded() {
    setState(state => ({ ...state, result: "이미지 로드 완료" }));
  }
  function failed() {
    setState(state => ({ ...state, result: "이미지 로드 실패" }));
  }
  function changeImage() {
    setState(state => ({ ...state, imageVersion: state.imageVersion + 1 }));
  }
  return (
    <View>
      <View>
        <KjunImage
          src={false ? undefined : images[state.imageVersion % images.length]}
          alt={"산과 하늘을 표현한 프로젝트 표지"}
          decorative={false}
          fit={"cover"}
          shape={"square"}
          aspectRatio={1.7777777777777777}
          onLoad={loaded}
          onError={failed}
          fallback={<>
            <Text>{false ? "이미지 주소를 준비합니다" : "이미지를 불러올 수 없습니다"}</Text>
          </>} />
        <KjunButton onPress={changeImage}>
          <Text>{"이미지 주소 변경"}</Text>
        </KjunButton>
      </View>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `src` · `string | undefined` — 로드할 이미지 URL 또는 data URL입니다. 변경하면 새 요청으로 처리합니다.
- `source` · `ImageSourcePropType | undefined` — Native 이미지 리소스입니다. 제공하면 src보다 우선하며 require로 가져온 로컬 리소스도 받습니다.
- `alt` · `string` · 필수 — 이미지의 내용을 설명하는 전체 대체 텍스트입니다.
- `decorative` · `boolean | undefined` · 기본값 `false` — 장식용 이미지의 접근성 이름을 숨깁니다. 인접 텍스트로 같은 정보를 이미 제공할 때 사용합니다.
- `aspectRatio` · `number | "auto" | undefined` · 기본값 `1` — 이미지 영역의 가로/세로 비율입니다. 양수가 아니면 1로 표시합니다. "auto"면 불러온 이미지의 원래 비율로 높이가 정해지고, 불러오기 전에는 높이가 0이며 주소가 없거나 실패하면 정사각형 대체 표현을 그립니다.
- `fit` · `"cover" | "contain" | undefined` · 기본값 `"cover"` — cover는 영역을 채우며 일부를 자르고 contain은 전체 이미지를 유지합니다.
- `shape` · `"circle" | "square" | "rounded" | undefined` · 기본값 `"square"` — 이미지 모서리입니다. square(기본)는 각지게, rounded는 12px 둥글게, circle은 원으로 자릅니다. 목록 썸네일이나 갤러리에서 감싸는 요소 없이 모서리를 둥글게 할 때 씁니다.
- `fallback` · `ReactNode` — 주소가 없거나 불러오지 못했을 때 대신 그릴 내용입니다. 비우면 사진 아이콘입니다. 글자를 주면 사진 아이콘 아래 12px 캡션으로 좌우 12px 안쪽에 가운데 정렬하고, 이미지 폭이 120px보다 좁으면 아이콘만 남깁니다(이름은 alt로 읽음). 요소를 주면 그대로 가운데에 그립니다.
- `lazy` · `boolean | undefined` — 웹 이미지의 브라우저 지연 로딩을 사용합니다. Native는 같은 코드를 위해 받기만 하고, 그려질 때 불러옵니다.
- `onLoad` · `(() => void) | undefined` — 현재 이미지의 로드 완료를 알립니다.
- `onError` · `(() => void) | undefined` — 현재 이미지의 로드 실패를 알립니다.

## 상태 소유

- 이미지 주소가 바뀌면 로딩 상태를 새로 시작하고 이전 요청의 완료·실패를 무시합니다. 서버에서 그린 페이지처럼 화면에 붙기 전에 이미 받아진 이미지도 완료로 처리하고 onLoad를 한 번 부릅니다.
- 웹은 lazy 로딩을 지원합니다. Native는 lazy를 받기만 하고, source로 로컬 이미지 리소스를 받을 수 있습니다.
