'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

// #RGB / #RRGGBB (with or without '#', case-insensitive) -> '#RRGGBB', or null if invalid
const normalizeHex = (input: string): string | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h}`;
};

export function ContrastCheckerEn() {
  const [foreground, setForeground] = useState('#000000');
  const [background, setBackground] = useState('#ffffff');

  const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalizeHex(hex) ?? '');
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  const getLuminance = (r: number, g: number, b: number): number => {
    const [rs, gs, bs] = [r, g, b].map((c) => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const contrastRatio = useMemo(() => {
    const fg = hexToRgb(foreground);
    const bg = hexToRgb(background);

    if (!fg || !bg) return 0;

    const l1 = getLuminance(fg.r, fg.g, fg.b);
    const l2 = getLuminance(bg.r, bg.g, bg.b);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
  }, [foreground, background]);

  const wcagResults = useMemo(() => {
    return {
      aaLarge: contrastRatio >= 3,
      aaSmall: contrastRatio >= 4.5,
      aaaLarge: contrastRatio >= 4.5,
      aaaSmall: contrastRatio >= 7,
    };
  }, [contrastRatio]);

  const swapColors = () => {
    const temp = foreground;
    setForeground(background);
    setBackground(temp);
  };

  const presets = [
    { name: 'Default', fg: '#000000', bg: '#ffffff' },
    { name: 'Dark Mode', fg: '#e5e7eb', bg: '#1f2937' },
    { name: 'Link', fg: '#2563eb', bg: '#ffffff' },
    { name: 'Warning', fg: '#ffffff', bg: '#dc2626' },
    { name: 'Success', fg: '#ffffff', bg: '#16a34a' },
    { name: 'Low Contrast', fg: '#9ca3af', bg: '#f3f4f6' },
  ];

  const getGradeColor = (ratio: number): string => {
    if (ratio >= 7) return 'text-green-600 dark:text-green-400';
    if (ratio >= 4.5) return 'text-blue-600 dark:text-blue-400';
    if (ratio >= 3) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getGrade = (ratio: number): string => {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA Large';
    return 'Fail';
  };

  return (
    <div className="space-y-2">
      {/* Preview */}
      <Card variant="bordered" className="p-6 text-center" style={{ backgroundColor: normalizeHex(background) ?? background }}>
        <p style={{ color: normalizeHex(foreground) ?? foreground }} className="text-4xl font-bold mb-2">
          ABC 123 XYZ
        </p>
        <p style={{ color: normalizeHex(foreground) ?? foreground }} className="text-lg mb-2">
          Regular text example.
        </p>
        <p style={{ color: normalizeHex(foreground) ?? foreground }} className="text-sm">
          Small text example. The quick brown fox jumps over the lazy dog.
        </p>
      </Card>

      {/* Contrast Ratio Display */}
      <Card variant="bordered" className="p-6 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Contrast Ratio</p>
        <p className={`text-5xl font-bold ${getGradeColor(contrastRatio)}`}>
          {contrastRatio.toFixed(2)}:1
        </p>
        <p className={`text-xl font-medium mt-2 ${getGradeColor(contrastRatio)}`}>
          {getGrade(contrastRatio)}
        </p>
      </Card>

      {/* Presets */}
      <div className="flex gap-1 flex-wrap">
        {presets.map((preset) => (
          <Button
            key={preset.name}
            variant="secondary"
            size="sm"
            onClick={() => {
              setForeground(preset.fg);
              setBackground(preset.bg);
            }}
          >
            {preset.name}
          </Button>
        ))}
      </div>

      {/* Color Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <Card variant="bordered" className="p-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Foreground (Text)
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={normalizeHex(foreground) ?? '#000000'}
              onChange={(e) => setForeground(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <Input
              value={foreground}
              onChange={(e) => setForeground(e.target.value)}
              className="font-mono"
            />
          </div>
        </Card>

        <Button variant="secondary" onClick={swapColors} className="hidden sm:flex h-10 mb-4">
          ↔
        </Button>

        <Card variant="bordered" className="p-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Background
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={normalizeHex(background) ?? '#ffffff'}
              onChange={(e) => setBackground(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <Input
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="font-mono"
            />
          </div>
        </Card>
      </div>

      <Button variant="secondary" onClick={swapColors} className="sm:hidden w-full">
        ↔ Swap Colors
      </Button>

      {/* WCAG Results */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          WCAG 2.1 Accessibility Guidelines
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded ${wcagResults.aaSmall ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <p className="text-sm font-medium">AA Normal Text</p>
            <p className="text-xs text-gray-500">Requires 4.5:1</p>
            <p className={`font-bold ${wcagResults.aaSmall ? 'text-green-600' : 'text-red-600'}`}>
              {wcagResults.aaSmall ? 'Pass' : 'Fail'}
            </p>
          </div>
          <div className={`p-3 rounded ${wcagResults.aaLarge ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <p className="text-sm font-medium">AA Large Text</p>
            <p className="text-xs text-gray-500">Requires 3:1</p>
            <p className={`font-bold ${wcagResults.aaLarge ? 'text-green-600' : 'text-red-600'}`}>
              {wcagResults.aaLarge ? 'Pass' : 'Fail'}
            </p>
          </div>
          <div className={`p-3 rounded ${wcagResults.aaaSmall ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <p className="text-sm font-medium">AAA Normal Text</p>
            <p className="text-xs text-gray-500">Requires 7:1</p>
            <p className={`font-bold ${wcagResults.aaaSmall ? 'text-green-600' : 'text-red-600'}`}>
              {wcagResults.aaaSmall ? 'Pass' : 'Fail'}
            </p>
          </div>
          <div className={`p-3 rounded ${wcagResults.aaaLarge ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <p className="text-sm font-medium">AAA Large Text</p>
            <p className="text-xs text-gray-500">Requires 4.5:1</p>
            <p className={`font-bold ${wcagResults.aaaLarge ? 'text-green-600' : 'text-red-600'}`}>
              {wcagResults.aaaLarge ? 'Pass' : 'Fail'}
            </p>
          </div>
        </div>
      </Card>

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p><strong>Large text:</strong> 18pt (24px) or larger, or 14pt (18.67px) bold or larger</p>
        <p><strong>Normal text:</strong> All other text</p>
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
          ♿ What is Contrast Checker?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Contrast Checker measures the <strong>luminance contrast ratio</strong> between text and background colors for web accessibility testing.</strong>{' '}
          It verifies compliance with <strong>WCAG 2.1</strong> standards in real-time, showing <strong>AA and AAA</strong> level pass/fail status.
          Ensuring content is readable for users with visual impairments is both a best practice and often a <strong>legal requirement</strong>.
          Testing contrast ratios during the design phase helps prevent accessibility issues before deployment.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ WCAG Standards</p>
          <p className="text-amber-800 dark:text-amber-300">
            Normal text requires <strong>4.5:1</strong> (AA), large text <strong>3:1</strong>, and <strong>UI components</strong> like button borders and icons also need 3:1 against adjacent backgrounds (SC 1.4.11).
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>In the <strong>Foreground (Text)</strong> field, pick a color with the color picker or type a 6-digit HEX code such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#2563eb</code>.</li>
          <li>Set the <strong>Background</strong> color the same way. You can paste HEX values straight from your design file.</li>
          <li>Check the live preview at the top to see how large, regular, and small text actually look on that background.</li>
          <li>Read the contrast ratio and grade (AAA, AA, AA Large, or Fail), then review the four WCAG 2.1 cards to see which criteria pass.</li>
          <li>Use the <strong>swap button</strong> to flip foreground and background. The ratio stays the same because it does not depend on order, but the preview helps you compare an inverted design.</li>
          <li>Click a <strong>preset</strong> (Default, Dark Mode, Link, Warning, Success, Low Contrast) to load a common pairing instantly.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 WCAG Contrast Ratio Requirements
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Level</th>
                <th className="text-left py-2 px-2">Normal Text</th>
                <th className="text-left py-2 px-2">Large Text</th>
                <th className="text-left py-2 px-2">Application</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium text-yellow-600">AA</td><td>4.5:1 minimum</td><td>3:1 minimum</td><td>Minimum standard (legal requirement)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium text-green-600">AAA</td><td>7:1 minimum</td><td>4.5:1 minimum</td><td>Enhanced accessibility</td></tr>
              <tr><td className="py-2 px-2 font-medium text-gray-500">Note</td><td colSpan={3}>Large text = 18pt (24px)+ or 14pt (18.67px) Bold+</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Accessible Design Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Body text</strong>: Meet AA (4.5:1) minimum, aim for AAA (7:1) when possible. Gray #767676 on white is exactly 4.54:1, a classic borderline case.</li>
          <li><strong>Placeholders</strong>: Keep hint text at 3:1 or higher. The light gray #CCCCCC on white is only 1.61:1.</li>
          <li><strong>Error messages</strong>: Use red color + icons to avoid relying on color alone</li>
          <li><strong>Link text</strong>: Add underline or bold to distinguish from surrounding text</li>
          <li><strong>Dark mode</strong>: Apply the same contrast standards as light mode</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 How the Contrast Ratio Is Calculated
        </h2>
        <p className="text-sm leading-relaxed">
          The ratio is computed as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">(L1 + 0.05) / (L2 + 0.05)</code>, where L1 is the <strong>relative luminance</strong> of the lighter color and L2 that of the darker one.
          Relative luminance is found by converting each sRGB channel to a linear value (gamma correction) and taking a weighted sum: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">0.2126 R + 0.7152 G + 0.0722 B</code>.
          Green gets the largest weight because human vision is most sensitive to it. That is why pure yellow (<code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#FFFF00</code>) on white scores only <strong>1.07:1</strong> and is nearly invisible.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          Luminance ranges from 0 (pure black) to 1 (pure white), so the ratio always falls between 1:1 (identical colors) and 21:1 (black on white).
          The 0.05 offset accounts for ambient light and screen flare.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎨 Preset Pairings Compared
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Here are the built-in presets run through the same formula, rounded to two decimal places.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Preset</th>
                <th className="text-left py-2 px-2">Text / Background</th>
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Default</td><td className="py-2 px-2 font-mono">#000000 / #ffffff</td><td className="py-2 px-2">21.00:1</td><td className="py-2 px-2">AAA (maximum)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Dark Mode</td><td className="py-2 px-2 font-mono">#e5e7eb / #1f2937</td><td className="py-2 px-2">11.86:1</td><td className="py-2 px-2">AAA</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Link</td><td className="py-2 px-2 font-mono">#2563eb / #ffffff</td><td className="py-2 px-2">5.17:1</td><td className="py-2 px-2">AA (normal text passes, AAA fails)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Warning</td><td className="py-2 px-2 font-mono">#ffffff / #dc2626</td><td className="py-2 px-2">4.83:1</td><td className="py-2 px-2">AA</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Success</td><td className="py-2 px-2 font-mono">#ffffff / #16a34a</td><td className="py-2 px-2">3.30:1</td><td className="py-2 px-2">AA Large (large text only)</td></tr>
              <tr><td className="py-2 px-2 font-medium">Low Contrast</td><td className="py-2 px-2 font-mono">#9ca3af / #f3f4f6</td><td className="py-2 px-2">2.31:1</td><td className="py-2 px-2">Fail</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The <strong>Success</strong> row is worth noting. White text on a green button is a very common pattern, yet at 3.30:1 it fails AA for normal-sized text.
          Either make the label large and bold, or pick a darker green.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ When This Tool Helps
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Design system tokens</strong>: Test each text and background token pairing and document which combinations are safe for body copy.</li>
          <li><strong>Adding a dark theme</strong>: Confirm that colors that passed in light mode still pass on dark surfaces.</li>
          <li><strong>Banners and thumbnails</strong>: Before placing white text on a colored background, check it against the right threshold for its size (4.5:1 normal, 3:1 large).</li>
          <li><strong>Fixing audit findings</strong>: When an automated audit flags low contrast, nudge the color step by step until you find the closest passing shade.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Input must be a <strong>6-digit HEX</strong> value (e.g. #1f2937). Three-digit shorthand like #fff, 8-digit values with alpha, and rgb() notation are not calculated, so expand them first.</li>
          <li>For semi-transparent colors, gradients, or text over images, what matters is the final blended color on screen. Sample the lowest-contrast spot and test that color separately.</li>
          <li>The WCAG 2.x formula ignores font weight and size. Very thin typefaces can be harder to read than the ratio suggests.</li>
          <li>The grade is based on the number alone. Whether your text actually qualifies as &quot;large text&quot; is something you need to judge from its real size and weight.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between AA and AAA levels?',
            answer: 'AA is the minimum accessibility standard often required by law. AAA requires higher contrast ratios and provides a better experience for users with low vision. Most websites aim for AA, with AAA recommended for critical content.',
          },
          {
            question: 'Why is the requirement lower for large text?',
            answer: 'Large text has thicker strokes and covers more area, making it easier for users with low vision to perceive. This allows a lower contrast ratio while maintaining the same level of readability.',
          },
          {
            question: 'Does passing contrast checks guarantee accessibility?',
            answer: 'No, contrast ratio is just one aspect of accessibility. You should also consider keyboard navigation, screen reader compatibility, focus indicators, meaningful alt text, and many other factors.',
          },
          {
            question: 'What if my brand color fails the contrast check?',
            answer: 'Keep the brand color for accents such as headers, buttons, and illustrations, and define a separate, darker text color for body copy. For example, if brand-500 is too light for text, add brand-700 or brand-900 as a text-only token.',
          },
          {
            question: 'Do logos and disabled buttons need to meet contrast requirements?',
            answer: 'WCAG 2.1 SC 1.4.3 exempts text that is part of a logo or brand name, purely decorative text, and text in inactive (disabled) user interface components. Even so, if users still need to read a disabled label, keeping it reasonably legible is good practice.',
          },
        ]}
      />
    </div>
  );
}
