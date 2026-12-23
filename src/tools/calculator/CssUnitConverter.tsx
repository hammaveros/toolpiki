'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type CssUnit = 'px' | 'rem' | 'em' | 'pt' | 'vw' | 'vh';

interface ConversionResult {
  unit: CssUnit;
  value: string;
  css: string;
}

export function CssUnitConverter() {
  const [value, setValue] = useState('16');
  const [fromUnit, setFromUnit] = useState<CssUnit>('px');
  const [baseFontSize, setBaseFontSize] = useState('16');
  const [viewportWidth, setViewportWidth] = useState('1920');
  const [viewportHeight, setViewportHeight] = useState('1080');

  const results = useMemo(() => {
    const inputValue = parseFloat(value);
    const base = parseFloat(baseFontSize);
    const vw = parseFloat(viewportWidth);
    const vh = parseFloat(viewportHeight);

    if (isNaN(inputValue) || isNaN(base) || base === 0) return [];

    // 먼저 px로 변환
    let pxValue: number;
    switch (fromUnit) {
      case 'px':
        pxValue = inputValue;
        break;
      case 'rem':
      case 'em':
        pxValue = inputValue * base;
        break;
      case 'pt':
        pxValue = inputValue * (96 / 72); // 1pt = 96/72 px
        break;
      case 'vw':
        pxValue = (inputValue / 100) * vw;
        break;
      case 'vh':
        pxValue = (inputValue / 100) * vh;
        break;
      default:
        pxValue = inputValue;
    }

    // px에서 각 단위로 변환
    const conversions: ConversionResult[] = [
      {
        unit: 'px',
        value: pxValue.toFixed(2),
        css: `${pxValue.toFixed(2)}px`,
      },
      {
        unit: 'rem',
        value: (pxValue / base).toFixed(4),
        css: `${(pxValue / base).toFixed(4)}rem`,
      },
      {
        unit: 'em',
        value: (pxValue / base).toFixed(4),
        css: `${(pxValue / base).toFixed(4)}em`,
      },
      {
        unit: 'pt',
        value: (pxValue * (72 / 96)).toFixed(2),
        css: `${(pxValue * (72 / 96)).toFixed(2)}pt`,
      },
      {
        unit: 'vw',
        value: ((pxValue / vw) * 100).toFixed(4),
        css: `${((pxValue / vw) * 100).toFixed(4)}vw`,
      },
      {
        unit: 'vh',
        value: ((pxValue / vh) * 100).toFixed(4),
        css: `${((pxValue / vh) * 100).toFixed(4)}vh`,
      },
    ];

    return conversions;
  }, [value, fromUnit, baseFontSize, viewportWidth, viewportHeight]);

  const units: CssUnit[] = ['px', 'rem', 'em', 'pt', 'vw', 'vh'];

  const presets = [
    { label: '8px', value: '8', unit: 'px' as CssUnit },
    { label: '12px', value: '12', unit: 'px' as CssUnit },
    { label: '14px', value: '14', unit: 'px' as CssUnit },
    { label: '16px', value: '16', unit: 'px' as CssUnit },
    { label: '20px', value: '20', unit: 'px' as CssUnit },
    { label: '24px', value: '24', unit: 'px' as CssUnit },
    { label: '32px', value: '32', unit: 'px' as CssUnit },
    { label: '1rem', value: '1', unit: 'rem' as CssUnit },
    { label: '1.5rem', value: '1.5', unit: 'rem' as CssUnit },
    { label: '2rem', value: '2', unit: 'rem' as CssUnit },
  ];

  return (
    <div className="space-y-2">
      {/* 입력 */}
      <div className="flex gap-2">
        <Input
          label="값"
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="16"
          className="flex-1"
        />
        <div className="w-24">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            단위
          </label>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as CssUnit)}
            className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 프리셋 */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            variant="secondary"
            size="sm"
            onClick={() => {
              setValue(preset.value);
              setFromUnit(preset.unit);
            }}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* 기준값 설정 */}
      <Card variant="bordered" className="p-4">
        <p className="text-sm font-medium mb-3">기준값 설정</p>
        <div className="grid grid-cols-3 gap-3">
          <Input
            label="root font-size (px)"
            type="number"
            value={baseFontSize}
            onChange={(e) => setBaseFontSize(e.target.value)}
            placeholder="16"
          />
          <Input
            label="viewport width (px)"
            type="number"
            value={viewportWidth}
            onChange={(e) => setViewportWidth(e.target.value)}
            placeholder="1920"
          />
          <Input
            label="viewport height (px)"
            type="number"
            value={viewportHeight}
            onChange={(e) => setViewportHeight(e.target.value)}
            placeholder="1080"
          />
        </div>
      </Card>

      {/* 결과 */}
      {results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {results.map((result) => (
            <Card
              key={result.unit}
              variant="bordered"
              className={`p-4 ${result.unit === fromUnit ? 'ring-2 ring-blue-500' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {result.unit}
                </span>
                <CopyButton text={result.css} size="sm" />
              </div>
              <p className="text-lg font-mono font-medium truncate">
                {result.value}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 font-mono truncate">
                {result.css}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* 참고 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• rem/em: root font-size 기준 (기본 16px)</p>
        <p>• vw/vh: viewport 너비/높이의 1%</p>
        <p>• pt: 인쇄용 포인트 (1pt = 1/72 inch)</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 CSS 단위 변환기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">CSS 단위 변환기는 px, rem, em, pt, vw, vh 등 웹 개발 단위를 상호 변환하는 도구입니다.</strong>{' '}
          <strong>root font-size(기본 16px)</strong>와 <strong>viewport 크기</strong>를 기준으로 정확한 변환값을 계산합니다.
          <strong>반응형 웹 디자인, 접근성, 모바일/데스크톱 레이아웃</strong> 작업에 필수적입니다.
          변환된 CSS 값을 <strong>원클릭 복사</strong>해 바로 코드에 붙여넣을 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">접근성을 위해 폰트는 <strong>rem</strong>, 컴포넌트 내부 크기는 <strong>em</strong>, 화면 비율은 <strong>vw/vh</strong>를 추천합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 CSS 단위 비교표
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">단위</th>
                <th className="text-left py-2 px-2">기준</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">px</td><td>고정 픽셀</td><td>절대 단위, 브라우저 확대에만 반응</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">rem</td><td>root font-size</td><td>html 기준, 일관된 크기 조절 가능</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">em</td><td>부모 font-size</td><td>중첩 시 복잡, 상대적 크기 조절</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">vw</td><td>viewport 너비</td><td>화면 너비 기준 반응형</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">vh</td><td>viewport 높이</td><td>화면 높이 기준 반응형</td></tr>
              <tr><td className="py-2 px-2 font-medium">pt</td><td>1/72 inch</td><td>인쇄 매체용, 웹에서는 비권장</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 CSS 단위 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>폰트 크기</strong>: rem 사용 권장 (접근성, 사용자 설정 존중)</li>
          <li><strong>레이아웃</strong>: vw/vh로 반응형 설계, 모바일 주소창 문제는 dvh 사용</li>
          <li><strong>여백/패딩</strong>: rem 또는 px (일관성 유지)</li>
          <li><strong>미디어쿼리</strong>: em 권장 (브라우저 확대에 더 잘 대응)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>값 입력</strong>: 변환할 숫자를 입력하고 오른쪽 드롭다운에서 원래 단위(px, rem, em, pt, vw, vh)를 고릅니다.</li>
          <li><strong>프리셋 활용</strong>: 자주 쓰는 8px, 12px, 14px, 16px, 20px, 24px, 32px, 1rem, 1.5rem, 2rem 버튼을 누르면 값과 단위가 한 번에 채워집니다.</li>
          <li><strong>기준값 조정</strong>: 프로젝트의 html font-size가 16px이 아니라면 root font-size를 바꾸고, vw/vh 계산이 필요하면 확인하려는 화면의 너비와 높이를 입력합니다. 기본값은 1920×1080입니다.</li>
          <li><strong>결과 확인 및 복사</strong>: 여섯 개 단위의 결과가 카드로 표시되며, 입력한 단위는 파란 테두리로 강조됩니다. 각 카드의 복사 버튼을 누르면 단위가 붙은 CSS 값(예: 0.8750rem)이 복사됩니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          계산은 입력값을 먼저 px로 바꾼 뒤 다시 각 단위로 나누는 방식입니다. px와 pt는 소수점 둘째 자리, rem·em·vw·vh는 넷째 자리까지 표시되므로 실제 코드에서는 필요한 만큼 반올림해서 쓰면 됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 자주 쓰는 값 환산표
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          root font-size 16px, 화면 1920×1080 기준으로 계산한 값입니다. 기준값을 바꾸면 rem·vw·vh 결과도 함께 달라집니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">px</th>
                <th className="text-left py-2 px-2">rem</th>
                <th className="text-left py-2 px-2">pt</th>
                <th className="text-left py-2 px-2">vw (1920)</th>
                <th className="text-left py-2 px-2">vh (1080)</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">8px</td><td className="py-2 px-2">0.5rem</td><td className="py-2 px-2">6pt</td><td className="py-2 px-2">0.4167vw</td><td className="py-2 px-2">0.7407vh</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">12px</td><td className="py-2 px-2">0.75rem</td><td className="py-2 px-2">9pt</td><td className="py-2 px-2">0.625vw</td><td className="py-2 px-2">1.1111vh</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">14px</td><td className="py-2 px-2">0.875rem</td><td className="py-2 px-2">10.5pt</td><td className="py-2 px-2">0.7292vw</td><td className="py-2 px-2">1.2963vh</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">16px</td><td className="py-2 px-2">1rem</td><td className="py-2 px-2">12pt</td><td className="py-2 px-2">0.8333vw</td><td className="py-2 px-2">1.4815vh</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">20px</td><td className="py-2 px-2">1.25rem</td><td className="py-2 px-2">15pt</td><td className="py-2 px-2">1.0417vw</td><td className="py-2 px-2">1.8519vh</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">24px</td><td className="py-2 px-2">1.5rem</td><td className="py-2 px-2">18pt</td><td className="py-2 px-2">1.25vw</td><td className="py-2 px-2">2.2222vh</td></tr>
              <tr><td className="py-2 px-2">32px</td><td className="py-2 px-2">2rem</td><td className="py-2 px-2">24pt</td><td className="py-2 px-2">1.6667vw</td><td className="py-2 px-2">2.9630vh</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 실제 활용 사례
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>디자인 시안을 코드로 옮길 때</strong>: 디자인 툴에서 px로 받은 폰트 크기와 간격을 rem으로 바꿔 두면, 사용자가 브라우저 기본 글꼴 크기를 키웠을 때 레이아웃 전체가 자연스럽게 따라 커집니다.</li>
          <li><strong>모바일 화면 기준 계산</strong>: viewport width에 375처럼 모바일 너비를 넣으면 16px이 약 4.2667vw라는 식으로, 특정 기기 폭에서 같은 크기로 보이는 vw 값을 구할 수 있습니다.</li>
          <li><strong>히어로 영역 높이 설계</strong>: 1080px 화면에서 540px 높이를 원하면 vh로 입력해 50vh에 해당하는지 확인하는 식으로, 화면 비율 기반 섹션 높이를 미리 검토할 수 있습니다.</li>
          <li><strong>인쇄용 스타일시트</strong>: @media print에서 pt를 쓰는 경우 화면용 px 값을 pt로 바꿔 대응 관계를 확인할 수 있습니다. 16px은 12pt입니다.</li>
          <li><strong>62.5% 기준 프로젝트</strong>: html font-size를 10px로 맞춘 코드베이스라면 root font-size를 10으로 바꿔 계산하면 됩니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ♿ 접근성 관점에서 단위 고르기
        </h2>
        <p className="text-sm leading-relaxed">
          시력이 약한 사용자는 브라우저 설정에서 기본 글꼴 크기를 18px이나 20px로 올려 두기도 합니다. 본문 글자를 px로 고정하면 이 설정이 무시되지만, rem으로 지정하면 사용자의 선택이 그대로 반영됩니다.
          WCAG 1.4.4(텍스트 크기 조정)는 보조 기술 없이 텍스트를 200%까지 확대해도 내용과 기능이 유지될 것을 요구하므로, 글자와 주요 간격은 상대 단위로 두는 편이 안전합니다.
          반대로 vw만으로 글자 크기를 정하면 확대해도 글자가 커지지 않는 문제가 생길 수 있어, clamp()로 rem 최솟값과 최댓값을 함께 지정하는 방식이 많이 쓰입니다.
          테두리 두께처럼 확대와 무관하게 얇게 유지돼야 하는 값은 px로 두어도 괜찮습니다.
        </p>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'rem과 em의 차이점은 무엇인가요?',
            answer: 'rem은 html(root) 요소의 font-size를 기준으로 하고, em은 해당 요소의 부모 font-size를 기준으로 합니다. rem은 일관된 크기를 유지하기 쉽고, em은 중첩 시 누적되어 예측이 어려울 수 있습니다.',
          },
          {
            question: 'vw/vh 단위의 모바일 문제는 무엇인가요?',
            answer: '모바일 브라우저에서 주소창이 나타나거나 사라질 때 vh 값이 변경되어 레이아웃이 튀는 현상이 있습니다. CSS의 dvh(dynamic viewport height)나 svh(small viewport height)를 사용하면 해결됩니다.',
          },
          {
            question: '왜 16px이 기본값인가요?',
            answer: '대부분의 브라우저가 기본 font-size를 16px로 설정합니다. 따라서 1rem = 16px이 되고, 이를 기준으로 62.5% 트릭(10px 기준)을 사용하는 경우도 있습니다.',
          },
          {
            question: '이 도구에서 rem과 em 결과가 같게 나오는 이유는 뭔가요?',
            answer: '이 도구는 em을 계산할 때 부모 요소의 실제 font-size를 알 수 없으므로, 입력한 root font-size를 부모 크기로 가정해 계산합니다. 부모 요소의 글자 크기가 다르다면 root font-size 칸에 그 부모 값을 넣고 em 결과를 보면 됩니다.',
          },
          {
            question: '입력한 값이나 설정이 서버로 전송되나요?',
            answer: '아니요. 모든 계산은 브라우저 안에서 즉시 처리되며, 입력한 숫자와 기준값은 외부로 전송되지 않습니다.',
          },
        ]}
      />
    </div>
  );
}
