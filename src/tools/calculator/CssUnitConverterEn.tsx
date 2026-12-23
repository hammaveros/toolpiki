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

export function CssUnitConverterEn() {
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

    // Convert to px first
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
        pxValue = inputValue * (96 / 72);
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

    // Convert from px to each unit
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
      {/* Input */}
      <div className="flex gap-2">
        <Input
          label="Value"
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="16"
          className="flex-1"
        />
        <div className="w-24">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Unit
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

      {/* Presets */}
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

      {/* Base Values */}
      <Card variant="bordered" className="p-4">
        <p className="text-sm font-medium mb-3">Base Values</p>
        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Root font-size (px)"
            type="number"
            value={baseFontSize}
            onChange={(e) => setBaseFontSize(e.target.value)}
            placeholder="16"
          />
          <Input
            label="Viewport width (px)"
            type="number"
            value={viewportWidth}
            onChange={(e) => setViewportWidth(e.target.value)}
            placeholder="1920"
          />
          <Input
            label="Viewport height (px)"
            type="number"
            value={viewportHeight}
            onChange={(e) => setViewportHeight(e.target.value)}
            placeholder="1080"
          />
        </div>
      </Card>

      {/* Results */}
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

      {/* Reference */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• rem/em: Based on root font-size (default 16px)</p>
        <p>• vw/vh: 1% of viewport width/height</p>
        <p>• pt: Print points (1pt = 1/72 inch)</p>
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
          📏 What is CSS Unit Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">CSS Unit Converter transforms between px, rem, em, pt, vw, and vh units used in web development.</strong>{' '}
          It calculates accurate conversions based on <strong>root font-size (default 16px)</strong> and <strong>viewport dimensions</strong>.
          Essential for <strong>responsive design, accessible font sizing</strong>, and mobile/desktop layouts.
          Copy converted CSS values with <strong>one click</strong> to paste directly into your code.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Use <strong>rem</strong> for accessible fonts, <strong>em</strong> for component-relative sizing, and <strong>vw/vh</strong> for viewport-based layouts.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 CSS Unit Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Unit</th>
                <th className="text-left py-2 px-2">Reference</th>
                <th className="text-left py-2 px-2">Characteristics</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">px</td><td>Fixed pixel</td><td>Absolute unit, responds only to browser zoom</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">rem</td><td>Root font-size</td><td>Based on html element, consistent scaling</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">em</td><td>Parent font-size</td><td>Compounds when nested, relative scaling</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">vw</td><td>Viewport width</td><td>Responsive to screen width</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">vh</td><td>Viewport height</td><td>Responsive to screen height</td></tr>
              <tr><td className="py-2 px-2 font-medium">pt</td><td>1/72 inch</td><td>For print media, not recommended for web</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 CSS Unit Best Practices
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Font sizes</strong>: Use rem for accessibility (respects user settings)</li>
          <li><strong>Layouts</strong>: vw/vh for responsive design; use dvh for mobile address bar issues</li>
          <li><strong>Spacing</strong>: rem or px for consistency in margins and padding</li>
          <li><strong>Media queries</strong>: em recommended (better response to browser zoom)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Enter a value</strong>: Type the number you want to convert and pick its source unit (px, rem, em, pt, vw or vh) from the dropdown.</li>
          <li><strong>Use a preset</strong>: The 8px, 12px, 14px, 16px, 20px, 24px, 32px, 1rem, 1.5rem and 2rem buttons fill in both the value and the unit in one click.</li>
          <li><strong>Adjust the base values</strong>: If your project does not use a 16px root font-size, change it here. For vw and vh results, enter the viewport width and height you are designing for. The defaults are 1920 by 1080.</li>
          <li><strong>Read and copy</strong>: All six units appear as cards, and the unit you typed in is highlighted with a blue ring. The copy button on each card copies the value with its unit attached, such as 0.8750rem.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Under the hood, the converter first turns your input into pixels and then divides that pixel value into every other unit. Pixels and points are shown with two decimal places, while rem, em, vw and vh are shown with four, so round them to whatever precision your codebase prefers.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Quick Conversion Table
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          These values assume a 16px root font-size and a 1920 by 1080 viewport. Changing the base values changes the rem, vw and vh columns accordingly.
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
          🛠️ Real-World Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Turning a design mockup into code</strong>: Design tools usually hand you font sizes and spacing in pixels. Converting them to rem means the whole layout scales when a visitor raises the default font size in their browser.</li>
          <li><strong>Sizing for a specific device width</strong>: Set the viewport width to a phone size such as 375 and you will see that 16px equals about 4.2667vw at that width.</li>
          <li><strong>Planning hero section heights</strong>: On a 1080px tall screen, enter 540px and the vh card shows 50vh, which helps you check viewport-based section heights before writing CSS.</li>
          <li><strong>Print stylesheets</strong>: When an @media print block uses points, you can map your screen pixel values to pt. For example, 16px is 12pt.</li>
          <li><strong>Projects using the 62.5% trick</strong>: If your html font-size is set to 10px, change the root font-size field to 10 and every rem result follows that base.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ♿ Choosing Units with Accessibility in Mind
        </h2>
        <p className="text-sm leading-relaxed">
          Many people with low vision raise their browser&apos;s default font size to 18px or 20px. Body text set in fixed pixels ignores that preference, while text set in rem respects it.
          WCAG success criterion 1.4.4 (Resize Text) asks that text can be scaled up to 200% without assistive technology and without losing content or functionality, so relative units for text and key spacing are the safer choice.
          Font sizes defined only in vw can fail to grow when the user zooms, which is why many developers wrap them in clamp() with rem-based minimum and maximum values.
          Values that should stay thin regardless of zoom, such as border widths, are fine to keep in px.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between rem and em?',
            answer: 'rem is based on the root (html) element font-size, while em is based on the parent element font-size. rem maintains consistent sizing, while em compounds when nested, making calculations harder to predict.',
          },
          {
            question: 'What is the mobile vh issue?',
            answer: 'On mobile browsers, the vh value changes when the address bar appears or disappears, causing layout jumps. Use CSS dvh (dynamic viewport height) or svh (small viewport height) to solve this issue.',
          },
          {
            question: 'Why is 16px the default?',
            answer: 'Most browsers set their default font-size to 16px. Therefore 1rem = 16px. Some developers use the 62.5% trick (setting html font-size to 62.5%) to make 1rem = 10px for easier calculations.',
          },
          {
            question: 'Why do rem and em show the same result here?',
            answer: 'The converter cannot know the actual font-size of a parent element, so it uses the root font-size you entered as the reference for em as well. If the parent element has a different font size, enter that value in the root font-size field and read the em card.',
          },
          {
            question: 'Are my values sent to a server?',
            answer: 'No. Every calculation runs instantly in your browser, and the numbers and base values you enter are never sent anywhere.',
          },
        ]}
      />
    </div>
  );
}
