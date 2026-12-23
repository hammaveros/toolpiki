'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'hex' | 'rgb' | 'hsl' | 'all';

interface ColorResult {
  original: string;
  hex: string;
  rgb: string;
  hsl: string;
  valid: boolean;
}

// HEX to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    // 3자리 HEX
    const short = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
    if (short) {
      return {
        r: parseInt(short[1] + short[1], 16),
        g: parseInt(short[2] + short[2], 16),
        b: parseInt(short[3] + short[3], 16),
      };
    }
    return null;
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

// RGB to HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// RGB to HEX
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

// Parse RGB string
function parseRgb(str: string): { r: number; g: number; b: number } | null {
  const match = str.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
    };
  }
  return null;
}

// Parse HSL string
function parseHsl(str: string): { h: number; s: number; l: number } | null {
  const match = str.match(/hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?/i);
  if (match) {
    return {
      h: parseInt(match[1]),
      s: parseInt(match[2]),
      l: parseInt(match[3]),
    };
  }
  return null;
}

// HSL to RGB
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

// Parse any color format
function parseColor(input: string): { r: number; g: number; b: number } | null {
  const trimmed = input.trim();

  // HEX
  if (trimmed.match(/^#?[a-f\d]{3}$/i) || trimmed.match(/^#?[a-f\d]{6}$/i)) {
    return hexToRgb(trimmed);
  }

  // RGB
  const rgb = parseRgb(trimmed);
  if (rgb) return rgb;

  // HSL
  const hsl = parseHsl(trimmed);
  if (hsl) return hslToRgb(hsl.h, hsl.s, hsl.l);

  return null;
}

export function BatchColorConverter() {
  const [input, setInput] = useState('');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('all');
  const [copied, setCopied] = useState(false);

  const results = useMemo<ColorResult[]>(() => {
    const lines = input.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const rgb = parseColor(line);
      if (rgb) {
        const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        return {
          original: line.trim(),
          hex,
          rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
          hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
          valid: true,
        };
      }
      return {
        original: line.trim(),
        hex: '-',
        rgb: '-',
        hsl: '-',
        valid: false,
      };
    });
  }, [input]);

  const validResults = results.filter(r => r.valid);

  const getOutput = () => {
    return validResults.map(r => {
      switch (outputFormat) {
        case 'hex': return r.hex;
        case 'rgb': return r.rgb;
        case 'hsl': return r.hsl;
        case 'all': return `${r.hex} | ${r.rgb} | ${r.hsl}`;
      }
    }).join('\n');
  };

  const handleCopy = async () => {
    const output = getOutput();
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              색상 코드 입력 (줄바꿈으로 구분)
            </label>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={"#FF5733\nrgb(255, 87, 51)\nhsl(14, 100%, 60%)\n#3498db\nrgba(52, 152, 219, 1)"}
              rows={6}
              className="font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              출력 형식
            </label>
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'all', label: '전체' },
                { value: 'hex', label: 'HEX' },
                { value: 'rgb', label: 'RGB' },
                { value: 'hsl', label: 'HSL' },
              ] as { value: OutputFormat; label: string }[]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setOutputFormat(opt.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                    outputFormat === opt.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 결과 */}
      {results.length > 0 && (
        <Card variant="bordered" className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              변환 결과 ({validResults.length}/{results.length})
            </h3>
            <Button
              onClick={handleCopy}
              variant="secondary"
              className="text-sm"
              disabled={validResults.length === 0}
            >
              {copied ? '복사됨!' : '결과 복사'}
            </Button>
          </div>

          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {results.map((result, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg',
                  result.valid
                    ? 'bg-gray-50 dark:bg-gray-800/50'
                    : 'bg-red-50 dark:bg-red-900/20'
                )}
              >
                {result.valid ? (
                  <>
                    <div
                      className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex-shrink-0"
                      style={{ backgroundColor: result.hex }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        {result.original}
                      </div>
                      <div className="font-mono text-sm text-gray-900 dark:text-white space-y-0.5">
                        {(outputFormat === 'all' || outputFormat === 'hex') && (
                          <div>{result.hex}</div>
                        )}
                        {(outputFormat === 'all' || outputFormat === 'rgb') && (
                          <div>{result.rgb}</div>
                        )}
                        {(outputFormat === 'all' || outputFormat === 'hsl') && (
                          <div>{result.hsl}</div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-red-600 dark:text-red-400">
                    {result.original} - 인식할 수 없는 형식
                  </div>
                )}
              </div>
            ))}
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
          🔄 색상 일괄 변환기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">색상 일괄 변환기는 여러 색상 코드를 한 번에 <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong>로 변환합니다.</strong>{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#FF5733</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">rgb(255,87,51)</code>, RGBA, HSL, HSLA 등 다양한 입력 형식을 자동으로 인식합니다.
          줄바꿈으로 구분하여 <strong>수십 개의 색상</strong>을 동시에 처리할 수 있어 대량 작업에 효율적입니다.
          디자인 시스템 구축, CSS 마이그레이션, 색상 문서화 작업에 유용합니다.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 활용 팁</p>
          <p className="text-purple-800 dark:text-purple-300">
            Figma 컬러 스타일 export를 통째로 붙여넣으면 <strong>RGB·HEX·HSL</strong>이 한 번에 정리되어 디자인 핸드오프가 빨라집니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>입력창에 변환할 색상 코드를 <strong>한 줄에 하나씩</strong> 붙여넣습니다. HEX, RGB, HSL을 섞어 넣어도 줄마다 형식을 따로 판별하고, 빈 줄은 자동으로 건너뜁니다.</li>
          <li>출력 형식에서 <strong>전체·HEX·RGB·HSL</strong> 중 하나를 고릅니다. 화면의 결과 목록과 복사되는 텍스트가 모두 이 선택에 맞춰 바뀝니다.</li>
          <li>결과 영역에서 색상 미리보기 칸, 원본 입력값, 변환값을 나란히 확인합니다. 제목 옆의 (성공 개수/전체 개수)를 보면 몇 줄이 정상 인식됐는지 바로 알 수 있습니다.</li>
          <li><strong>결과 복사</strong> 버튼을 누르면 인식된 색만 줄바꿈으로 이어진 텍스트로 클립보드에 담깁니다. 전체 형식을 골랐다면 한 줄에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">HEX | RGB | HSL</code> 순서로 들어갑니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 지원하는 색상 형식
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">형식</th>
                <th className="text-left py-2 px-2">예시</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX (6자리)</td><td className="font-mono">#FF5733</td><td>가장 일반적, 웹에서 널리 사용</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX (3자리)</td><td className="font-mono">#F53</td><td>축약형, 6자리로 자동 확장</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="font-mono">rgb(255, 87, 51)</td><td>0-255 정수값, 프로그래밍에 유용</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGBA</td><td className="font-mono">rgba(255, 87, 51, 0.5)</td><td>투명도 포함, 알파값은 무시됨</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL</td><td className="font-mono">hsl(14, 100%, 60%)</td><td>색조/채도/명도, 직관적 조정</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 HEX·RGB·HSL 한눈에 비교
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          아래는 같은 색 하나를 세 형식으로 적은 예입니다. 세 형식은 모두 같은 sRGB 색 공간을 다른 방식으로 표기한 것이라 표현할 수 있는 색의 범위는 동일하고, 용도에 따라 편한 쪽을 고르면 됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">형식</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">표기 방식</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">잘 맞는 상황</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">이 도구의 출력</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX</td><td className="py-2 px-2">빨강·초록·파랑을 16진수 두 자리씩</td><td className="py-2 px-2">디자인 툴과 CSS에서 값 주고받기, 짧게 복사하기</td><td className="py-2 px-2 font-mono">#FF5733</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="py-2 px-2">각 채널을 0~255 정수로</td><td className="py-2 px-2">코드에서 채널 값을 직접 계산하거나 캔버스·이미지 처리에 넘길 때</td><td className="py-2 px-2 font-mono">rgb(255, 87, 51)</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL</td><td className="py-2 px-2">색상각 0~360, 채도·명도는 %</td><td className="py-2 px-2">같은 계열의 밝은색·어두운색 단계를 만들거나 테마를 조정할 때</td><td className="py-2 px-2 font-mono">hsl(11, 100%, 60%)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          출력 HEX는 항상 <strong>대문자 6자리</strong>로 통일되고, HSL은 각 값이 <strong>정수로 반올림</strong>됩니다. 그래서 HEX를 HSL로 바꾼 뒤 다시 HEX로 되돌리면 채널 값이 1~2 정도 달라질 수 있습니다. 원본 값이 정확히 유지되어야 하는 브랜드 색은 HEX나 RGB를 기준값으로 보관하는 편이 안전합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 입력 예시: 인식되는 줄과 안 되는 줄
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">입력한 줄</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">결과</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">이유</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">ff5733</td><td className="py-2 px-2 text-green-700 dark:text-green-400">인식</td><td className="py-2 px-2">HEX는 # 기호를 빼도 읽습니다</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">#f53</td><td className="py-2 px-2 text-green-700 dark:text-green-400">인식</td><td className="py-2 px-2">3자리 축약형은 #FF5533으로 확장됩니다</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">background: rgb(52, 152, 219);</td><td className="py-2 px-2 text-green-700 dark:text-green-400">인식</td><td className="py-2 px-2">RGB·HSL은 줄 안에서 함수 부분을 찾아 읽습니다</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">--brand: #FF5733;</td><td className="py-2 px-2 text-red-600 dark:text-red-400">미인식</td><td className="py-2 px-2">HEX는 줄 전체가 색상 코드여야 합니다</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">rgb(255 87 51)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">미인식</td><td className="py-2 px-2">쉼표 없이 공백으로 구분하는 표기는 지원하지 않습니다</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">hsl(14.5, 100%, 60%)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">미인식</td><td className="py-2 px-2">소수점이 들어간 값은 읽지 못합니다</td></tr>
              <tr><td className="py-2 px-2 font-mono">rgb(100%, 0%, 0%)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">미인식</td><td className="py-2 px-2">RGB는 0~255 정수만 받습니다</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>CSS 변수 마이그레이션</strong>: 기존 HEX 30~50개를 HSL로 한 번에 바꾸면 다크모드 토글이 채도/명도 조정만으로 가능해집니다.</li>
          <li><strong>디자인 핸드오프</strong>: Figma의 컬러 스타일 export를 붙여넣으면 개발팀이 쓸 RGB·HEX·HSL을 한 번에 확보할 수 있어 슬랙 핑퐁이 줄어듭니다.</li>
          <li><strong>브랜드 가이드 문서화</strong>: Notion/Confluence 표에 동일한 색을 세 형식으로 나란히 기록하면 인쇄·웹·앱 디자이너 모두 그대로 복사할 수 있습니다.</li>
          <li><strong>레거시 코드 정리</strong>: 10년 된 SCSS 파일에 흩어진 #aaa, #AAA, rgb(170,170,170)을 골라내서 동일한 색이라는 사실을 빠르게 검증할 수 있습니다.</li>
          <li><strong>접근성 점검</strong>: 본문 색을 HSL로 뽑아 보면 L(명도)가 50% 이하인 색은 흰 배경에서 보통 WCAG AA(4.5:1)를 충족합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 입력 시 자주 막히는 케이스
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>3자리 HEX 혼용</strong>: #fff와 #ffffff가 같은 색인지 헷갈릴 때 둘 다 붙여넣고 출력 형식을 HEX(6자리)로 고정하면 한눈에 확인됩니다.</li>
          <li><strong>공백 차이</strong>: rgb(255,87,51)와 rgb(255, 87, 51) 모두 인식되므로 엑셀 표에서 복사한 값도 그대로 사용 가능합니다.</li>
          <li><strong>대소문자</strong>: #FF5733과 #ff5733은 동일 색입니다. 코드 컨벤션 통일을 위해 출력값을 한쪽 케이스로 맞춰 복사하세요.</li>
          <li><strong>CSS 색상명</strong>: tomato, slategray 같은 명명색은 현재 인식하지 않으므로 사전에 HEX로 바꿔 입력해야 합니다.</li>
          <li><strong>한 줄에 여러 색</strong>: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#fff, #000</code>처럼 쉼표로 나열하면 HEX는 인식되지 않고, RGB·HSL은 그 줄의 첫 번째 값만 변환됩니다. 색은 반드시 줄을 나눠 입력하세요.</li>
          <li><strong>범위를 벗어난 값</strong>: RGB 300이나 채도 150%처럼 정상 범위(RGB 0~255, 색상각 0~360, 채도·명도 0~100%)를 넘는 값은 별도 오류 없이 계산되어 엉뚱한 결과가 나올 수 있으니 원본 값을 먼저 확인하세요.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ 실무 작업 흐름 예시
        </h2>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            <strong className="text-gray-900 dark:text-white">디자인 토큰 마이그레이션</strong>: 토큰 파일에서 색상 값만 뽑아 한 줄씩 붙여넣고 출력 형식을 HSL로 바꿔 봅니다. 색상각과 명도가 숫자로 나오기 때문에, 이름은 다르지만 사실상 같은 계열인 토큰이나 명도 단계가 고르지 않은 팔레트를 찾기 쉽습니다. 정리가 끝나면 HEX로 다시 복사해 새 토큰 값으로 쓰면 됩니다.
          </p>
          <p>
            <strong className="text-gray-900 dark:text-white">CSS 변수 정리</strong>: 스타일시트의 rgb()·hsl() 선언은 속성 이름이 붙은 줄째로 붙여넣어도 인식되므로 검색 결과를 그대로 옮겨도 됩니다. 반면 HEX 선언은 값만 남겨야 하니, 에디터에서 HEX 값만 골라 복사한 뒤 넣는 것이 빠릅니다. 결과를 HEX로 통일해 두면 중복 색상을 하나의 변수로 합치는 작업이 훨씬 수월해집니다.
          </p>
        </div>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'RGBA의 투명도는 어떻게 처리되나요?',
            answer: '현재 버전에서는 알파(투명도) 값이 무시되고 RGB 부분만 변환됩니다. 투명도가 중요한 오버레이/그림자 색은 알파값을 따로 메모해 두고 변환 후 다시 결합하는 흐름을 권장합니다.',
          },
          {
            question: '인식되지 않는 색상은 어떻게 표시되나요?',
            answer: '빨간색 배경으로 표시되며 "인식할 수 없는 형식"이라고 안내됩니다. 오타, 닫는 괄호 누락, CSS 색상명(예: red, navy) 사용, 8자리 HEX(#FF5733AA) 등이 흔한 원인입니다.',
          },
          {
            question: '결과를 복사하면 어떤 형식으로 복사되나요?',
            answer: '선택한 출력 형식(HEX, RGB, HSL, 전체)에 따라 줄바꿈으로 구분된 텍스트로 복사됩니다. 구글 시트에 붙여넣으면 한 줄에 한 색이 들어가고, 코드 에디터에서는 그대로 변수 값에 매핑하기 쉽습니다.',
          },
          {
            question: '몇 개까지 한 번에 처리할 수 있나요?',
            answer: '브라우저 메모리에 따라 다르지만, 일반적으로 수백 개 정도까지는 즉시 변환됩니다. 디자인 토큰 전체를 한꺼번에 마이그레이션하기에 충분한 용량입니다.',
          },
          {
            question: '입력한 색상 값이 서버로 전송되나요?',
            answer: '아니요. 변환은 모두 브라우저 안에서 계산되며 입력한 값을 서버로 보내거나 저장하지 않습니다. 사내 디자인 시스템 색상처럼 외부에 공개되지 않은 값도 부담 없이 넣어 볼 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
