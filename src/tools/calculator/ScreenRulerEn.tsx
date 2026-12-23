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

export function ScreenRulerEn() {
  const [isActive, setIsActive] = useState(false);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [currentMeasurement, setCurrentMeasurement] = useState<Partial<Measurement> | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dpi, setDpi] = useState(96);
  const containerRef = useRef<HTMLDivElement>(null);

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
      {/* Controls */}
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <Button onClick={() => setIsActive(!isActive)} variant={isActive ? 'primary' : 'secondary'}>
            {isActive ? 'Stop Measuring' : 'Start Measuring'}
          </Button>
          <Button variant="secondary" onClick={clearAll} disabled={measurements.length === 0}>
            Clear All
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

      {/* Measurement Area */}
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
          {/* Top Ruler */}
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

          {/* Left Ruler */}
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

          {/* Existing Measurements */}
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

          {/* Current Measurement */}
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

          {/* Guide Text */}
          {isActive && measurements.length === 0 && !currentMeasurement && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-gray-400 text-sm">Drag to measure an area</p>
            </div>
          )}
        </div>
      </Card>

      {/* Current Measurement Info */}
      {currentMeasurement && isDragging && (
        <Card variant="bordered" className="p-4 bg-green-50 dark:bg-green-900/20">
          <h3 className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">Measuring</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Width:</span>{' '}
              <strong>{getCurrentWidth().toFixed(0)}px</strong>
              <span className="text-xs text-gray-400 ml-1">({pxToMm(getCurrentWidth()).toFixed(1)}mm)</span>
            </div>
            <div>
              <span className="text-gray-500">Height:</span>{' '}
              <strong>{getCurrentHeight().toFixed(0)}px</strong>
              <span className="text-xs text-gray-400 ml-1">({pxToMm(getCurrentHeight()).toFixed(1)}mm)</span>
            </div>
            <div>
              <span className="text-gray-500">Diagonal:</span>{' '}
              <strong>{getCurrentDiagonal().toFixed(0)}px</strong>
            </div>
          </div>
        </Card>
      )}

      {/* Measurement History */}
      {measurements.length > 0 && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Measurements</h3>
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
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Info */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Click Start and drag to measure areas</p>
        <p>• mm values depend on DPI setting (default 96)</p>
        <p>• For accurate mm measurements, verify your monitor DPI</p>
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
          📏 What is Screen Ruler?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Screen Ruler measures on-screen areas by dragging to get pixel dimensions.</strong>{' '}
          It also converts each measurement to <strong>millimeters</strong> based on your <strong>DPI (dots per inch)</strong> setting.
          Useful for <strong>UI/UX design, web development, and checking image sizes</strong>.
          <strong>Measure multiple areas</strong> one after another and keep a record to compare them.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">No standalone ruler app needed—<strong>measure right in the browser</strong>. Instantly review design specs or margins.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Click <strong>Start Measuring</strong>. The cursor turns into a crosshair over the measurement area.</li>
          <li>Press the mouse button inside the area and drag. Width, height, and diagonal length update live while you drag.</li>
          <li>Release the button to lock the rectangle. It is saved to the <strong>measurement history</strong> with both px and mm values. Tiny clicks of 5px or less in both directions are ignored.</li>
          <li>Delete a single measurement with the ✕ on its corner or the <strong>Remove</strong> button in the list, or wipe everything with <strong>Clear All</strong>.</li>
          <li>To make the mm values match real-world length, enter a calibrated number in the <strong>DPI field</strong> (see the calibration steps below).</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          The top and left rulers show a tick every 10px and a label every 100px, and the background grid uses the same 10px spacing.
          The history is not saved, so it disappears when you reload the page. Copy down any values you need.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💳 Calibrating DPI with a Credit Card
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          On load, the DPI field is filled by measuring one inch as the browser defines it. Because CSS defines 1 inch as exactly 96px, this almost always gives <strong>96</strong>,
          regardless of how large your monitor physically is. The most reliable way to get true millimeters is to calibrate against an object of known size.
          Credit cards, debit cards, and most ID cards follow <strong>ISO/IEC 7810 ID-1 (85.60 × 53.98 mm)</strong>, which makes them a handy reference.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Reset browser zoom to 100%.</li>
          <li>Hold the card against the measurement area and drag a rectangle that matches its long edge.</li>
          <li>Divide the recorded width in px by 3.370 (85.60 mm ÷ 25.4). For example, a width of 340px gives 340 ÷ 3.370 ≈ 101.</li>
          <li>Type that number into the DPI field, then measure the card again and check that it reads close to 85–86 mm.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Strictly speaking, the result is not your panel&apos;s physical PPI. It is <strong>the number of CSS pixels that fit into one real inch at your current scaling and zoom</strong>.
          If you change OS display scaling or browser zoom, calibrate again.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Common Display DPI Values
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Display</th>
                <th className="text-left py-2 px-2">Typical DPI</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Standard Monitor</td><td className="font-mono">96 DPI</td><td>Windows default</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">MacBook Pro</td><td className="font-mono">110-220 DPI</td><td>Retina display</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4K 27-inch</td><td className="font-mono">163 DPI</td><td>High resolution</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Smartphone</td><td className="font-mono">300-500+ DPI</td><td>Ultra high density</td></tr>
              <tr><td className="py-2 px-2 font-medium">Print</td><td className="font-mono">300+ DPI</td><td>Print quality standard</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 CSS Pixels vs. Device Pixels
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          When a measurement looks wrong, the usual cause is that <strong>&quot;pixel&quot; has two meanings</strong>.
          The pixel used on the web (the CSS pixel) is not always the same as a physical dot on the panel (the device pixel).
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Setup</th>
                <th className="text-left py-2 px-2">Scale (DPR)</th>
                <th className="text-left py-2 px-2">Device pixels for 100 CSS px</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Standard monitor</td><td className="font-mono">1x</td><td className="font-mono">100px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Windows scaling 125%</td><td className="font-mono">1.25x</td><td className="font-mono">125px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Mac Retina</td><td className="font-mono">2x</td><td className="font-mono">200px</td></tr>
              <tr><td className="py-1.5 px-2">Recent smartphones</td><td className="font-mono">3x</td><td className="font-mono">300px</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          If a design file was exported <strong>@2x</strong>, a 200px element in the mockup is 100 CSS px on screen.
          When your measurement is exactly half the mockup value, this is almost certainly why.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Accuracy Limits
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>px values are CSS pixels</strong>: On a 2x Retina screen, the panel uses twice as many physical pixels as the number shown.</li>
          <li><strong>mm values depend entirely on DPI</strong>: mm is calculated as (px ÷ DPI) × 25.4. If the DPI is 10% off, every mm value is 10% off too.</li>
          <li><strong>Scaling and zoom change the result</strong>: The same monitor at 100% and 150% OS scaling fits a different number of CSS pixels into a real inch.</li>
          <li><strong>Drag precision</strong>: Placing endpoints by mouse can add an error of 1–2px. Calibrating on the long edge of the card keeps the relative error small.</li>
          <li><strong>Limited area</strong>: Measuring only works inside the on-page area, which is about 320px tall, so larger objects need to be measured in parts.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Converting px, mm, and Inches
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          One inch is exactly 25.4 mm, so <strong>mm = px ÷ DPI × 25.4</strong> and <strong>inches = px ÷ DPI</strong>.
          Here are common values at the default 96 DPI.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">px (96 DPI)</th>
                <th className="text-left py-2 px-2">mm</th>
                <th className="text-left py-2 px-2">Inches</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">1px</td><td className="font-mono">≈ 0.26 mm</td><td className="font-mono">≈ 0.0104 in</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">≈ 3.78px</td><td className="font-mono">1 mm</td><td className="font-mono">≈ 0.039 in</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">96px</td><td className="font-mono">25.4 mm</td><td className="font-mono">1 in</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">100px</td><td className="font-mono">≈ 26.5 mm</td><td className="font-mono">≈ 1.04 in</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          In CSS, 1pt equals 1/72 inch, so at 96 DPI 1pt ≈ 1.33px. That is why 12pt text in a print document corresponds to 16px on screen.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Practical Uses
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Checking buttons and icons</strong>: Confirm that tap targets are at least 44–48px and icons follow fixed sizes such as 24px.</li>
          <li><strong>Getting a feel for spacing</strong>: Use the 10px background grid to see what 8px, 16px, and 24px gaps actually look like.</li>
          <li><strong>Rough real-world lengths</strong>: After card calibration, hold a small part or label against the screen to estimate it in mm. For precise work, use a physical ruler.</li>
          <li><strong>Comparing elements</strong>: Measure similar items one after another and compare the history to spot sizes that are slightly off.</li>
          <li><strong>Spacing consistency</strong>: Odd gaps like 13px or 17px often signal a broken spacing scale. Rounding to multiples of 4 or 8 keeps layouts tidy.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Screen Measurement Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Check DPI</strong>: Calibrate with a card or use your monitor specs for accurate mm measurements</li>
          <li><strong>Watch scaling</strong>: Windows/Mac display scaling affects pixel calculations</li>
          <li><strong>Design review</strong>: Verify margins and button sizes match design specs</li>
          <li><strong>Responsive testing</strong>: Measure element sizes across different resolutions</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why does the DPI field always start at 96?',
            answer: 'Browsers define one CSS inch as exactly 96px, so the automatic value is almost always 96. It does not reflect your physical screen size, so calibrate with a card if you need accurate millimeters.',
          },
          {
            question: 'Can I calculate DPI from my monitor specs instead?',
            answer: 'Yes. Divide the diagonal pixel count (the square root of width² + height²) by the diagonal size in inches to get physical PPI. A 23.8-inch 1920×1080 monitor is about 92.6 PPI. If OS scaling is not 100%, divide by the scaling factor as well to get the CSS-pixel value this tool uses.',
          },
          {
            question: 'Is it accurate when the browser is zoomed?',
            answer: 'No. Browser zoom (Ctrl+scroll) changes the size of a CSS pixel. Measure at 100% zoom, or recalibrate at the zoom level you plan to keep.',
          },
          {
            question: 'Can I measure elements in other apps?',
            answer: 'This tool only works within the measurement area on this page. For other programs or the whole screen, use your OS screenshot tools or a dedicated screen measurement application.',
          },
          {
            question: 'Does it work on phones and tablets?',
            answer: 'It is built around mouse dragging, so a desktop or laptop is recommended. Touch devices may not register measurements correctly.',
          },
        ]}
      />
    </div>
  );
}
