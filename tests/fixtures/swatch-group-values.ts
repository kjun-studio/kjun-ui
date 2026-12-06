import type { SwatchOption } from '../../shared/package-runtime/swatch-group';

export const paletteOptions = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#14B8A6', '#3B82F6', '#6366F1', '#A855F7', '#EC4899', '#64748B']
  .map((color, index) => ({ value: `color-${index + 1}`, label: `색 ${index + 1}`, color }));

export const wrapOptions = paletteOptions.slice(0, 9);
export const emojiOptions: SwatchOption[] = [
  { value: 'emoji', label: '노트북 쓰는 사람', text: '👩🏻‍💻' },
  { value: 'star', label: '별', icon: 'star' },
  { value: 'letter', label: '한글', text: '나' },
];
export const noMatchOptions = [{ ...paletteOptions[0], disabled: true }, ...paletteOptions.slice(1, 3)];
export const allDisabledOptions = paletteOptions.slice(0, 2).map(option => ({ ...option, disabled: true }));
export const inkOptions: SwatchOption[] = [
  { value: 'light', label: '흰색 체크', color: 'var(--x)', ink: 'light' },
  { value: 'dark', label: '검은색 체크', color: 'var(--x)' },
];
export const inkBackground = '#224466';
export const longTextOptions = [{ value: 'long', label: '긴 글자', text: '가나다라' }];
export const customOption = { value: 'custom', label: '직접 고른 색', color: '#224466' };
export const customChangedColor = '#AA3366';
export const wrapWidth = 360;

export const groupLabels = {
  palette: '색 팔레트', wrap: '줄바꿈 색', emoji: '이모지와 아이콘', noMatch: '선택 없는 색',
  custom: '직접 고른 색 팔레트', disabled: '비활성 그룹', allDisabled: '모든 칸 비활성',
  ink: '체크 색', longText: '긴 글자 칸', uncontrolled: '기본 선택',
};
export const addLabel = '선택지 추가';
export const addPanelId = 'swatch-add-panel';
export const initialSwatchLog = { last: null as string | null, changes: 0, adds: 0 };
