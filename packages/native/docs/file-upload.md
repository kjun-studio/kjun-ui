# KjunFileUpload

파일을 고르는 영역, 파일 목록, 파일별 상태를 한 카드에 담습니다. 비어 있으면 넓은 선택 영역, 파일이 생기면 목록과 한 줄 추가 행으로 접힙니다. 업로드 자체는 앱이 합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/file-upload?platform=native
- 다른 이름: 파일 업로드, 파일 첨부, 첨부 파일, 끌어다 놓기, File upload, Dropzone
- 쓰임: 설정 폼

## 동작과 책임

완전 제어형입니다. 앱이 files(id·name·size·status·progress·error·previewUrl)를 넘기고 onSelect(accepted, rejected)로 받은 파일을 넣어 업로드합니다. accept·maxSize·maxFiles는 고를 때의 사전 검사이며 서버 검증을 대신하지 않습니다. 형식·크기·개수 순서로 걸러 남는 자리를 앞에서부터 채우고, 거부한 파일은 이유와 함께 추가 행 아래에 알립니다. 행의 ×는 onRemove, 실패한 행의 다시 시도는 onRetry이며, 서버에서도 지울지는 앱이 정합니다. 삭제 뒤 포커스는 다음 행, 이전 행, 추가 버튼 순으로 옮깁니다. 완료·실패로 바뀔 때만 화면 낭독기에 알립니다.

## 상태·크기

영역은 136px, 추가 행 56px, 파일 행은 64px(업로드 중 막대 포함 76px)입니다. 테두리 없이 채움 단계(secondary·hover·active)로 상태를 나타내고, 색은 상태 문구(완료 success·실패 danger)에만 씁니다. 파일 이름은 끝 4글자와 확장자를 남기고 가운데를 줄입니다. 크기·퍼센트는 숫자 글꼴입니다. 최대 개수에 닿으면 추가 행이 비활성으로 바뀌고, multiple=false면 추가 행 대신 행에 바꾸기 버튼을 둡니다. 실패 문구는 두 줄까지 보이고, 썸네일을 불러오지 못하면 확장자를 보입니다. size=compact는 빈 필드를 56px 한 줄로, trigger=button은 안내 줄 끝의 보조 버튼으로, layout=grid는 최소 72px 정사각형 타일과 추가 타일로 그립니다. FormGroup 오류가 있으면 선택 영역·추가 행이 danger-bg 면과 danger 아이콘으로 바뀌고 오류 상태로 읽힙니다. trigger=button에서 목록 아래 줄은 형식 안내와 버튼만 둡니다.

## 플랫폼 차이

웹은 카드 전체가 끌어다 놓기를 받습니다. 놓기 전에는 개수와 MIME 형식만 알 수 있어 크기 초과는 놓은 뒤에 알리고, accept에 확장자 규칙이 있으면 놓기 전에는 막지 않습니다. 카드 밖에 떨어진 파일은 앱이 처리합니다. Native는 끌어다 놓기가 없고 영역·추가 행이 onPick을 부릅니다. 파일 선택기는 앱이 연결하며 패키지는 선택 라이브러리에 의존하지 않습니다. Native는 RN Web에서만 확인했습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFileUpload, KjunFormGroup } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "files": []
  });
  function select(accepted) {
    setState(state => ({ ...state, files: [...state.files, ...accepted.map(file => ({ id: file.name + "-" + Date.now(), name: file.name, size: file.size, type: file.type, status: "done" }))] }));
  }
  function remove(id) {
    setState(state => ({ ...state, files: state.files.filter(file => file.id !== id) }));
  }
  function retry(id) {
    setState(state => ({ ...state, files: state.files.map(file => file.id === id ? { ...file, status: "done" } : file) }));
  }
  async function pick() {
    // Connect the app's picker, for example expo-document-picker.
    return [{ name: "영수증_12월.pdf", size: 245760, type: "application/pdf" }];
  }
  return (
    <View style={{
      "width": 360,
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"증빙 자료"} error={""}>
        <KjunFileUpload
          files={state.files}
          accept={".pdf,image/*,.xlsx"}
          maxSize={20971520}
          maxFiles={5}
          multiple={true}
          disabled={false}
          onSelect={select}
          onRemove={remove}
          onRetry={retry}
          onPick={pick} />
      </KjunFormGroup>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `files` · `KjunUploadFile[] | undefined` · 기본값 `[]` — 앱이 가진 파일 목록입니다. 각 항목은 id·name·size(바이트)·status(queued·uploading·done·error)와 선택적인 progress(0~100)·error(실패 문구)·previewUrl(썸네일)·type입니다. 비어 있으면 넓은 선택 영역을, 하나라도 있으면 목록과 추가 행을 그립니다.
- `accept` · `string | undefined` — <input accept>와 같은 규칙(.pdf, image/*, application/pdf)입니다. 고를 때의 사전 검사와 안내 문구의 형식 목록에 씁니다. 서버 검증을 대신하지 않습니다.
- `maxSize` · `number | undefined` — 파일 하나의 최대 크기(바이트)입니다. 넘는 파일은 놓거나 고른 뒤 거부하고 이유를 알립니다.
- `maxFiles` · `number | undefined` — 최대 개수입니다. files 길이와 비교해 남은 자리만큼 앞에서부터 받고, 다 차면 추가 행을 비활성으로 바꿉니다.
- `multiple` · `boolean | undefined` · 기본값 `true` — false면 파일 하나만 다룹니다. 추가 행 대신 행에 바꾸기 버튼을 두고, 새로 고른 파일을 onSelect로 넘겨 앱이 교체합니다. 기본값 true입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 고르기·끌어다 놓기와 행의 삭제·다시 시도를 막습니다.
- `hint` · `string | undefined` — 선택 영역 둘째 줄 문구입니다. 생략하면 accept·maxSize·maxFiles로 ‘PDF, 이미지 · 파일당 20MB · 5개까지’처럼 만듭니다.
- `size` · `KjunUploadSize | undefined` · 기본값 `"md"` — 빈 필드의 크기입니다. md(기본값)는 136px 높이의 넓은 선택 영역이고, compact는 파일이 있을 때의 추가 행과 같은 한 줄(56px, 카드 80px)입니다. 파일이 있으면 두 값의 모양이 같습니다.
- `trigger` · `KjunUploadTrigger | undefined` · 기본값 `"area"` — 고르는 방법입니다. area(기본값)는 선택 영역·추가 행 전체가 버튼입니다. button은 안내 문구 줄 끝에 ‘파일 선택’(파일이 있으면 형식 안내 줄 끝에 ‘파일 추가’) 보조 버튼을 두고 그 버튼만 누를 수 있습니다. 끌어다 놓기는 카드 어디에서나 그대로 받습니다(웹). 카드를 넓게 누르게 하기 어려운 화면(댓글·채팅 첨부)에 씁니다.
- `layout` · `KjunUploadLayout | undefined` · 기본값 `"list"` — 파일을 보여 주는 모양입니다. list(기본값)는 행 목록이고, grid는 사진 첨부용 정사각형 타일입니다. 타일은 최소 72px에서 폭에 맞춰 열 수를 정하고 8px 간격으로 놓으며, 마지막에 추가 타일(maxFiles가 있으면 n/최대 개수)을 둡니다. 올리는 중이면 타일 아래쪽에 막대를, 실패하면 타일을 실패 면으로 덮고 다시 시도 버튼을 둡니다. 삭제 ×는 오른쪽 위 24px 원입니다. 파일 이름과 상태는 화면 낭독기에 읽힙니다.
- `onPick` · `() => Promise<KjunPickedFile[] | null>` · 필수 — Native에서 앱의 파일 선택기를 엽니다.
- `onSelect` · `(accepted: KjunPickedFile[], rejected: KjunRejectedFile<KjunPickedFile>[]) => void` · 필수 — 고른 파일을 사전 검사한 결과를 알립니다.
- `onRemove` · `((id: string) => void) | undefined` — 행의 삭제를 요청합니다.
- `onRetry` · `((id: string) => void) | undefined` — 실패한 파일의 재시도를 요청합니다.
- `ariaLabel` · `string | undefined` — FormGroup 라벨이 없을 때 필드 묶음의 이름입니다.
- `style` · `StyleProp<ViewStyle>` — 루트 카드에 더할 스타일입니다.

## 상태 소유

- 완전 제어형입니다. 앱이 files(id·name·size·status·progress·error·previewUrl)를 넘기고 onSelect(accepted, rejected)로 받은 파일을 넣어 업로드합니다. accept·maxSize·maxFiles는 고를 때의 사전 검사이며 서버 검증을 대신하지 않습니다. 형식·크기·개수 순서로 걸러 남는 자리를 앞에서부터 채우고, 거부한 파일은 이유와 함께 추가 행 아래에 알립니다. 행의 ×는 onRemove, 실패한 행의 다시 시도는 onRetry이며, 서버에서도 지울지는 앱이 정합니다. 삭제 뒤 포커스는 다음 행, 이전 행, 추가 버튼 순으로 옮깁니다. 완료·실패로 바뀔 때만 화면 낭독기에 알립니다.
- 웹은 카드 전체가 끌어다 놓기를 받습니다. 놓기 전에는 개수와 MIME 형식만 알 수 있어 크기 초과는 놓은 뒤에 알리고, accept에 확장자 규칙이 있으면 놓기 전에는 막지 않습니다. 카드 밖에 떨어진 파일은 앱이 처리합니다. Native는 끌어다 놓기가 없고 영역·추가 행이 onPick을 부릅니다. 파일 선택기는 앱이 연결하며 패키지는 선택 라이브러리에 의존하지 않습니다. Native는 RN Web에서만 확인했습니다.

## 관련 타입

### KjunUploadFile

files의 항목입니다.

- `id` · `string` — 고유한 파일 id
- `name` · `string` — 파일 이름
- `size` · `number` — 바이트 크기
- `status` · `"queued" | "uploading" | "done" | "error"` — 업로드 상태
- `progress` · `number | undefined` — uploading일 때 0~100. 없으면 막대가 불확정으로 움직입니다.
- `error` · `string | undefined` — 실패 행에 보일 문구. 두 줄까지 보이고 넘치면 말줄임합니다.
- `previewUrl` · `string | undefined` — 이미지 썸네일 주소. 불러오지 못하면 확장자를 보입니다.
- `type` · `string | undefined` — MIME 형식
