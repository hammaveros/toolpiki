'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface RadiusValues {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

type Unit = 'px' | '%';

const MAX_RADIUS: Record<Unit, number> = { px: 150, '%': 50 };

const clampRadius = (value: number, unit: Unit) =>
  Math.min(MAX_RADIUS[unit], Math.max(0, Number.isFinite(value) ? Math.round(value) : 0));

const clampAll = (values: RadiusValues, unit: Unit): RadiusValues => ({
  topLeft: clampRadius(values.topLeft, unit),
  topRight: clampRadius(values.topRight, unit),
  bottomRight: clampRadius(values.bottomRight, unit),
  bottomLeft: clampRadius(values.bottomLeft, unit),
});

interface Preset {
  name: string;
  values: RadiusValues;
  /** Values used in % mode (falls back to `values`, clamped) */
  pctValues?: RadiusValues;
}

const presets: Preset[] = [
  { name: '없음', values: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 } },
  { name: '작게', values: { topLeft: 4, topRight: 4, bottomRight: 4, bottomLeft: 4 } },
  { name: '중간', values: { topLeft: 12, topRight: 12, bottomRight: 12, bottomLeft: 12 } },
  { name: '크게', values: { topLeft: 24, topRight: 24, bottomRight: 24, bottomLeft: 24 } },
  { name: '완전', values: { topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50 } },
  { name: '알약', values: { topLeft: 150, topRight: 150, bottomRight: 150, bottomLeft: 150 }, pctValues: { topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50 } },
  { name: '드롭', values: { topLeft: 50, topRight: 50, bottomRight: 0, bottomLeft: 50 } },
  { name: '리프', values: { topLeft: 50, topRight: 0, bottomRight: 50, bottomLeft: 0 } },
];

export function BorderRadiusGenerator() {
  const [radius, setRadius] = useState<RadiusValues>({
    topLeft: 12, topRight: 12, bottomRight: 12, bottomLeft: 12
  });
  const [linked, setLinked] = useState(true);
  const [unit, setUnit] = useState<Unit>('px');
  const [boxWidth, setBoxWidth] = useState(200);
  const [boxHeight, setBoxHeight] = useState(150);
  const [bgColor, setBgColor] = useState('#3b82f6');

  const cssValue = useMemo(() => {
    const { topLeft, topRight, bottomRight, bottomLeft } = radius;
    const u = unit;

    if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
      return `${topLeft}${u}`;
    }
    if (topLeft === bottomRight && topRight === bottomLeft) {
      return `${topLeft}${u} ${topRight}${u}`;
    }
    if (topRight === bottomLeft) {
      return `${topLeft}${u} ${topRight}${u} ${bottomRight}${u}`;
    }
    return `${topLeft}${u} ${topRight}${u} ${bottomRight}${u} ${bottomLeft}${u}`;
  }, [radius, unit]);

  const maxRadius = MAX_RADIUS[unit];

  const updateRadius = (key: keyof RadiusValues, rawValue: number) => {
    const value = clampRadius(rawValue, unit);
    if (linked) {
      setRadius({ topLeft: value, topRight: value, bottomRight: value, bottomLeft: value });
    } else {
      setRadius(prev => ({ ...prev, [key]: value }));
    }
  };

  const applyPreset = (preset: Preset) => {
    const source = unit === '%' ? preset.pctValues ?? preset.values : preset.values;
    setRadius(clampAll(source, unit));
  };

  const changeUnit = (nextUnit: Unit) => {
    setUnit(nextUnit);
    setRadius(prev => clampAll(prev, nextUnit));
  };

  const copyCode = `border-radius: ${cssValue};`;

  return (
    <div className="space-y-6">
      {/* 프리셋 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">프리셋</h3>
        <div className="flex flex-wrap gap-2">
          {presets.map(preset => (
            <Button
              key={preset.name}
              variant="secondary"
              size="sm"
              onClick={() => applyPreset(preset)}
            >
              {preset.name}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 미리보기 */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">미리보기</h3>
          <div className="flex items-center justify-center min-h-[300px] bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div
              style={{
                width: boxWidth,
                height: boxHeight,
                backgroundColor: bgColor,
                borderRadius: `${radius.topLeft}${unit} ${radius.topRight}${unit} ${radius.bottomRight}${unit} ${radius.bottomLeft}${unit}`,
                transition: 'all 0.2s ease',
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">너비</label>
              <input
                type="range"
                min={50}
                max={300}
                value={boxWidth}
                onChange={(e) => setBoxWidth(Number(e.target.value))}
                className="w-full mt-1"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{boxWidth}px</span>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">높이</label>
              <input
                type="range"
                min={50}
                max={300}
                value={boxHeight}
                onChange={(e) => setBoxHeight(Number(e.target.value))}
                className="w-full mt-1"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{boxHeight}px</span>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">배경색</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* 설정 */}
        <Card variant="bordered" className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">모서리 설정</h3>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={linked}
                  onChange={(e) => setLinked(e.target.checked)}
                  className="w-4 h-4"
                />
                연결
              </label>
              <select
                value={unit}
                onChange={(e) => changeUnit(e.target.value as Unit)}
                className="px-2 py-1 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="px">px</option>
                <option value="%">%</option>
              </select>
            </div>
          </div>

          {/* 시각적 모서리 컨트롤 */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            <div
              className="absolute inset-0 border-2 border-dashed border-gray-300 dark:border-gray-600"
              style={{
                borderRadius: `${radius.topLeft}${unit} ${radius.topRight}${unit} ${radius.bottomRight}${unit} ${radius.bottomLeft}${unit}`,
              }}
            />
            {/* 좌상단 */}
            <div className="absolute -top-1 -left-1 flex flex-col items-start">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.topLeft}
                onChange={(e) => updateRadius('topLeft', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* 우상단 */}
            <div className="absolute -top-1 -right-1 flex flex-col items-end">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.topRight}
                onChange={(e) => updateRadius('topRight', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* 우하단 */}
            <div className="absolute -bottom-1 -right-1 flex flex-col items-end">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.bottomRight}
                onChange={(e) => updateRadius('bottomRight', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* 좌하단 */}
            <div className="absolute -bottom-1 -left-1 flex flex-col items-start">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.bottomLeft}
                onChange={(e) => updateRadius('bottomLeft', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
          </div>

          {/* 슬라이더 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">좌상단</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.topLeft}
                onChange={(e) => updateRadius('topLeft', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">우상단</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.topRight}
                onChange={(e) => updateRadius('topRight', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">좌하단</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.bottomLeft}
                onChange={(e) => updateRadius('bottomLeft', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">우하단</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.bottomRight}
                onChange={(e) => updateRadius('bottomRight', Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* CSS 코드 */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">CSS 코드</h3>
          <CopyButton text={copyCode} />
        </div>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono overflow-x-auto">
          {copyCode}
        </pre>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Border Radius 생성기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Border Radius 생성기는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">border-radius</code> 속성을 시각적으로 편집하는 도구입니다.</strong>{' '}
          네 모서리를 <strong>개별</strong> 또는 <strong>연결</strong>해서 조절할 수 있으며, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">px</code>와 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">%</code> 단위를 지원합니다.
          알약, 드롭, 리프 등 <strong>프리셋</strong>으로 특수 모양을 빠르게 만들 수 있고, 실시간 미리보기로 결과를 즉시 확인합니다.
          버튼, 카드, 아바타, 뱃지 등 다양한 UI 요소의 모서리 스타일링에 활용할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 디자인 팁</p>
          <p className="text-purple-800 dark:text-purple-300">
            디자인 시스템에서는 <strong>4px 배수</strong>(4, 8, 12, 16…)로 라운드 토큰을 정의하면 컴포넌트 간 일관성이 자연스럽게 맞춰집니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 border-radius 속성 이해
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">표기법</th>
                <th className="text-left py-2 px-2">적용 순서</th>
                <th className="text-left py-2 px-2">예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1개 값</td><td>모든 모서리 동일</td><td>border-radius: 12px;</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2개 값</td><td>좌상+우하 / 우상+좌하</td><td>border-radius: 12px 0;</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3개 값</td><td>좌상 / 우상+좌하 / 우하</td><td>border-radius: 12px 8px 0;</td></tr>
              <tr><td className="py-2 px-2 font-medium">4개 값</td><td>좌상 / 우상 / 우하 / 좌하</td><td>border-radius: 12px 8px 4px 0;</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 모서리 디자인 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>완전한 원</strong>: 정사각형 요소에 50% 적용 (또는 너비의 절반 px)</li>
          <li><strong>알약 모양</strong>: 높이의 절반 이상 적용 (예: 9999px)</li>
          <li><strong>일관성</strong>: 디자인 시스템에서 4px 배수 사용 (4, 8, 12, 16...)</li>
          <li><strong>접근성</strong>: 클릭 영역이 너무 작아지지 않도록 주의</li>
          <li><strong>반응형</strong>: 모바일에서는 더 작은 radius 권장</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>프리셋으로 시작</strong>: 없음·작게(4)·중간(12)·크게(24)·완전(50)·알약(px 150 / % 50)·드롭·리프 중 원하는 모양에 가까운 프리셋을 누르면 네 모서리 값이 한 번에 채워집니다.</li>
          <li><strong>단위 선택</strong>: 오른쪽 위 드롭다운에서 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">px</code> 또는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">%</code>를 고릅니다. 입력 범위는 px일 때 0~150, %일 때 0~50입니다.</li>
          <li><strong>연결 여부 결정</strong>: &apos;연결&apos;을 체크하면 어느 모서리를 움직여도 네 모서리가 같은 값으로 바뀌고, 체크를 해제하면 좌상단·우상단·우하단·좌하단을 따로 조절할 수 있습니다.</li>
          <li><strong>값 조절</strong>: 점선 상자 네 귀퉁이의 숫자 칸에 직접 입력하거나 아래 슬라이더를 드래그합니다. 점선 상자와 미리보기에 바로 반영됩니다.</li>
          <li><strong>실제 크기로 확인</strong>: 미리보기 아래에서 너비·높이(50~300px)와 배경색을 바꿔, 버튼처럼 납작한 요소나 정사각형 아바타 등 실제 쓰일 비율에서 모양을 점검합니다.</li>
          <li><strong>코드 복사</strong>: CSS 코드 영역의 복사 버튼으로 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">border-radius</code> 한 줄을 복사해 스타일시트에 붙여넣습니다. 미리보기용 너비·높이·배경색은 코드에 포함되지 않습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 둥근 모서리가 그려지는 원리
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          border-radius의 각 값은 모서리에 들어가는 원(또는 타원)의 반지름입니다. 예를 들어 12px이면 반지름 12px짜리 원의 1/4 호가 모서리를 대신합니다.
          % 단위는 가로 반지름은 요소의 너비, 세로 반지름은 요소의 높이를 기준으로 계산되기 때문에, 직사각형에 %를 쓰면 가로·세로 반지름이 달라져 모서리가 타원 모양으로 휘어집니다.
          반면 px은 요소 크기와 상관없이 항상 같은 곡률을 유지하므로, 크기가 바뀌는 카드나 버튼에 일정한 둥글기를 주고 싶을 때 더 예측하기 쉽습니다.
        </p>
        <p className="text-sm leading-relaxed">
          알약 모양에 9999px처럼 아주 큰 값을 쓰는 이유도 이 원리와 관련 있습니다. 반지름이 변 길이를 넘으면 브라우저가 모든 모서리를 같은 비율로 줄여 맞추기 때문에, 결과적으로 짧은 변의 절반이 반지름이 되어 양 끝이 완전한 반원이 됩니다.
          이 도구의 &apos;알약&apos; 프리셋(150px)도 높이가 300px 이하인 요소에서는 같은 효과를 냅니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 실제 활용 사례
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">UI 요소</th>
                <th className="text-left py-2 px-2">자주 쓰는 값</th>
                <th className="text-left py-2 px-2">설명</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">입력창·작은 버튼</td><td className="py-2 px-2">4~8px</td><td className="py-2 px-2">각진 느낌을 줄이면서 단정한 인상 유지</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">카드·모달</td><td className="py-2 px-2">12~24px</td><td className="py-2 px-2">면적이 큰 요소일수록 조금 더 큰 값이 자연스러움</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">태그·뱃지·칩</td><td className="py-2 px-2">9999px</td><td className="py-2 px-2">양 끝이 반원인 알약 모양</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">프로필 아바타</td><td className="py-2 px-2">50%</td><td className="py-2 px-2">정사각형 이미지를 원형으로 표시</td></tr>
              <tr><td className="py-2 px-2 font-medium">말풍선</td><td className="py-2 px-2">한 모서리만 0</td><td className="py-2 px-2">꼬리 쪽 모서리를 각지게 남겨 방향성 표현 (드롭 프리셋과 유사)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          위 값은 많이 쓰이는 관례일 뿐 정답은 아닙니다. 서비스의 전체 톤에 맞춰 몇 가지 값을 정해 두고 반복해서 쓰는 것이 일관성 면에서 더 중요합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>코드 축약</strong>: 생성되는 코드는 값 패턴에 따라 자동으로 1~4개 값으로 줄여 표시됩니다. 위 표기법 표의 순서를 참고하면 축약된 코드도 쉽게 읽을 수 있습니다.</li>
          <li><strong>단위 혼합 불가</strong>: 이 도구는 네 모서리에 같은 단위만 적용합니다. 일부는 px, 일부는 %처럼 섞어야 한다면 복사한 코드를 직접 수정해야 합니다.</li>
          <li><strong>타원 문법 미지원</strong>: 가로/세로 반지름을 따로 주는 슬래시(/) 문법은 편집기에서 만들 수 없으니 필요하면 코드에 직접 추가하세요.</li>
          <li><strong>프리셋은 현재 단위에 맞춰 적용</strong>: 프리셋은 단위를 바꾸지 않고 현재 단위의 범위(px 0~150, % 0~50) 안으로 값을 맞춥니다. 예를 들어 % 단위에서 &apos;알약&apos;은 50%가 됩니다. 단위를 바꿀 때도 범위를 넘는 값은 최대값으로 조정됩니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'px와 % 단위의 차이는?',
            answer: 'px는 절대값으로 요소 크기와 무관합니다. %는 요소 크기에 비례하여 계산됩니다. 50%를 적용하면 정사각형은 원이 되고, 직사각형은 타원이 됩니다.',
          },
          {
            question: '모서리가 겹치면 어떻게 되나요?',
            answer: '인접한 모서리의 radius 합이 해당 변의 길이를 초과하면 브라우저가 자동으로 비율을 조정합니다. 의도치 않은 결과가 나올 수 있으니 주의하세요.',
          },
          {
            question: '타원형 모서리는 어떻게 만드나요?',
            answer: 'border-radius에 슬래시(/)를 사용하면 수평/수직 radius를 다르게 지정할 수 있습니다. 예: border-radius: 50% / 25%; 는 타원형 모서리를 만듭니다.',
          },
          {
            question: '부모에 border-radius를 줬는데 안쪽 이미지가 모서리 밖으로 삐져나와요.',
            answer: 'border-radius는 해당 요소 자신의 배경과 테두리만 둥글게 만듭니다. 자식 요소까지 모서리 모양으로 잘라내려면 부모에 overflow: hidden을 함께 지정하거나, 자식 이미지에도 같은 radius를 주면 됩니다.',
          },
          {
            question: 'Tailwind CSS에서는 어떻게 쓰나요?',
            answer: 'Tailwind의 rounded 계열 클래스를 쓰면 됩니다. 기본 설정 기준 rounded-md는 6px, rounded-lg는 8px, rounded-xl은 12px, rounded-full은 9999px입니다. 이 도구에서 만든 값이 기본 클래스와 맞지 않으면 rounded-[10px]처럼 임의 값 문법을 사용할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
