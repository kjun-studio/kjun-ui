import { UsageBuilder, literal, type UsageInput } from './builder';

export function generate(input: UsageInput) {
  const b = new UsageBuilder(input), s = input.settings;
  b.feedback = true;
  const feedback = 'feedback';
  const buttons: string[] = [];
  if (['전체', 'Toast'].includes(String(s.service))) buttons.push(b.button('Toast 표시', b.handler('showToast', '',
    `${feedback}.toast.${s.tone === 'danger' ? 'error' : s.tone}(${literal(s.message)}, ${literal({ title: s.title, duration: s.duration, closable: s.closable, ...(s.toastIcon === '없음' ? { icon: false } : s.toastIcon && s.toastIcon !== '기본' ? { icon: s.toastIcon } : {}) })});`)));
  const options = (kind: 'confirm' | 'prompt') => Object.entries({ title: s[kind + 'Title'], message: s[kind + 'Message'], confirmText: s.confirmText, cancelText: s.cancelText, type: s.tone })
    .map(([key, value]) => `    ${key}: ${literal(value)},`).join('\n');
  if (['전체', 'Confirm'].includes(String(s.service))) buttons.push(b.button('Confirm 요청', b.handler('requestConfirm', '',
    `// onConfirm이 실패하면 창에 오류가 남고, 결과는 true(확인) 또는 false(취소)로만 끝납니다.\nconst confirmed = await ${feedback}.confirm({\n${options('confirm')}\n    onConfirm: async () => {\n${s.confirmAction !== '즉시 완료' ? '      await new Promise(resolve => setTimeout(resolve, 600));\n' : ''}${s.confirmAction === '비동기 실패' ? '      throw Error("저장에 실패했습니다");\n' : '      // 저장 요청을 연결하는 위치입니다.\n'}    },\n});\n${b.result('String(confirmed)')}`, true)));
  if (['전체', 'Prompt'].includes(String(s.service))) buttons.push(b.button('Prompt 요청', b.handler('requestPrompt', '',
    `const result = await ${feedback}.prompt({\n${options('prompt')}\n    initialValue: ${literal(s.initialValue)},\n    label: "목록 이름",\n    maxLength: 20,\n${s.tone === 'danger' ? '    // 정확한 이름을 입력해야 확인 버튼이 켜집니다.\n    requiredValue: "주말 장보기",\n' : ''}    validator: ${s.validate ? 'value => value.trim().length > 1 || "두 글자 이상 입력하세요."' : 'undefined'},\n});\n${b.result('String(result)')}`, true)));
  if (['전체', 'Alert'].includes(String(s.service))) buttons.push(b.button('Alert 요청', b.handler('requestAlert', '',
    `await ${feedback}.alert({\n${Object.entries({ title: s.alertTitle, message: s.alertMessage, confirmText: s.confirmText, type: s.tone }).map(([key, value]) => `    ${key}: ${literal(value)},`).join('\n')}\n});\n${b.result('"확인함"')}`, true)));
  return b.finish(b.group(buttons));
}
