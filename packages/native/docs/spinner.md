# KjunSpinner

작업이 진행 중임을 표시합니다. 완료 여부는 프로젝트가 결정합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/spinner?platform=native
- 다른 이름: 스피너, 로딩
- 쓰임: 데이터 갱신, 로딩 표시

## 동작과 책임

진행 중임을 나타내는 표시입니다. text로 작업 맥락을 제공하고 요청 시작·완료 시 표시 여부는 소비자가 결정합니다.

## 상태·크기

xs~md는 문구를 옆에, lg·xl은 문구를 아래에 둡니다. 동작 줄이기 설정에서는 회전 대신 제자리에서 흐려졌다 진해집니다. 네트워크 요청 상태는 프로젝트에서 연결합니다.

## 플랫폼 차이

세 플랫폼 모두 size·text를 사용하고, 웹은 role="status", Native는 role="status"와 polite 라이브 영역으로 알립니다. Button·Fab·List·Switch·Toast의 로딩도 같은 고리 모양을 씁니다.

## 기본 사용법

```jsx
import { KjunSpinner } from "@kjun-ui/native";

export default function Example() {
  return (
    <KjunSpinner size={"md"} text={"조회 중"} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `size` · `DisplaySize | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `text` · `string | undefined` — 표시할 문구입니다.
