'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'ratio' | 'screen' | 'golden';

const COMMON_RATIOS = [
  { name: '1:1 (정사각형)', ratio: 1 },
  { name: '4:3 (표준)', ratio: 4 / 3 },
  { name: '3:2 (사진)', ratio: 3 / 2 },
  { name: '16:9 (와이드)', ratio: 16 / 9 },
  { name: '16:10', ratio: 16 / 10 },
  { name: '21:9 (울트라와이드)', ratio: 21 / 9 },
  { name: '9:16 (모바일 세로)', ratio: 9 / 16 },
  { name: '2:3 (포스터)', ratio: 2 / 3 },
];

const GOLDEN_RATIO = 1.618033988749895;

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function simplifyRatio(w: number, h: number): [number, number] {
  const d = gcd(w, h);
  return [Math.round(w / d), Math.round(h / d)];
}

export function RatioCalculator() {
  const [mode, setMode] = useState<Mode>('ratio');

  // 비율 계산
  const [width1, setWidth1] = useState('1920');
  const [height1, setHeight1] = useState('1080');
  const [width2, setWidth2] = useState('');
  const [height2, setHeight2] = useState('');

  // 화면 비율
  const [screenWidth, setScreenWidth] = useState('1920');
  const [screenHeight, setScreenHeight] = useState('1080');

  // 황금비
  const [goldenInput, setGoldenInput] = useState('100');

  const ratioResult = useMemo(() => {
    const w = parseFloat(width1) || 0;
    const h = parseFloat(height1) || 0;
    if (w <= 0 || h <= 0) return null;

    const [rw, rh] = simplifyRatio(w, h);
    const ratio = w / h;

    // 두 번째 크기 계산
    let calculatedW2 = '';
    let calculatedH2 = '';

    if (width2 && !height2) {
      calculatedH2 = (parseFloat(width2) / ratio).toFixed(2);
    } else if (height2 && !width2) {
      calculatedW2 = (parseFloat(height2) * ratio).toFixed(2);
    }

    return { rw, rh, ratio, calculatedW2, calculatedH2 };
  }, [width1, height1, width2, height2]);

  const screenResult = useMemo(() => {
    const w = parseFloat(screenWidth) || 0;
    const h = parseFloat(screenHeight) || 0;
    if (w <= 0 || h <= 0) return null;

    const [rw, rh] = simplifyRatio(w, h);
    const ratio = w / h;
    const diagonal = Math.sqrt(w * w + h * h);
    const megapixels = (w * h) / 1000000;

    return { rw, rh, ratio, diagonal, megapixels };
  }, [screenWidth, screenHeight]);

  const goldenResult = useMemo(() => {
    const value = parseFloat(goldenInput) || 0;
    if (value <= 0) return null;

    const larger = value * GOLDEN_RATIO;
    const smaller = value / GOLDEN_RATIO;

    return { value, larger, smaller };
  }, [goldenInput]);

  return (
    <div className="space-y-2">
      {/* 모드 선택 */}
      <div className="flex gap-2">
        {(['ratio', 'screen', 'golden'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors text-sm',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'ratio' && '비율 계산'}
            {m === 'screen' && '화면 비율'}
            {m === 'golden' && '황금비'}
          </button>
        ))}
      </div>

      {/* 비율 계산 */}
      {mode === 'ratio' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                원본 크기
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={width1}
                  onChange={(e) => setWidth1(e.target.value)}
                  placeholder="너비"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={height1}
                  onChange={(e) => setHeight1(e.target.value)}
                  placeholder="높이"
                />
              </div>
            </div>

            {ratioResult && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {ratioResult.rw} : {ratioResult.rh}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  비율: {ratioResult.ratio.toFixed(4)}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                같은 비율로 크기 계산 (하나만 입력)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={width2 || ratioResult?.calculatedW2 || ''}
                  onChange={(e) => { setWidth2(e.target.value); setHeight2(''); }}
                  placeholder="너비"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={height2 || ratioResult?.calculatedH2 || ''}
                  onChange={(e) => { setHeight2(e.target.value); setWidth2(''); }}
                  placeholder="높이"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                일반적인 비율
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_RATIOS.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (r.ratio >= 1) {
                        setWidth1(String(Math.round(r.ratio * 1000)));
                        setHeight1('1000');
                      } else {
                        setWidth1('1000');
                        setHeight1(String(Math.round(1000 / r.ratio)));
                      }
                    }}
                    className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* 화면 비율 */}
      {mode === 'screen' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                해상도 (픽셀)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={screenWidth}
                  onChange={(e) => setScreenWidth(e.target.value)}
                  placeholder="너비"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={screenHeight}
                  onChange={(e) => setScreenHeight(e.target.value)}
                  placeholder="높이"
                />
              </div>
            </div>

            {screenResult && (
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">비율</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.rw}:{screenResult.rh}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">종횡비</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.ratio.toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">대각선 (px)</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.diagonal.toFixed(0)}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">메가픽셀</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.megapixels.toFixed(2)} MP
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 황금비 */}
      {mode === 'golden' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">황금비 (φ)</div>
              <div className="text-3xl font-bold text-yellow-700 dark:text-yellow-300">
                1 : {GOLDEN_RATIO.toFixed(6)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                기준 값
              </label>
              <Input
                type="number"
                value={goldenInput}
                onChange={(e) => setGoldenInput(e.target.value)}
                placeholder="숫자 입력"
              />
            </div>

            {goldenResult && (
              <div className="space-y-3">
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">큰 값 (× φ)</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                      {goldenResult.larger.toFixed(4)}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 dark:text-blue-400">기준 값</span>
                    <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                      {goldenResult.value}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">작은 값 (÷ φ)</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                      {goldenResult.smaller.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 비율 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">비율 계산기는 이미지·영상·화면의 종횡비(Aspect Ratio)를 계산하고 변환하는 도구입니다.</strong>{' '}
          원본 크기에서 <strong>비율을 자동 추출</strong>하고, 같은 비율로 다른 크기를 계산할 수 있습니다.
          <strong>16:9, 4:3</strong> 등 일반적인 비율 프리셋과 <strong>황금비(1:1.618)</strong> 계산 기능도 제공합니다.
          <strong>디자이너, 개발자, 영상 편집자, 사진가</strong>에게 필수적인 도구입니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">유튜브·넷플릭스는 <strong>16:9</strong>, 인스타그램은 <strong>1:1 또는 4:5</strong>, 영화는 <strong>2.35:1</strong>이 표준입니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          상단의 세 가지 모드 중 하나를 고르면 됩니다. 값은 입력하는 즉시 계산되며, 별도의 계산 버튼은 없습니다.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>
            <strong>비율 계산</strong>: 원본 너비와 높이를 넣으면 약분된 정수비(예: 16 : 9)와 소수 비율(너비 ÷ 높이, 소수점 4자리)이 표시됩니다.
            아래 &apos;같은 비율로 크기 계산&apos; 칸에 너비나 높이 중 <strong>하나만</strong> 입력하면 나머지 값이 소수점 2자리까지 자동으로 채워집니다.
          </li>
          <li>
            <strong>일반적인 비율 버튼</strong>: 1:1, 4:3, 3:2, 16:9, 16:10, 21:9, 9:16, 2:3 버튼을 누르면 짧은 쪽을 1000으로 두고 원본 크기가 채워집니다.
            예를 들어 16:10은 1600×1000으로 들어가 8 : 5로 약분되고, 16:9는 1778×1000으로 반올림되어 들어가므로 정수비가 889 : 500처럼 보일 수 있습니다. 이때는 소수 비율 1.7780을 기준으로 보면 됩니다.
          </li>
          <li>
            <strong>화면 비율</strong>: 해상도를 입력하면 정수비, 종횡비(소수점 2자리), 대각선 픽셀 수, 메가픽셀(MP)을 한 번에 보여줍니다.
          </li>
          <li>
            <strong>황금비</strong>: 기준 값을 넣으면 φ를 곱한 큰 값과 φ로 나눈 작은 값이 소수점 4자리까지 계산됩니다.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 일반적인 화면/이미지 비율
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">비율</th>
                <th className="text-left py-2 px-2">용도</th>
                <th className="text-left py-2 px-2">예시 해상도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">16:9</td><td>유튜브, TV, 모니터</td><td className="font-mono">1920×1080, 3840×2160</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4:3</td><td>옛 TV, 프레젠테이션</td><td className="font-mono">1024×768, 1400×1050</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">21:9</td><td>울트라와이드 모니터, 영화</td><td className="font-mono">2560×1080, 3440×1440</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">9:16</td><td>모바일 세로, 쇼츠/릴스</td><td className="font-mono">1080×1920</td></tr>
              <tr><td className="py-2 px-2 font-medium">1:1</td><td>인스타그램, 프로필 사진</td><td className="font-mono">1080×1080</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 비율은 어떻게 구하나
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          가로와 세로를 <strong>최대공약수(GCD)로 나누면</strong> 가장 단순한 정수비가 나옵니다.
          1920×1080을 예로 들면 두 수의 최대공약수가 120이므로 1920÷120 : 1080÷120 = <strong>16:9</strong>가 됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">해상도</th>
                <th className="text-left py-2 px-2">최대공약수</th>
                <th className="text-left py-2 px-2">비율</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1920×1080</td><td>120</td><td>16:9</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1280×720</td><td>80</td><td>16:9</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1024×768</td><td>256</td><td>4:3</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">2560×1080</td><td>40</td><td>64:27 (≈21:9)</td></tr>
              <tr><td className="py-1.5 px-2">1080×1350</td><td>270</td><td>4:5</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          21:9로 불리는 울트라와이드는 실제로 계산하면 64:27처럼 딱 떨어지지 않는 경우가 많습니다.
          업계에서 부르는 이름과 수학적 비율이 항상 일치하지는 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✏️ 같은 비율로 크기 바꾸는 공식
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          비율을 유지한 채 크기를 바꿀 때는 원본의 너비와 높이 비를 그대로 곱하거나 나누면 됩니다.
          이 도구의 &apos;같은 비율로 크기 계산&apos;도 같은 방식으로 동작합니다.
        </p>
        <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm font-mono space-y-1 text-gray-800 dark:text-gray-200">
          <p>새 높이 = 새 너비 × (원본 높이 ÷ 원본 너비)</p>
          <p>새 너비 = 새 높이 × (원본 너비 ÷ 원본 높이)</p>
        </div>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside mt-3">
          <li><strong>영상 축소</strong>: 1920×1080 원본을 너비 1280으로 줄이면 1280 × 1080 ÷ 1920 = <strong>720</strong>. 결과는 1280×720입니다.</li>
          <li><strong>인스타 세로 이미지 확대</strong>: 1080×1350(4:5)을 너비 1440으로 키우면 1440 × 1350 ÷ 1080 = <strong>1800</strong>. 결과는 1440×1800입니다.</li>
          <li><strong>사진 리사이즈</strong>: 6000×4000(3:2) 사진의 높이를 1200으로 맞추면 1200 × 6000 ÷ 4000 = <strong>1800</strong>. 결과는 1800×1200입니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          결과가 소수로 나오면 실제 이미지 크기는 정수 픽셀이어야 하므로 반올림해서 사용하세요.
          반올림 과정에서 1px 정도 차이가 생기는 것은 눈으로 구분하기 어려운 수준입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖥️ 화면 비율 모드 결과 읽는 법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          대각선 값은 피타고라스 정리 √(너비² + 높이²)로 구한 <strong>픽셀 수</strong>이고, 메가픽셀은 너비 × 높이 ÷ 1,000,000입니다.
          대각선 픽셀 수를 모니터의 인치 크기로 나누면 PPI(인치당 픽셀 수)를 구할 수 있습니다.
          예를 들어 27인치 2560×1440 모니터는 2937 ÷ 27 ≈ 108.8 PPI입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">해상도</th>
                <th className="text-left py-2 px-2">정수비</th>
                <th className="text-left py-2 px-2">종횡비</th>
                <th className="text-left py-2 px-2">대각선(px)</th>
                <th className="text-left py-2 px-2">메가픽셀</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1280×720</td><td>16:9</td><td>1.78</td><td>1469</td><td>0.92 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1366×768</td><td>683:384</td><td>1.78</td><td>1567</td><td>1.05 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1920×1080</td><td>16:9</td><td>1.78</td><td>2203</td><td>2.07 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">2560×1440</td><td>16:9</td><td>1.78</td><td>2937</td><td>3.69 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">3440×1440</td><td>43:18</td><td>2.39</td><td>3729</td><td>4.95 MP</td></tr>
              <tr><td className="py-1.5 px-2">3840×2160</td><td>16:9</td><td>1.78</td><td>4406</td><td>8.29 MP</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          노트북에서 흔한 1366×768은 16:9로 불리지만 정확히 약분하면 683:384입니다.
          이런 경우 정수비보다 종횡비 1.78을 보면 16:9(1.7778)와 사실상 같다는 것을 쉽게 확인할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✨ 황금비(φ) 계산 예시
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          황금비 φ는 (1 + √5) ÷ 2 ≈ 1.618034인 무리수입니다. 긴 쪽과 짧은 쪽의 비가, 전체와 긴 쪽의 비와 같아지는 비율이라는 특징이 있습니다.
          그래서 1 ÷ φ = φ − 1 ≈ 0.618034가 성립합니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>기준 값 100 → 큰 값 161.8034, 작은 값 61.8034</li>
          <li>웹페이지 전체 너비 1000px을 황금비로 나누면 본문 약 618px, 사이드바 약 382px</li>
          <li>제목 글자 크기가 26px이면 본문은 26 ÷ φ ≈ 16px로 잡는 식의 타이포그래피 비율에도 쓰입니다</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          황금비는 레이아웃을 잡는 출발점으로 유용하지만, 반드시 지켜야 하는 규칙은 아닙니다. 실제 화면에서는 가독성과 콘텐츠 양에 맞춰 조정하는 것이 일반적입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📱 플랫폼별 권장 비율
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          업로드 전에 비율을 맞춰두면 플랫폼이 임의로 잘라내는 것을 막을 수 있습니다.
          특히 인물 사진은 자동 크롭에서 얼굴이 잘리는 사고가 잦습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">플랫폼 · 용도</th>
                <th className="text-left py-2 px-2">비율</th>
                <th className="text-left py-2 px-2">권장 해상도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">유튜브 썸네일</td><td className="font-mono">16:9</td><td className="font-mono">1280×720</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">쇼츠 · 릴스 · 틱톡</td><td className="font-mono">9:16</td><td className="font-mono">1080×1920</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">인스타 피드(정방형)</td><td className="font-mono">1:1</td><td className="font-mono">1080×1080</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">인스타 피드(세로)</td><td className="font-mono">4:5</td><td className="font-mono">1080×1350</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">블로그 · SNS 공유 이미지</td><td className="font-mono">1.91:1</td><td className="font-mono">1200×630</td></tr>
              <tr><td className="py-1.5 px-2">프레젠테이션 슬라이드</td><td className="font-mono">16:9</td><td className="font-mono">1920×1080</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          비율이 다른 이미지를 올리면 <strong>레터박스(여백)가 생기거나 자동으로 잘립니다.</strong>{' '}
          가로 영상을 세로 플랫폼에 올릴 때 위아래 검은 띠가 생기는 것이 대표적인 예입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 비율 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>썸네일 제작</strong>: 유튜브는 16:9, 인스타그램은 1:1 또는 4:5 비율 사용</li>
          <li><strong>황금비 디자인</strong>: 1:1.618 비율로 시각적으로 안정된 레이아웃 구성</li>
          <li><strong>리사이즈 시</strong>: 원본 비율 유지해야 이미지 왜곡 방지</li>
          <li><strong>크롭 계획</strong>: 목표 비율 먼저 결정 후 촬영/편집 시작</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '종횡비와 해상도의 차이는?',
            answer: '종횡비는 가로:세로의 비율(예: 16:9)이고, 해상도는 실제 픽셀 수(예: 1920×1080)입니다. 같은 종횡비라도 해상도는 다를 수 있습니다.',
          },
          {
            question: '황금비가 왜 중요한가요?',
            answer: '황금비(1:1.618)는 고대부터 가장 아름다운 비율로 여겨졌습니다. 로고, 레이아웃, 사진 구도에서 시각적 균형을 만드는 데 활용됩니다.',
          },
          {
            question: '비율이 맞지 않으면 어떻게 되나요?',
            answer: '이미지가 늘어나거나 찌그러져 보입니다. 크롭(잘라내기)을 하거나 레터박스(검은 여백)를 추가해 비율을 맞추는 것이 일반적입니다.',
          },
          {
            question: '업로드했더니 사진이 잘렸어요.',
            answer: '플랫폼이 요구하는 비율과 달라 자동 크롭된 경우입니다. 인스타 피드는 1:1 또는 4:5, 쇼츠·릴스는 9:16으로 미리 맞춰 올리면 의도한 구도가 유지됩니다.',
          },
          {
            question: '21:9 모니터인데 계산하면 64:27이 나와요.',
            answer: '2560×1080 같은 울트라와이드 해상도는 정확히 21:9로 떨어지지 않습니다. 업계에서 편의상 21:9로 부르는 것이고 실제 비율은 조금 다릅니다.',
          },
        ]}
      />
    </div>
  );
}
