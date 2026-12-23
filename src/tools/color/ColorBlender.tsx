'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

// #RGB / #RRGGBB (with or without '#', case-insensitive) -> '#RRGGBB', or null if invalid
const normalizeHex = (input: string): string | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h}`;
};

export function ColorBlender() {
  const [color1, setColor1] = useState('#3b82f6');
  const [color2, setColor2] = useState('#ef4444');
  const [steps, setSteps] = useState(5);

  const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
    const result = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalizeHex(hex) ?? '');
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  };

  const rgbToHex = (r: number, g: number, b: number): string => {
    return '#' + [r, g, b]
      .map((x) => Math.round(x).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  };

  const blendedColors = useMemo(() => {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);
    const colors: string[] = [];

    for (let i = 0; i <= steps + 1; i++) {
      const ratio = i / (steps + 1);
      const r = rgb1.r + (rgb2.r - rgb1.r) * ratio;
      const g = rgb1.g + (rgb2.g - rgb1.g) * ratio;
      const b = rgb1.b + (rgb2.b - rgb1.b) * ratio;
      colors.push(rgbToHex(r, g, b));
    }

    return colors;
  }, [color1, color2, steps]);

  const midpointColor = useMemo(() => {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);
    const r = (rgb1.r + rgb2.r) / 2;
    const g = (rgb1.g + rgb2.g) / 2;
    const b = (rgb1.b + rgb2.b) / 2;
    return rgbToHex(r, g, b);
  }, [color1, color2]);

  const swapColors = () => {
    const temp = color1;
    setColor1(color2);
    setColor2(temp);
  };

  return (
    <div className="space-y-2">
      {/* 색상 선택 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card variant="bordered" className="p-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            색상 1
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={normalizeHex(color1) ?? '#000000'}
              onChange={(e) => setColor1(e.target.value.toUpperCase())}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <Input
              value={color1}
              onChange={(e) => setColor1(e.target.value.toUpperCase())}
              className="font-mono"
            />
          </div>
        </Card>

        <Card variant="bordered" className="p-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            색상 2
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={normalizeHex(color2) ?? '#000000'}
              onChange={(e) => setColor2(e.target.value.toUpperCase())}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <Input
              value={color2}
              onChange={(e) => setColor2(e.target.value.toUpperCase())}
              className="font-mono"
            />
          </div>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={swapColors}>
          ↔ 색상 교체
        </Button>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">단계:</label>
          <Input
            type="number"
            min={1}
            max={20}
            value={steps}
            onChange={(e) => setSteps(Math.max(1, Math.min(20, Number(e.target.value))))}
            className="w-20"
          />
        </div>
      </div>

      {/* 중간색 */}
      <Card variant="bordered" className="p-4 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">중간색</p>
        <div className="flex justify-center items-center gap-4">
          <div
            className="w-24 h-24 rounded-lg shadow"
            style={{ backgroundColor: midpointColor }}
          />
          <div>
            <p className="font-mono text-xl font-medium">{midpointColor}</p>
            <CopyButton text={midpointColor} />
          </div>
        </div>
      </Card>

      {/* 블렌딩 결과 */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            블렌딩 결과 ({blendedColors.length}색)
          </label>
          <CopyButton
            text={blendedColors.join(', ')}
            label="모두 복사"
          />
        </div>

        <div className="flex rounded overflow-hidden h-20 mb-4">
          {blendedColors.map((color, index) => (
            <div
              key={index}
              className="flex-1 group relative cursor-pointer"
              style={{ backgroundColor: color }}
              onClick={() => navigator.clipboard.writeText(color)}
            >
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/30 transition-opacity">
                <span className="text-white text-xs font-mono">{color}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {blendedColors.map((color, index) => (
            <div key={index} className="text-center">
              <div
                className="w-full h-10 rounded mb-1"
                style={{ backgroundColor: color }}
              />
              <p className="text-xs font-mono text-gray-500 truncate">{color}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* CSS 변수 */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            CSS 변수
          </label>
          <CopyButton
            text={blendedColors.map((c, i) => `--blend-${i}: ${c};`).join('\n')}
          />
        </div>
        <pre className="text-xs bg-gray-50 dark:bg-gray-800 p-3 rounded font-mono overflow-x-auto">
          {blendedColors.map((c, i) => `--blend-${i}: ${c};`).join('\n')}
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
          🎨 색상 블렌더란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">색상 블렌더는 두 색상 사이의 <strong>중간 색</strong>을 자동으로 생성하는 도구입니다.</strong>{' '}
          시작 색상과 끝 색상을 선택하고 <strong>단계 수</strong>를 지정하면, 부드럽게 변화하는 색상 시퀀스를 얻을 수 있습니다.
          그라데이션 디자인, <strong>색상 팔레트</strong> 제작, UI 테마 설계 등 다양한 용도로 활용됩니다.
          생성된 색상은 <strong>HEX 코드</strong>로 제공되며, CSS 변수로 바로 복사하여 사용할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 디자인 팁</p>
          <p className="text-purple-800 dark:text-purple-300">
            시작색을 <strong>brand-500</strong>으로 잡고 <strong>9단계</strong>로 뽑으면 Tailwind의 100~900 톤이 한 번에 만들어져 디자인 토큰 정의가 깔끔해집니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 블렌딩 방식 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">방식</th>
                <th className="text-left py-2 px-2">설명</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB 선형 보간</td><td>R, G, B 각 채널을 선형 보간</td><td>가장 기본적, 중간에 어두워질 수 있음</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HSL 보간</td><td>색상, 채도, 명도를 개별 보간</td><td>자연스러운 색상 전환</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">LAB 보간</td><td>인간 시각 기반 색공간에서 보간</td><td>지각적으로 균일한 변화</td></tr>
              <tr><td className="py-2 px-2 font-medium">HCL 보간</td><td>색상-채도-명도 원통 좌표계</td><td>선명도 유지, 디자인에 적합</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 색상 블렌딩 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Tailwind 스케일 재현</strong>: 시작색을 brand-500으로 잡고 9단계로 뽑으면 100~900까지의 톤이 자연스럽게 만들어져 디자인 토큰 정의가 한 번에 끝납니다.</li>
          <li><strong>호버/액티브 상태</strong>: 기본 버튼 색을 시작, 같은 색의 명도 -15%를 끝으로 두고 3단계만 뽑으면 정중앙 색이 hover, 끝이 active로 그대로 쓰입니다.</li>
          <li><strong>데이터 시각화</strong>: 라이트한 베이지 → 진한 인디고처럼 명도/채도 차이가 큰 두 색을 7단계로 잘라 heat map 범례를 만들면 시선이 자연스럽게 흘러갑니다.</li>
          <li><strong>다크모드 페어링</strong>: 라이트 모드의 brand 색을 시작점, 다크 배경에서 잘 보이는 같은 색조의 채도 낮은 버전을 끝점으로 두면 모드별 토큰 매핑이 쉬워집니다.</li>
          <li><strong>그라데이션 부드럽게</strong>: linear-gradient에 시작/끝만 넣으면 중간에 회색 띠가 보일 때가 있는데, 5단계 색을 stop으로 모두 넣어주면 띠가 사라집니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧪 두 색을 고를 때 체크할 것
        </h2>
        <p className="text-sm leading-relaxed">
          블렌딩 결과의 품질은 출발/도착 색의 <strong>채도 차이</strong>와 <strong>색조 거리</strong>에 크게 좌우됩니다.
          색조가 <strong>180° 떨어진 보색</strong>(예: 파랑-주황)은 RGB 보간 시 중간이 탁한 회갈색으로 빠지기 쉬워 <strong>HSL</strong>을 권장하며,
          색조 차이가 60° 이하인 인접 색은 어떤 방식으로 보간해도 결과가 안정적입니다.
          또한 <strong>명도(L) 차이가 40 이상</strong> 벌어져야 단계가 시각적으로 구별되며,
          차이가 10 미만이면 사람 눈에는 같은 색으로 보일 수 있다는 점도 고려하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>색상 1</strong>과 <strong>색상 2</strong>를 정합니다. 색상 선택기로 고르거나, 옆 입력칸에 <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">#3B82F6</code>처럼 6자리 HEX 코드를 직접 붙여넣으면 됩니다.</li>
          <li>방향을 바꾸고 싶다면 <strong>↔ 색상 교체</strong> 버튼을 눌러 시작색과 끝색을 맞바꿉니다. 결과 목록과 CSS 변수 순서도 함께 뒤집힙니다.</li>
          <li><strong>단계</strong> 칸에 1~20 사이 숫자를 입력합니다. 이 숫자는 두 색 사이에 끼워 넣을 중간색 개수이고, 결과에는 양 끝 색까지 포함되어 단계 수 + 2개의 색이 나옵니다.</li>
          <li><strong>중간색</strong> 카드에서 두 색의 정확한 50% 지점 색을 확인하고 복사 버튼으로 가져옵니다.</li>
          <li><strong>블렌딩 결과</strong>의 그라데이션 막대에서 원하는 칸을 클릭하면 해당 HEX 코드가 클립보드에 복사됩니다. 전체가 필요하면 <strong>모두 복사</strong>로 쉼표로 구분된 목록을 받을 수 있습니다.</li>
          <li><strong>CSS 변수</strong> 영역의 <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">--blend-0</code>부터 시작하는 선언을 복사해 스타일시트에 붙여넣으면 바로 쓸 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 계산 원리: RGB 선형 보간
        </h2>
        <p className="text-sm leading-relaxed">
          이 도구는 위 비교표 중 <strong>RGB 선형 보간</strong> 방식으로 계산합니다. 각 색을 빨강(R), 초록(G), 파랑(B) 세 채널의 0~255 값으로 나눈 뒤,
          비율 t에 대해 <strong>결과 = 시작값 + (끝값 − 시작값) × t</strong>를 채널마다 적용하고 소수점은 반올림해 다시 HEX로 바꿉니다.
          t는 0부터 1까지 (단계 수 + 1)등분한 값이라 모든 색 사이 간격이 일정합니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          예를 들어 기본값인 <strong>#3B82F6</strong>(R 59, G 130, B 246)과 <strong>#EF4444</strong>(R 239, G 68, B 68)의 중간색은
          R (59+239)/2 = 149, G (130+68)/2 = 99, B (246+68)/2 = 157이 되어 <strong>#95639D</strong>가 됩니다.
          파랑과 빨강 사이에 보라 계열이 나오지만 양 끝보다 채도가 낮아 보이는데, 이것이 RGB 보간의 전형적인 특징입니다.
        </p>
        <div className="overflow-x-auto text-sm mt-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">단계 입력</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">결과 색 개수</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">색 사이 간격(t)</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">어울리는 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">1</td><td className="py-2 px-2">3개</td><td className="py-2 px-2">50%</td><td className="py-2 px-2">두 색의 중간 한 가지만 필요할 때</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">3</td><td className="py-2 px-2">5개</td><td className="py-2 px-2">25%</td><td className="py-2 px-2">버튼 상태색, 간단한 강조 단계</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">5 (기본)</td><td className="py-2 px-2">7개</td><td className="py-2 px-2">약 16.7%</td><td className="py-2 px-2">차트 범례, 그라데이션 stop</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">9</td><td className="py-2 px-2">11개</td><td className="py-2 px-2">10%</td><td className="py-2 px-2">50~950 형태의 톤 스케일 초안</td></tr>
              <tr><td className="py-2 px-2">20 (최대)</td><td className="py-2 px-2">22개</td><td className="py-2 px-2">약 4.8%</td><td className="py-2 px-2">아주 촘촘한 단계가 필요한 경우</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>보간 방식은 RGB 하나</strong>입니다. 비교표의 HSL·LAB·HCL 보간은 개념 설명용이며, 이 도구에서 선택할 수는 없습니다. 보색끼리 섞어 중간이 탁해진다면 두 색 사이에 원하는 중간색을 직접 정해 두 구간으로 나눠 블렌딩하는 방법을 쓸 수 있습니다.</li>
          <li><strong>6자리 HEX만 인식</strong>합니다. #FFF 같은 3자리 축약형, 투명도가 포함된 8자리 HEX, rgb() 표기는 해석되지 않으며, 인식되지 않는 값은 검정(#000000)으로 계산됩니다. 결과가 갑자기 검정 쪽으로 쏠린다면 입력값을 먼저 확인하세요.</li>
          <li><strong>투명도(알파)는 다루지 않습니다.</strong> 반투명 레이어를 겹친 결과를 흉내 내야 한다면 배경색과 전경색을 직접 넣고 비율에 맞는 단계를 골라 근사하는 방식으로 활용할 수 있습니다.</li>
          <li>RGB 값은 정수로 반올림되므로, 두 색이 아주 비슷하고 단계가 많으면 <strong>인접한 칸이 같은 HEX 코드</strong>로 나올 수 있습니다.</li>
          <li>결과 색이 화면에서 어떻게 보이는지는 모니터와 색 프로필에 따라 다를 수 있습니다. 인쇄물에 쓸 색이라면 실제 출력물로 한 번 더 확인하는 것이 안전합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'RGB 블렌딩 시 중간 색상이 어두워지는 이유는?',
            answer: 'RGB 선형 보간은 두 색상의 각 채널을 평균내므로, 보색 관계의 색상(빨강-청록 등)을 혼합하면 회색에 가까워집니다. 이를 피하려면 HSL/LAB 보간 방식을 사용하거나, 중간에 보조 색상을 하나 더 끼워 stop을 늘리는 방법이 있습니다.',
          },
          {
            question: '몇 단계의 중간색이 적당한가요?',
            answer: '용도에 따라 다릅니다. 버튼 호버 효과는 2~3단계, 색상 팔레트는 5~9단계, 데이터 시각화 범례는 7~11단계가 일반적입니다. Tailwind 호환을 노린다면 11단계(50, 100~900, 950)가 표준입니다.',
          },
          {
            question: 'CSS 변수로 어떻게 활용하나요?',
            answer: ':root에 --blend-0, --blend-1 등으로 선언하고, var(--blend-3) 형태로 사용합니다. Tailwind에서는 extend colors로 등록하여 bg-blend-3 등으로 활용 가능합니다. CSS-in-JS라면 객체로 매핑해 theme.colors.brand[300] 같은 접근도 가능합니다.',
          },
          {
            question: '같은 두 색인데 결과가 매번 다른가요?',
            answer: '아닙니다. 블렌딩은 결정론적이라 입력과 단계가 같으면 항상 동일한 출력이 나옵니다. 결과가 다르게 보인다면 모니터 캘리브레이션이나 다크/라이트 모드 차이일 가능성이 큽니다.',
          },
          {
            question: '입력한 색이 서버로 전송되나요?',
            answer: '아니요. 색상 계산은 모두 브라우저 안에서 이뤄지며, 입력한 HEX 값을 따로 저장하거나 전송하지 않습니다. 페이지를 새로고침하면 기본 색상으로 돌아갑니다.',
          },
        ]}
      />
    </div>
  );
}
