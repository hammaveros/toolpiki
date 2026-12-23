'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

interface Measurement {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  width: number;
  height: number;
  diagonal: number;
}

export function ScreenRuler() {
  const [isActive, setIsActive] = useState(false);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [currentMeasurement, setCurrentMeasurement] = useState<Partial<Measurement> | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dpi, setDpi] = useState(96);
  const containerRef = useRef<HTMLDivElement>(null);

  // DPI 자동 감지 시도
  useEffect(() => {
    const testDiv = document.createElement('div');
    testDiv.style.width = '1in';
    testDiv.style.height = '1in';
    testDiv.style.position = 'absolute';
    testDiv.style.left = '-100%';
    document.body.appendChild(testDiv);
    const detectedDpi = testDiv.offsetWidth;
    document.body.removeChild(testDiv);
    if (detectedDpi > 0) setDpi(detectedDpi);
  }, []);

  const pxToMm = useCallback((px: number) => (px / dpi) * 25.4, [dpi]);
  const pxToInch = useCallback((px: number) => px / dpi, [dpi]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isActive) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDragging(true);
    setCurrentMeasurement({
      id: Date.now().toString(),
      startX: x,
      startY: y,
      endX: x,
      endY: y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !currentMeasurement) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentMeasurement((prev) => ({
      ...prev,
      endX: x,
      endY: y,
    }));
  };

  const handleMouseUp = () => {
    if (!isDragging || !currentMeasurement) return;

    const width = Math.abs((currentMeasurement.endX || 0) - (currentMeasurement.startX || 0));
    const height = Math.abs((currentMeasurement.endY || 0) - (currentMeasurement.startY || 0));
    const diagonal = Math.sqrt(width * width + height * height);

    if (width > 5 || height > 5) {
      setMeasurements((prev) => [
        ...prev,
        {
          ...(currentMeasurement as Measurement),
          width,
          height,
          diagonal,
        },
      ]);
    }

    setIsDragging(false);
    setCurrentMeasurement(null);
  };

  const removeMeasurement = (id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  };

  const clearAll = () => {
    setMeasurements([]);
  };

  const getCurrentWidth = () => Math.abs((currentMeasurement?.endX || 0) - (currentMeasurement?.startX || 0));
  const getCurrentHeight = () => Math.abs((currentMeasurement?.endY || 0) - (currentMeasurement?.startY || 0));
  const getCurrentDiagonal = () => Math.sqrt(getCurrentWidth() ** 2 + getCurrentHeight() ** 2);

  return (
    <div className="space-y-4">
      {/* 컨트롤 */}
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <Button onClick={() => setIsActive(!isActive)} variant={isActive ? 'primary' : 'secondary'}>
            {isActive ? '측정 중지' : '측정 시작'}
          </Button>
          <Button variant="secondary" onClick={clearAll} disabled={measurements.length === 0}>
            전체 삭제
          </Button>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-gray-500">DPI:</span>
            <input
              type="number"
              value={dpi}
              onChange={(e) => setDpi(parseInt(e.target.value) || 96)}
              className="w-20 px-2 py-1 text-sm border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
        </div>
      </Card>

      {/* 측정 영역 */}
      <Card variant="bordered" className="p-0 overflow-hidden">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`relative h-80 bg-gray-50 dark:bg-gray-900 ${
            isActive ? 'cursor-crosshair' : 'cursor-default'
          }`}
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '10px 10px',
          }}
        >
          {/* 눈금자 (상단) */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex">
            {Array.from({ length: 80 }).map((_, i) => (
              <div key={i} className="relative flex-shrink-0" style={{ width: 10 }}>
                {i % 10 === 0 && (
                  <>
                    <div className="absolute bottom-0 left-0 w-px h-4 bg-gray-400" />
                    <span className="absolute top-0 left-0.5 text-[8px] text-gray-400">{i * 10}</span>
                  </>
                )}
                {i % 5 === 0 && i % 10 !== 0 && <div className="absolute bottom-0 left-0 w-px h-2 bg-gray-300" />}
              </div>
            ))}
          </div>

          {/* 눈금자 (좌측) */}
          <div className="absolute top-6 left-0 bottom-0 w-6 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
            {Array.from({ length: 30 }).map((_, i) => (
              <div key={i} className="relative flex-shrink-0" style={{ height: 10 }}>
                {i % 10 === 0 && (
                  <>
                    <div className="absolute right-0 top-0 h-px w-4 bg-gray-400" />
                    <span className="absolute left-0.5 -top-1 text-[8px] text-gray-400">{i * 10}</span>
                  </>
                )}
                {i % 5 === 0 && i % 10 !== 0 && <div className="absolute right-0 top-0 h-px w-2 bg-gray-300" />}
              </div>
            ))}
          </div>

          {/* 기존 측정 표시 */}
          {measurements.map((m) => {
            const left = Math.min(m.startX, m.endX) + 24;
            const top = Math.min(m.startY, m.endY) + 24;
            return (
              <div
                key={m.id}
                className="absolute border-2 border-blue-500 bg-blue-500/10"
                style={{ left, top, width: m.width, height: m.height }}
              >
                <button
                  onClick={() => removeMeasurement(m.id)}
                  className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
                <div className="absolute -bottom-6 left-0 text-xs bg-blue-600 text-white px-1 rounded whitespace-nowrap">
                  {m.width.toFixed(0)}×{m.height.toFixed(0)}px
                </div>
              </div>
            );
          })}

          {/* 현재 측정 중인 영역 */}
          {currentMeasurement && isDragging && (
            <div
              className="absolute border-2 border-dashed border-green-500 bg-green-500/10"
              style={{
                left: Math.min(currentMeasurement.startX || 0, currentMeasurement.endX || 0) + 24,
                top: Math.min(currentMeasurement.startY || 0, currentMeasurement.endY || 0) + 24,
                width: getCurrentWidth(),
                height: getCurrentHeight(),
              }}
            >
              <div className="absolute -bottom-6 left-0 text-xs bg-green-600 text-white px-1 rounded whitespace-nowrap">
                {getCurrentWidth().toFixed(0)}×{getCurrentHeight().toFixed(0)}px
              </div>
            </div>
          )}

          {/* 안내 문구 */}
          {isActive && measurements.length === 0 && !currentMeasurement && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-gray-400 text-sm">드래그하여 영역을 측정하세요</p>
            </div>
          )}
        </div>
      </Card>

      {/* 현재 측정값 */}
      {currentMeasurement && isDragging && (
        <Card variant="bordered" className="p-4 bg-green-50 dark:bg-green-900/20">
          <h3 className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">측정 중</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">너비:</span>{' '}
              <strong>{getCurrentWidth().toFixed(0)}px</strong>
              <span className="text-xs text-gray-400 ml-1">({pxToMm(getCurrentWidth()).toFixed(1)}mm)</span>
            </div>
            <div>
              <span className="text-gray-500">높이:</span>{' '}
              <strong>{getCurrentHeight().toFixed(0)}px</strong>
              <span className="text-xs text-gray-400 ml-1">({pxToMm(getCurrentHeight()).toFixed(1)}mm)</span>
            </div>
            <div>
              <span className="text-gray-500">대각선:</span>{' '}
              <strong>{getCurrentDiagonal().toFixed(0)}px</strong>
            </div>
          </div>
        </Card>
      )}

      {/* 측정 기록 */}
      {measurements.length > 0 && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">측정 기록</h3>
          <div className="space-y-2">
            {measurements.map((m, i) => (
              <div key={m.id} className="flex items-center justify-between text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">
                <span className="text-gray-500">#{i + 1}</span>
                <span>
                  <strong>{m.width.toFixed(0)}</strong> × <strong>{m.height.toFixed(0)}</strong> px
                </span>
                <span className="text-gray-400">
                  ({pxToMm(m.width).toFixed(1)} × {pxToMm(m.height).toFixed(1)} mm)
                </span>
                <button onClick={() => removeMeasurement(m.id)} className="text-red-500 hover:text-red-700">
                  삭제
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 설명 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 측정 시작 버튼을 누르고 영역을 드래그하세요</p>
        <p>• mm 단위는 DPI 설정에 따라 달라집니다 (기본 96)</p>
        <p>• 정확한 mm 측정을 위해 모니터 DPI를 확인하세요</p>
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
          📏 화면 자란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">화면 자는 모니터에서 영역을 드래그하여 픽셀 단위로 크기를 측정하는 도구입니다.</strong>{' '}
          <strong>DPI(인치당 픽셀 수)</strong> 설정을 기준으로 측정값을 <strong>mm 단위</strong>로도 환산해 보여줍니다.
          <strong>UI/UX 디자인, 웹 개발, 이미지 크기 확인</strong> 등에 유용한 도구입니다.
          <strong>여러 영역을 연달아 측정</strong>하고 기록으로 남겨 서로 비교할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">설치형 자 앱 없이 <strong>브라우저에서 바로 측정</strong>. 디자인 검수나 마진 확인이 즉시 가능합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>측정 시작</strong> 버튼을 누르면 측정 영역의 커서가 십자 모양으로 바뀝니다.</li>
          <li>측정 영역 안에서 마우스를 누른 채 드래그합니다. 드래그하는 동안 너비·높이·대각선 길이가 실시간으로 표시됩니다.</li>
          <li>마우스 버튼을 놓으면 사각형이 고정되고 <strong>측정 기록</strong>에 px와 mm 값이 함께 저장됩니다. 가로·세로 모두 5px 이하인 짧은 클릭은 기록되지 않습니다.</li>
          <li>필요 없는 측정은 사각형 모서리의 ✕ 버튼이나 기록의 <strong>삭제</strong> 버튼으로 지우고, <strong>전체 삭제</strong>로 한 번에 비울 수 있습니다.</li>
          <li>mm 값을 실제 길이에 맞추고 싶다면 아래 보정 방법으로 구한 값을 <strong>DPI 입력칸</strong>에 넣습니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          상단과 좌측 눈금은 10px마다 작은 칸, 100px마다 숫자가 표시되며 배경 격자도 10px 간격입니다.
          측정 기록은 페이지를 새로고침하면 사라지므로 필요한 값은 따로 메모해 두세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💳 신용카드로 DPI 보정하기
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          처음 열면 DPI는 브라우저 기준 1인치 크기로 자동 설정되는데, CSS에서 1인치는 항상 96px로 정의되어 있어 대부분 <strong>96</strong>이 들어갑니다.
          이 값은 실제 모니터의 물리적 크기와 무관하므로, mm 값을 실제 자와 맞추려면 크기가 정해진 물건으로 직접 보정하는 것이 가장 확실합니다.
          신용카드·체크카드·교통카드는 국제 규격 <strong>ISO/IEC 7810 ID-1(85.60 × 53.98 mm)</strong>을 따르기 때문에 기준으로 쓰기 좋습니다.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>브라우저 확대/축소를 100%로 맞춥니다.</li>
          <li>카드를 측정 영역 위에 대고, 카드의 긴 변 양 끝에 맞춰 사각형을 드래그합니다.</li>
          <li>기록된 너비(px)를 3.370(85.60mm ÷ 25.4)으로 나눕니다. 예를 들어 너비가 340px이면 340 ÷ 3.370 ≈ 101이 됩니다.</li>
          <li>계산한 값을 DPI 칸에 입력한 뒤 카드를 다시 재어 85~86mm 근처로 나오는지 확인합니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          이렇게 구한 값은 엄밀히 말해 모니터의 물리 PPI가 아니라 <strong>현재 화면 배율과 브라우저 상태에서 실제 1인치에 들어가는 CSS 픽셀 수</strong>입니다.
          그래서 OS 배율이나 브라우저 확대 비율을 바꾸면 보정을 다시 해야 합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 주요 해상도별 DPI
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">디스플레이</th>
                <th className="text-left py-2 px-2">일반 DPI</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">일반 모니터</td><td className="font-mono">96 DPI</td><td>Windows 기본값</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">MacBook Pro</td><td className="font-mono">110-220 DPI</td><td>Retina 디스플레이</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4K 27인치</td><td className="font-mono">163 DPI</td><td>고해상도</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">스마트폰</td><td className="font-mono">300-500+ DPI</td><td>초고밀도</td></tr>
              <tr><td className="py-2 px-2 font-medium">인쇄물</td><td className="font-mono">300+ DPI</td><td>출력 품질 기준</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 CSS 픽셀과 실제 픽셀
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          측정값이 예상과 다를 때는 대부분 <strong>픽셀의 정의가 두 가지</strong>라는 점이 원인입니다.
          웹에서 말하는 픽셀(CSS 픽셀)과 화면의 물리적 점(디바이스 픽셀)은 다를 수 있습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">환경</th>
                <th className="text-left py-2 px-2">배율(DPR)</th>
                <th className="text-left py-2 px-2">CSS 100px의 실제 픽셀</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">일반 모니터</td><td className="font-mono">1x</td><td className="font-mono">100px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">윈도우 배율 125%</td><td className="font-mono">1.25x</td><td className="font-mono">125px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">맥 레티나</td><td className="font-mono">2x</td><td className="font-mono">200px</td></tr>
              <tr><td className="py-1.5 px-2">최신 스마트폰</td><td className="font-mono">3x</td><td className="font-mono">300px</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          디자인 시안이 <strong>@2x로 제작된 경우</strong>, 시안의 200px 요소가 실제 화면에서는 CSS 100px입니다.
          시안 수치와 측정값이 정확히 두 배 차이 난다면 이 경우일 가능성이 높습니다.
          측정 전에 <strong>브라우저 확대/축소를 100%로 되돌리는 것</strong>도 중요합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 화면 자의 정확도 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>px 값은 CSS 픽셀 기준</strong>: 표시되는 px는 브라우저가 쓰는 CSS 픽셀입니다. 레티나처럼 배율이 2배인 화면에서는 물리 픽셀이 그 두 배입니다.</li>
          <li><strong>mm 값은 DPI 입력에 전적으로 의존</strong>: mm는 (px ÷ DPI) × 25.4로 계산합니다. DPI가 실제와 10% 어긋나면 mm 값도 10% 어긋납니다.</li>
          <li><strong>배율·확대가 바뀌면 다시 보정</strong>: 같은 모니터라도 OS 배율 100%와 150%에서 실제 1인치에 들어가는 CSS 픽셀 수가 달라집니다.</li>
          <li><strong>드래그 오차</strong>: 마우스로 끝점을 맞추므로 1~2px 정도의 오차는 생길 수 있습니다. 긴 변을 기준으로 보정하면 상대 오차가 줄어듭니다.</li>
          <li><strong>측정 영역 크기 제한</strong>: 측정은 페이지 안의 측정 영역(높이 약 320px)에서만 가능하므로, 그보다 큰 대상은 나눠서 재야 합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 px·mm·인치 환산
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          1인치는 정확히 25.4mm입니다. 따라서 <strong>mm = px ÷ DPI × 25.4</strong>, <strong>인치 = px ÷ DPI</strong>로 계산할 수 있습니다.
          기본값 96 DPI일 때의 대표적인 환산값은 다음과 같습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">px (96 DPI)</th>
                <th className="text-left py-2 px-2">mm</th>
                <th className="text-left py-2 px-2">인치</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">1px</td><td className="font-mono">약 0.26mm</td><td className="font-mono">약 0.0104in</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">약 3.78px</td><td className="font-mono">1mm</td><td className="font-mono">약 0.039in</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">96px</td><td className="font-mono">25.4mm</td><td className="font-mono">1in</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">100px</td><td className="font-mono">약 26.5mm</td><td className="font-mono">약 1.04in</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          참고로 CSS에서 1pt는 1/72인치이므로 96 DPI 기준 1pt ≈ 1.33px입니다. 인쇄용 문서의 12pt 글자는 화면에서 16px에 해당합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 디자인 검수에 자주 쓰이는 기준
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          측정한 값이 적절한지 판단할 때 참고할 만한 일반적인 기준입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">권장 크기</th>
                <th className="text-left py-2 px-2">이유</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">터치 영역</td><td className="font-mono">44~48px 이상</td><td>손가락으로 정확히 누를 수 있는 최소 크기</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">본문 글자</td><td className="font-mono">16px 이상</td><td>모바일에서 확대 없이 읽히는 기준</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">여백 단위</td><td className="font-mono">4 또는 8의 배수</td><td>일관된 간격 체계 유지</td></tr>
              <tr><td className="py-1.5 px-2">본문 한 줄 길이</td><td className="font-mono">45~75자</td><td>시선 이동이 편한 범위</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          여백이 <strong>13px, 17px처럼 어중간한 값</strong>으로 측정된다면 간격 체계가 무너졌다는 신호일 수 있습니다.
          8px 단위로 정리하면 화면 전체의 리듬이 눈에 띄게 정돈됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 활용 사례
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>버튼·아이콘 크기 점검</strong>: 터치 영역이 44px 이상인지, 아이콘이 24px 같은 정해진 크기로 맞춰졌는지 빠르게 확인합니다.</li>
          <li><strong>격자 기준 간격 감 잡기</strong>: 배경의 10px 격자를 기준으로 8px·16px·24px 간격이 실제로 어느 정도인지 눈으로 익힐 수 있습니다.</li>
          <li><strong>대략적인 실물 길이 확인</strong>: 카드로 보정한 뒤 작은 부품이나 라벨 길이를 화면에 대고 mm로 가늠해 볼 수 있습니다. 정밀 측정이 필요하면 실제 자를 쓰세요.</li>
          <li><strong>여러 요소 비교</strong>: 비슷한 요소를 차례로 재서 기록을 나란히 보면 크기가 미묘하게 다른 곳을 찾기 쉽습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 화면 측정 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>DPI 확인</strong>: 정확한 mm 측정을 위해 카드 보정이나 모니터 사양으로 DPI 확인</li>
          <li><strong>배율 주의</strong>: Windows/Mac 화면 배율이 100%가 아니면 픽셀 계산이 달라짐</li>
          <li><strong>디자인 검수</strong>: 시안의 여백, 버튼 크기가 디자인 스펙과 일치하는지 확인</li>
          <li><strong>반응형 테스트</strong>: 다양한 해상도에서 요소 크기 변화 측정</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'DPI 칸이 처음부터 96으로 나오는 이유는 뭔가요?',
            answer: '브라우저에서 1인치(CSS 인치)는 항상 96px로 정의되어 있어 자동 감지 값이 대부분 96이 됩니다. 실제 모니터 크기를 반영한 값이 아니므로 mm를 정확히 보려면 카드 보정으로 직접 입력하세요.',
          },
          {
            question: '모니터 사양으로 DPI를 계산할 수도 있나요?',
            answer: '가능합니다. 대각선 픽셀 수(√(가로² + 세로²))를 화면 대각선 인치로 나누면 물리 PPI가 나옵니다. 예: 23.8인치 FHD는 약 92.6 PPI입니다. 다만 OS 배율이 100%가 아니면 그 배율로 한 번 더 나눠야 CSS 픽셀 기준 값이 됩니다.',
          },
          {
            question: '브라우저 확대/축소 시에도 정확한가요?',
            answer: '아닙니다. 브라우저 확대/축소(Ctrl+휠)는 CSS 픽셀 크기 자체를 바꿉니다. 100% 배율에서 측정하거나, 확대 상태를 유지할 거라면 그 상태에서 다시 보정하세요.',
          },
          {
            question: '다른 앱이나 화면 전체도 측정할 수 있나요?',
            answer: '이 도구는 웹 페이지 안의 측정 영역에서만 작동합니다. 다른 프로그램 화면을 재려면 OS의 스크린 캡처 도구나 전용 화면 측정 앱을 사용하세요.',
          },
          {
            question: '스마트폰에서도 쓸 수 있나요?',
            answer: '현재는 마우스 드래그 방식으로 동작하므로 PC 환경을 권장합니다. 터치 기기에서는 측정이 정상적으로 되지 않을 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
