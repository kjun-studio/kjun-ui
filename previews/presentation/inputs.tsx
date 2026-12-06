import * as K from '@kjun-ui/react';
import { swatchColors } from '../../shared/swatch-examples';
import { row, stack, field, input, options, noop } from './common';
export function inputs(name: string) {
  switch (name) {
    case 'KjunInput': return stack(<>{field(input())}{field(<K.KjunInput value="" placeholder="예: 장기 보유 자산" onValueChange={noop} />, '새 목록')}</>);
    case 'KjunFormGroup': return <K.KjunFormGroup label="목록 이름" hint="동료가 구분할 수 있는 이름을 입력하세요." required>{input()}</K.KjunFormGroup>;
    case 'KjunFormActions': return <K.KjunFormActions size="lg" confirmText="변경 사항 저장" cancelText="취소" />;
    case 'KjunTextarea': return field(<K.KjunTextarea value="함께 검토할 자산을 모아두는 목록입니다." onValueChange={noop} rows={3} />, '목록 설명');
    case 'KjunCheckbox': return stack(<><K.KjunCheckbox value label="활동 알림 받기" /><K.KjunCheckbox value={false} label="이메일로도 받기" /><K.KjunCheckbox value disabled label="필수 알림" /></>);
    case 'KjunSwitch': return stack(<><K.KjunSwitch value label="활동 알림" /><K.KjunSwitch value={false} label="이메일 알림" /><K.KjunSwitch value disabled label="보안 알림" /></>);
    case 'KjunRadio': return row(<><K.KjunRadio value="team" val="private" label="나만 보기" name="visibility" /><K.KjunRadio value="team" val="team" label="팀에 공개" name="visibility" /></>);
    case 'KjunRadioGroup': return <K.KjunRadioGroup value="team" options={options} direction="vertical" ariaLabel="공개 범위" />;
    case 'KjunSelect': return field(<K.KjunSelect value="team" options={options} onValueChange={noop} ariaLabel="공개 범위" />, '공개 범위');
    case 'KjunCombobox': return field(<K.KjunCombobox value="team" options={options} onValueChange={noop} ariaLabel="공개 범위 검색" />, '공개 범위');
    case 'KjunSearchInput': return field(<K.KjunSearchInput value="" placeholder="이름이나 종목 코드" loadOptions={async () => []} onValueChange={noop} ariaLabel="자산 검색" />, '자산 검색');
    case 'KjunDatePicker': return field(<K.KjunDatePicker value="2026-09-14" onValueChange={noop} ariaLabel="시작일" />, '시작일');
    case 'KjunDateRangePicker': return field(<K.KjunDateRangePicker value={{ start: '2026-09-08', end: '2026-09-16' }} onValueChange={noop} ariaLabel="사용 기간" />, '사용 기간');
    case 'KjunTimePicker': return field(<K.KjunTimePicker value="09:30" onValueChange={noop} ariaLabel="알림 시각" />, '알림 시각');
    case 'KjunColorPicker': return field(<K.KjunColorPicker value="#3B82F6" onValueChange={noop} swatches={['#EF4444', '#F97316', '#22C55E', '#3B82F6', '#8B5CF6']} clearable ariaLabel="라벨 색" />, '라벨 색');
    case 'KjunSwatchGroup': return <K.KjunSwatchGroup ariaLabel="아바타 배경색" options={swatchColors} value={swatchColors[0].value} columns={5} />;
    case 'KjunFileUpload': return field(<K.KjunFileUpload files={[{ id: 'b', name: '매장_외관_사진.jpg', size: 4404019, status: 'uploading', progress: 64 }]} accept=".pdf,image/*" maxSize={20971520} maxFiles={5} onSelect={noop} onRemove={noop} />, '증빙 자료');
    case 'KjunQuantityStepper': return field(<K.KjunQuantityStepper value={5} min={1} max={20} onValueChange={noop} ariaLabel="요청 수량" />, '요청 수량');
    case 'KjunNumberInput': return field(<K.KjunNumberInput value="1250000" format="amount" suffix="원" readingAid onValueChange={noop} ariaLabel="보낼 금액" />, '보낼 금액');
    case 'KjunSlider': return <K.KjunSlider value={65} label="알림 음량" onValueChange={noop} />;
    case 'KjunRangeSlider': return <K.KjunRangeSlider value={[20, 80]} label="알림 범위" onValueChange={noop} />;
  }
}
