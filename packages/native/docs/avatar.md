# KjunAvatar

사용자 이미지와 이름 기반 대체 표현을 제공합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/avatar?platform=native
- 다른 이름: 아바타, 프로필, 사용자 이미지
- 쓰임: 범용 목록

## 동작과 책임

이미지가 없거나 실패하면 사용자 fallback, 이름의 첫 글자, 기본 아이콘 순서로 표시합니다.

## 상태·크기

sm·md·lg와 원형·사각 형태를 지원합니다. 선택·로딩 조절기는 없습니다.

## 플랫폼 차이

Native는 source로 로컬 리소스도 받습니다. 접근성 이름은 전체 이름을 유지합니다.

## 기본 사용법

```jsx
import { KjunAvatar } from "@kjun-ui/native";

export default function Example() {
  return (
    <KjunAvatar name={"김하늘"} size={"md"} shape={"circle"} decorative={false} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `src` · `string | undefined` — 로드할 이미지 URL 또는 data URL입니다. 변경하면 새 요청으로 처리합니다.
- `source` · `ImageSourcePropType | undefined` — Native 이미지 리소스입니다. 제공하면 src보다 우선하며 require로 가져온 로컬 리소스도 받습니다.
- `name` · `string | undefined` · 기본값 `""` — 프로필의 전체 이름입니다. 이미지 실패 시 첫 글자를 표시하되 접근성 이름은 전체를 유지합니다.
- `alt` · `string | undefined` — 이미지의 내용을 설명하는 전체 대체 텍스트입니다.
- `decorative` · `boolean | undefined` · 기본값 `false` — 장식용 이미지의 접근성 이름을 숨깁니다. 인접 텍스트로 같은 정보를 이미 제공할 때 사용합니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `"md"` — 공개된 크기 중 하나를 선택합니다. Native 상호작용 영역은 최소 터치 크기를 확보합니다.
- `shape` · `"circle" | "square" | undefined` · 기본값 `"circle"` — 프로필을 원형 또는 모서리가 둥근 사각형으로 표시합니다.
- `color` · `ColorValue | undefined` — 이니셜·대체 아이콘 뒤 바탕색입니다. 웹은 CSS 색 문자열(var(--kjun-...) 권장), Native는 ColorValue를 받습니다. 생략하면 secondary 역할입니다. 이미지가 보이면 가려집니다.
- `textColor` · `ColorValue | undefined` — 이니셜과 대체 아이콘의 색입니다. 웹은 CSS 색 문자열, Native는 ColorValue를 받습니다. 생략하면 textSecondary 역할입니다.
- `fallback` · `ReactNode` — 이미지가 없거나 실패했을 때 표시할 콘텐츠입니다.
- `onLoad` · `(() => void) | undefined` — 현재 이미지의 로드 완료를 알립니다.
- `onError` · `(() => void) | undefined` — 현재 이미지의 로드 실패를 알립니다.

## 상태 소유

- 이미지가 없거나 실패하면 사용자 fallback, 이름의 첫 글자, 기본 아이콘 순서로 표시합니다.
- Native는 source로 로컬 리소스도 받습니다. 접근성 이름은 전체 이름을 유지합니다.
