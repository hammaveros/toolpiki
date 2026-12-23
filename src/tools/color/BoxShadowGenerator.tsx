'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

// #RGB / #RRGGBB (with or without '#', case-insensitive) -> '#RRGGBB', or null if invalid
const normalizeHex = (input: string): string | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h}`;
};

interface Shadow {
  id: number;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

const presets = [
  { name: '기본', shadows: [{ offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false }] },
  { name: '소프트', shadows: [{ offsetX: 0, offsetY: 10, blur: 40, spread: 0, color: '#000000', opacity: 10, inset: false }] },
  { name: '하드', shadows: [{ offsetX: 8, offsetY: 8, blur: 0, spread: 0, color: '#000000', opacity: 30, inset: false }] },
  { name: '네온', shadows: [{ offsetX: 0, offsetY: 0, blur: 20, spread: 5, color: '#00ff88', opacity: 80, inset: false }] },
  { name: '인셋', shadows: [{ offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 30, inset: true }] },
  { name: '레이어드', shadows: [
    { offsetX: 0, offsetY: 4, blur: 6, spread: -1, color: '#000000', opacity: 10, inset: false },
    { offsetX: 0, offsetY: 10, blur: 15, spread: -3, color: '#000000', opacity: 10, inset: false },
    { offsetX: 0, offsetY: 20, blur: 25, spread: -5, color: '#000000', opacity: 10, inset: false },
  ]},
];

let shadowIdCounter = 1;

export function BoxShadowGenerator() {
  const [shadows, setShadows] = useState<Shadow[]>([
    { id: shadowIdCounter++, offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false }
  ]);
  const [bgColor, setBgColor] = useState('#f3f4f6');
  const [boxColor, setBoxColor] = useState('#ffffff');
  const [boxSize, setBoxSize] = useState(150);
  const [borderRadius, setBorderRadius] = useState(12);

  const cssValue = useMemo(() => {
    return shadows.map(s => {
      const hex = normalizeHex(s.color) ?? '#000000';
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const a = s.opacity / 100;
      return `${s.inset ? 'inset ' : ''}${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.spread}px rgba(${r}, ${g}, ${b}, ${a})`;
    }).join(', ');
  }, [shadows]);

  const updateShadow = (id: number, key: keyof Shadow, value: number | string | boolean) => {
    setShadows(prev => prev.map(s => s.id === id ? { ...s, [key]: value } : s));
  };

  const addShadow = () => {
    setShadows(prev => [...prev, {
      id: shadowIdCounter++,
      offsetX: 0, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false
    }]);
  };

  const removeShadow = (id: number) => {
    if (shadows.length > 1) {
      setShadows(prev => prev.filter(s => s.id !== id));
    }
  };

  const applyPreset = (preset: typeof presets[0]) => {
    setShadows(preset.shadows.map(s => ({ ...s, id: shadowIdCounter++ })));
  };

  const copyCode = `box-shadow: ${cssValue};`;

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
          <div
            className="flex items-center justify-center min-h-[300px] rounded-lg transition-colors"
            style={{ backgroundColor: normalizeHex(bgColor) ?? bgColor }}
          >
            <div
              style={{
                width: boxSize,
                height: boxSize,
                backgroundColor: normalizeHex(boxColor) ?? boxColor,
                borderRadius: borderRadius,
                boxShadow: cssValue,
                transition: 'all 0.2s ease',
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">배경색</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={normalizeHex(bgColor) ?? '#000000'}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">박스색</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={normalizeHex(boxColor) ?? '#000000'}
                  onChange={(e) => setBoxColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={boxColor}
                  onChange={(e) => setBoxColor(e.target.value)}
                  className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">크기</label>
              <input
                type="range"
                min={50}
                max={250}
                value={boxSize}
                onChange={(e) => setBoxSize(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">모서리</label>
              <input
                type="range"
                min={0}
                max={75}
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
          </div>
        </Card>

        {/* 그림자 설정 */}
        <div className="space-y-4">
          {shadows.map((shadow, idx) => (
            <Card key={shadow.id} variant="bordered" className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  그림자 {idx + 1}
                </h3>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={shadow.inset}
                      onChange={(e) => updateShadow(shadow.id, 'inset', e.target.checked)}
                      className="w-4 h-4"
                    />
                    Inset
                  </label>
                  {shadows.length > 1 && (
                    <button
                      onClick={() => removeShadow(shadow.id)}
                      className="text-red-500 hover:text-red-600 text-sm"
                    >
                      삭제
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">X 오프셋</label>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={shadow.offsetX}
                    onChange={(e) => updateShadow(shadow.id, 'offsetX', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.offsetX}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Y 오프셋</label>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={shadow.offsetY}
                    onChange={(e) => updateShadow(shadow.id, 'offsetY', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.offsetY}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">흐림</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={shadow.blur}
                    onChange={(e) => updateShadow(shadow.id, 'blur', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.blur}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">확산</label>
                  <input
                    type="range"
                    min={-20}
                    max={50}
                    value={shadow.spread}
                    onChange={(e) => updateShadow(shadow.id, 'spread', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.spread}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">투명도</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={shadow.opacity}
                    onChange={(e) => updateShadow(shadow.id, 'opacity', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.opacity}%</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">색상</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={normalizeHex(shadow.color) ?? '#000000'}
                      onChange={(e) => updateShadow(shadow.id, 'color', e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={shadow.color}
                      onChange={(e) => updateShadow(shadow.id, 'color', e.target.value)}
                      className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
          <Button variant="secondary" onClick={addShadow} className="w-full">
            + 그림자 추가
          </Button>
        </div>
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
          🎨 Box Shadow 생성기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Box Shadow 생성기는 CSS <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">box-shadow</code> 속성을 시각적으로 편집하고 실시간 미리보기를 제공하는 도구입니다.</strong>{' '}
          <strong>X/Y 오프셋</strong>, <strong>흐림</strong>, <strong>확산</strong>, 색상, 투명도를 슬라이더로 조절하며 여러 그림자를 <strong>레이어링</strong>할 수 있습니다.
          소프트 그림자, 하드 그림자, 네온 효과, 인셋 등 다양한 프리셋으로 빠르게 시작하고 커스터마이즈할 수 있습니다.
          생성된 CSS 코드는 복사 버튼으로 바로 가져갈 수 있어 개발 워크플로우에 즉시 적용 가능합니다.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 디자인 팁</p>
          <p className="text-purple-800 dark:text-purple-300">
            <strong>가까운 그림자</strong>(작고 진함)와 <strong>먼 그림자</strong>(크고 흐림)를 함께 레이어링하면 평면적인 느낌이 사라지고 자연스러운 깊이감이 살아납니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>프리셋 선택</strong>: 기본, 소프트, 하드, 네온, 인셋, 레이어드 중 원하는 느낌과 가장 가까운 것을 눌러 출발점을 잡습니다. 프리셋을 누르면 현재 그림자 목록이 프리셋 값으로 바뀝니다.</li>
          <li><strong>값 조절</strong>: 각 그림자 카드에서 X/Y 오프셋(-50~50px), 흐림(0~100px), 확산(-20~50px), 투명도(0~100%)를 슬라이더로 움직이고 색상을 고릅니다.</li>
          <li><strong>그림자 추가·삭제</strong>: &apos;+ 그림자 추가&apos; 버튼으로 레이어를 늘리고, 필요 없는 레이어는 삭제합니다. 그림자는 최소 1개가 유지됩니다.</li>
          <li><strong>안쪽 그림자</strong>: Inset 체크박스를 켜면 해당 레이어만 요소 안쪽에 그려집니다.</li>
          <li><strong>미리보기 환경 맞추기</strong>: 배경색, 박스색, 크기(50~250px), 모서리 둥글기(0~75px)를 실제 화면과 비슷하게 맞춰 확인합니다.</li>
          <li><strong>코드 복사</strong>: 하단의 CSS 코드 영역에서 복사 버튼을 눌러 스타일시트에 붙여 넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 box-shadow 문법과 동작 원리
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          box-shadow 값은 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">[inset] X오프셋 Y오프셋 흐림 확산 색상</code> 순서로 작성하며, 여러 그림자는 쉼표로 구분합니다.
          이 도구는 색상과 투명도를 합쳐 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">rgba()</code> 형식으로 출력합니다. 예를 들어 레이어드 프리셋은 아래와 같은 코드가 됩니다.
        </p>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-mono overflow-x-auto mb-3">
{`box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1),
            0px 10px 15px -3px rgba(0, 0, 0, 0.1),
            0px 20px 25px -5px rgba(0, 0, 0, 0.1);`}
        </pre>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>쌓이는 순서</strong>: 쉼표로 나열한 그림자 중 먼저 적은 것이 가장 위에 그려집니다. 이 도구에서는 &apos;그림자 1&apos;이 맨 위 레이어입니다.</li>
          <li><strong>레이아웃에 영향 없음</strong>: 그림자는 요소의 크기나 주변 요소 배치를 바꾸지 않습니다. 대신 부모에 overflow: hidden이 있으면 바깥 그림자가 잘릴 수 있습니다.</li>
          <li><strong>모서리 반영</strong>: 그림자는 요소의 border-radius를 그대로 따라갑니다. 미리보기의 모서리 슬라이더로 둥근 카드에서의 모양을 확인할 수 있습니다.</li>
          <li><strong>흐림은 음수 불가</strong>: blur는 0 이상만 허용되고, 0이면 경계가 선명한 하드 그림자가 됩니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 그림자 속성 가이드
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">속성</th>
                <th className="text-left py-2 px-2">설명</th>
                <th className="text-left py-2 px-2">권장 값</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">X 오프셋</td><td>수평 방향 이동</td><td>-20px ~ 20px (일반적)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Y 오프셋</td><td>수직 방향 이동</td><td>4px ~ 16px (자연스러운 그림자)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">흐림 (Blur)</td><td>그림자 퍼짐 정도</td><td>10px ~ 40px (소프트), 0 (하드)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">확산 (Spread)</td><td>그림자 크기 증감</td><td>음수: 축소, 양수: 확장</td></tr>
              <tr><td className="py-2 px-2 font-medium">Inset</td><td>내부 그림자</td><td>버튼 눌림 효과, 입력 필드</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 실제 활용 사례
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">상황</th>
                <th className="text-left py-2 px-2">추천 시작점</th>
                <th className="text-left py-2 px-2">조절 포인트</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">카드·목록 아이템</td><td>소프트, 레이어드</td><td>투명도를 낮게 유지해 배경과 자연스럽게 분리</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">모달·드롭다운</td><td>레이어드</td><td>Y 오프셋과 흐림을 키워 다른 요소보다 위에 떠 보이게</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">레트로·브루탈리즘 버튼</td><td>하드</td><td>흐림 0, 오프셋만으로 선명한 블록 그림자</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">포커스·강조 효과</td><td>네온</td><td>오프셋 0, 확산을 주어 요소 둘레에 빛나는 테두리</td></tr>
              <tr><td className="py-2 px-2 font-medium">입력창·눌린 버튼</td><td>인셋</td><td>작은 오프셋과 흐림으로 오목하게 들어간 느낌</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 그림자 디자인 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>레이어드 그림자</strong>: 여러 그림자를 쌓아 자연스러운 깊이감 표현</li>
          <li><strong>컬러 그림자</strong>: 검정 대신 요소 색상의 어두운 버전 사용</li>
          <li><strong>소프트 UI</strong>: 밝은 그림자 + 어두운 그림자 조합 (neumorphism)</li>
          <li><strong>호버 효과</strong>: Y 오프셋과 블러를 늘려 떠오르는 느낌</li>
          <li><strong>성능</strong>: 모바일에서 blur가 큰 그림자는 렌더링 비용이 높음</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>색상 입력 형식</strong>: 색상 텍스트 칸에는 #RRGGBB처럼 6자리 HEX 코드를 입력해야 rgba 값이 정상적으로 계산됩니다. 투명도는 별도의 투명도 슬라이더로 조절합니다.</li>
          <li><strong>슬라이더 범위</strong>: 오프셋·흐림·확산은 위에 적힌 범위 안에서만 조절됩니다. 더 큰 값이 필요하면 복사한 코드에서 숫자를 직접 수정하면 됩니다.</li>
          <li><strong>미리보기는 단순 박스</strong>: 실제 페이지에서는 글꼴, 이미지, 주변 요소에 따라 그림자가 다르게 느껴질 수 있으니 적용 후 한 번 더 확인하세요.</li>
          <li><strong>다크 모드</strong>: 어두운 배경에서는 검은 그림자가 거의 보이지 않습니다. 배경색을 어둡게 바꿔 미리 확인하고, 필요하면 테두리나 밝은 색 그림자를 함께 고려하세요.</li>
          <li><strong>애니메이션</strong>: box-shadow 값을 직접 transition하면 매 프레임 다시 그려야 하므로 요소가 많을 때 부담이 될 수 있습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '여러 그림자를 사용하는 이유는?',
            answer: '단일 그림자는 평면적으로 보입니다. 여러 그림자를 레이어링하면 가까운 그림자(작고 진함)와 먼 그림자(크고 흐림)가 결합되어 자연스러운 깊이감을 만듭니다.',
          },
          {
            question: 'spread 값이 음수면 어떻게 되나요?',
            answer: '그림자가 요소보다 작아집니다. 이를 활용해 요소 바로 아래에만 그림자를 표시하거나, 특정 방향으로만 그림자가 나타나도록 할 수 있습니다.',
          },
          {
            question: 'inset 그림자는 언제 사용하나요?',
            answer: '버튼의 눌린 상태, 입력 필드의 안쪽 테두리 효과, 카드의 오목한 영역 등을 표현할 때 사용합니다. 요소가 눌려 들어간 듯한 느낌을 줍니다.',
          },
          {
            question: 'box-shadow와 filter: drop-shadow()는 무엇이 다른가요?',
            answer: 'box-shadow는 요소의 사각형(또는 둥근 모서리) 박스 모양을 따라 그림자를 그립니다. drop-shadow()는 투명 PNG나 SVG처럼 실제로 보이는 픽셀의 윤곽을 따라 그리지만, 확산(spread)과 inset은 지원하지 않습니다.',
          },
          {
            question: '그림자 1과 그림자 2 중 어느 쪽이 위에 그려지나요?',
            answer: 'CSS에서는 먼저 나열된 그림자가 위에 그려집니다. 이 도구는 카드 순서대로 코드를 만들기 때문에 그림자 1이 가장 위 레이어가 됩니다.',
          },
        ]}
      />
    </div>
  );
}
