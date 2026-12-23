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

export function ColorBlenderEn() {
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
      {/* Color selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card variant="bordered" className="p-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Color 1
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
            Color 2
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
          Swap Colors
        </Button>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">Steps:</label>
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

      {/* Midpoint */}
      <Card variant="bordered" className="p-4 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Midpoint Color</p>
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

      {/* Blending result */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Blending Result ({blendedColors.length} colors)
          </label>
          <CopyButton
            text={blendedColors.join(', ')}
            label="Copy All"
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

      {/* CSS variables */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            CSS Variables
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
          🎨 What is Color Blender?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Color Blender automatically generates <strong>intermediate colors</strong> between two selected colors.</strong>{' '}
          Choose a start and end color, specify the number of <strong>steps</strong>, and get a smooth color sequence.
          Perfect for gradient design, <strong>color palette</strong> creation, UI theme development, and data visualization.
          All generated colors are provided as <strong>HEX codes</strong> with CSS variable output ready for copy-paste.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            Pick your <strong>brand-500</strong> as the start color and generate <strong>9 steps</strong> to instantly produce Tailwind-style 100~900 tone scales.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Blending Methods Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Method</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Characteristics</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB Linear</td><td>Linear interpolation of R, G, B channels</td><td>Most basic, may darken in the middle</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HSL</td><td>Interpolates hue, saturation, lightness</td><td>Natural color transitions</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">LAB</td><td>Interpolates in perceptual color space</td><td>Perceptually uniform changes</td></tr>
              <tr><td className="py-2 px-2 font-medium">HCL</td><td>Hue-chroma-luminance cylindrical</td><td>Maintains vibrancy, design-friendly</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Color Blending Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Brand color expansion</strong>: Generate lighter/darker variations from your primary color</li>
          <li><strong>Data visualization</strong>: Create smooth color ranges for charts and graphs</li>
          <li><strong>Hover effects</strong>: Generate base/hover state colors for buttons</li>
          <li><strong>Theme scales</strong>: Build consistent scales from primary-100 to primary-900</li>
          <li><strong>Gradient backgrounds</strong>: Add intermediate colors to CSS gradients for smoother effects</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Set <strong>Color 1</strong> and <strong>Color 2</strong>. Use the color picker, or paste a 6-digit HEX code such as <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">#3B82F6</code> into the text field next to it.</li>
          <li>Click <strong>Swap Colors</strong> if you want the sequence to run in the opposite direction. The result list and the CSS variable order flip as well.</li>
          <li>Enter a number from 1 to 20 in the <strong>Steps</strong> field. This is the number of intermediate colors inserted between your two colors, so the result always contains steps + 2 colors, including both endpoints.</li>
          <li>Check the <strong>Midpoint Color</strong> card for the exact 50% mix of the two colors and copy it with one click.</li>
          <li>In the <strong>Blending Result</strong> bar, click any swatch to copy its HEX code to the clipboard. Use <strong>Copy All</strong> to grab the whole sequence as a comma-separated list.</li>
          <li>Copy the declarations in the <strong>CSS Variables</strong> box, which start at <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">--blend-0</code>, and paste them into your stylesheet.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 How the Math Works: RGB Linear Interpolation
        </h2>
        <p className="text-sm leading-relaxed">
          Of the methods in the comparison table above, this tool uses <strong>RGB linear interpolation</strong>. Each color is split into red, green and blue channels with values from 0 to 255.
          For a ratio t, every channel is calculated as <strong>result = start + (end − start) × t</strong>, rounded to the nearest whole number, and converted back to HEX.
          The ratio t runs from 0 to 1 in (steps + 1) equal slices, so the spacing between neighboring colors is always even.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          Take the default pair as an example: <strong>#3B82F6</strong> (R 59, G 130, B 246) and <strong>#EF4444</strong> (R 239, G 68, B 68).
          The midpoint is R (59+239)/2 = 149, G (130+68)/2 = 99 and B (246+68)/2 = 157, which gives <strong>#95639D</strong>.
          You get a purple between the blue and the red, but it looks noticeably less saturated than either endpoint. That muted middle is the typical signature of RGB blending.
        </p>
        <div className="overflow-x-auto text-sm mt-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Steps</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Colors in Result</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Spacing (t)</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Good For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">1</td><td className="py-2 px-2">3</td><td className="py-2 px-2">50%</td><td className="py-2 px-2">A single in-between color</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">3</td><td className="py-2 px-2">5</td><td className="py-2 px-2">25%</td><td className="py-2 px-2">Button states, simple emphasis levels</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">5 (default)</td><td className="py-2 px-2">7</td><td className="py-2 px-2">about 16.7%</td><td className="py-2 px-2">Chart legends, gradient stops</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">9</td><td className="py-2 px-2">11</td><td className="py-2 px-2">10%</td><td className="py-2 px-2">A first draft of a 50 to 950 tone scale</td></tr>
              <tr><td className="py-2 px-2">20 (max)</td><td className="py-2 px-2">22</td><td className="py-2 px-2">about 4.8%</td><td className="py-2 px-2">Very fine-grained ramps</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧪 Choosing a Good Color Pair
        </h2>
        <p className="text-sm leading-relaxed">
          The quality of a blend depends mostly on how far apart the two colors are. Neighboring hues, such as blue and teal or orange and red, blend cleanly in RGB and keep their vibrancy all the way through.
          Complementary pairs, such as blue and orange, pass close to gray in the middle because their channels cancel each other out.
          If you need a ramp between distant hues, pick the middle color you actually want, then blend in two passes: start to middle, and middle to end.
          Also make sure the two colors differ enough in lightness; if they are nearly equally bright and similar in hue, the steps will be hard to tell apart on screen.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>RGB is the only blending mode.</strong> HSL, LAB and HCL in the table above are listed for comparison only and cannot be selected in this tool.</li>
          <li><strong>Only 6-digit HEX codes are recognized.</strong> Shorthand like #FFF, 8-digit HEX with alpha, and rgb() notation are not parsed. Any value the tool cannot read is treated as black (#000000), so if your blend suddenly drifts toward black, check the input first.</li>
          <li><strong>Transparency is not supported.</strong> All output colors are fully opaque HEX values.</li>
          <li>Because channel values are rounded to whole numbers, two very similar colors combined with many steps can produce <strong>neighboring swatches with identical HEX codes</strong>.</li>
          <li>How the colors look depends on your display and color profile. For print work, verify the final colors on a physical proof.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why do blended colors look darker in the middle?',
            answer: 'RGB linear interpolation averages each channel, so complementary colors (like red-cyan) blend toward gray. To avoid this, use HSL or LAB interpolation methods instead.',
          },
          {
            question: 'How many steps should I use?',
            answer: 'It depends on your use case. Button hover effects need 2-3 steps, color palettes work well with 5-9 steps, and data visualization legends typically use 7-11 steps.',
          },
          {
            question: 'How do I use the CSS variables?',
            answer: 'Declare them in :root as --blend-0, --blend-1, etc., then use var(--blend-3) in your styles. In Tailwind, extend colors to register them and use classes like bg-blend-3.',
          },
          {
            question: 'Will I get the same result every time?',
            answer: 'Yes. The calculation is deterministic, so the same two colors and the same number of steps always produce the same HEX codes. If colors look different between devices, the cause is usually display calibration or a light/dark theme difference, not the tool.',
          },
          {
            question: 'Are my colors sent to a server?',
            answer: 'No. All calculations run in your browser, and the colors you enter are not stored or transmitted. Reloading the page resets the tool to its default colors.',
          },
        ]}
      />
    </div>
  );
}
