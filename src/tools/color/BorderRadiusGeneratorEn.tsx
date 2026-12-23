'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface RadiusValues {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

type Unit = 'px' | '%';

const MAX_RADIUS: Record<Unit, number> = { px: 150, '%': 50 };

const clampRadius = (value: number, unit: Unit) =>
  Math.min(MAX_RADIUS[unit], Math.max(0, Number.isFinite(value) ? Math.round(value) : 0));

const clampAll = (values: RadiusValues, unit: Unit): RadiusValues => ({
  topLeft: clampRadius(values.topLeft, unit),
  topRight: clampRadius(values.topRight, unit),
  bottomRight: clampRadius(values.bottomRight, unit),
  bottomLeft: clampRadius(values.bottomLeft, unit),
});

interface Preset {
  name: string;
  values: RadiusValues;
  /** Values used in % mode (falls back to `values`, clamped) */
  pctValues?: RadiusValues;
}

const presets: Preset[] = [
  { name: 'None', values: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 } },
  { name: 'Small', values: { topLeft: 4, topRight: 4, bottomRight: 4, bottomLeft: 4 } },
  { name: 'Medium', values: { topLeft: 12, topRight: 12, bottomRight: 12, bottomLeft: 12 } },
  { name: 'Large', values: { topLeft: 24, topRight: 24, bottomRight: 24, bottomLeft: 24 } },
  { name: 'Full', values: { topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50 } },
  { name: 'Pill', values: { topLeft: 150, topRight: 150, bottomRight: 150, bottomLeft: 150 }, pctValues: { topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50 } },
  { name: 'Drop', values: { topLeft: 50, topRight: 50, bottomRight: 0, bottomLeft: 50 } },
  { name: 'Leaf', values: { topLeft: 50, topRight: 0, bottomRight: 50, bottomLeft: 0 } },
];

export function BorderRadiusGeneratorEn() {
  const [radius, setRadius] = useState<RadiusValues>({
    topLeft: 12, topRight: 12, bottomRight: 12, bottomLeft: 12
  });
  const [linked, setLinked] = useState(true);
  const [unit, setUnit] = useState<Unit>('px');
  const [boxWidth, setBoxWidth] = useState(200);
  const [boxHeight, setBoxHeight] = useState(150);
  const [bgColor, setBgColor] = useState('#3b82f6');

  const cssValue = useMemo(() => {
    const { topLeft, topRight, bottomRight, bottomLeft } = radius;
    const u = unit;

    if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
      return `${topLeft}${u}`;
    }
    if (topLeft === bottomRight && topRight === bottomLeft) {
      return `${topLeft}${u} ${topRight}${u}`;
    }
    if (topRight === bottomLeft) {
      return `${topLeft}${u} ${topRight}${u} ${bottomRight}${u}`;
    }
    return `${topLeft}${u} ${topRight}${u} ${bottomRight}${u} ${bottomLeft}${u}`;
  }, [radius, unit]);

  const maxRadius = MAX_RADIUS[unit];

  const updateRadius = (key: keyof RadiusValues, rawValue: number) => {
    const value = clampRadius(rawValue, unit);
    if (linked) {
      setRadius({ topLeft: value, topRight: value, bottomRight: value, bottomLeft: value });
    } else {
      setRadius(prev => ({ ...prev, [key]: value }));
    }
  };

  const applyPreset = (preset: Preset) => {
    const source = unit === '%' ? preset.pctValues ?? preset.values : preset.values;
    setRadius(clampAll(source, unit));
  };

  const changeUnit = (nextUnit: Unit) => {
    setUnit(nextUnit);
    setRadius(prev => clampAll(prev, nextUnit));
  };

  const copyCode = `border-radius: ${cssValue};`;

  return (
    <div className="space-y-6">
      {/* Presets */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Presets</h3>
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
        {/* Preview */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Preview</h3>
          <div className="flex items-center justify-center min-h-[300px] bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div
              style={{
                width: boxWidth,
                height: boxHeight,
                backgroundColor: bgColor,
                borderRadius: `${radius.topLeft}${unit} ${radius.topRight}${unit} ${radius.bottomRight}${unit} ${radius.bottomLeft}${unit}`,
                transition: 'all 0.2s ease',
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Width</label>
              <input
                type="range"
                min={50}
                max={300}
                value={boxWidth}
                onChange={(e) => setBoxWidth(Number(e.target.value))}
                className="w-full mt-1"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{boxWidth}px</span>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Height</label>
              <input
                type="range"
                min={50}
                max={300}
                value={boxHeight}
                onChange={(e) => setBoxHeight(Number(e.target.value))}
                className="w-full mt-1"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{boxHeight}px</span>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Color</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Settings */}
        <Card variant="bordered" className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Corner Settings</h3>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={linked}
                  onChange={(e) => setLinked(e.target.checked)}
                  className="w-4 h-4"
                />
                Link
              </label>
              <select
                value={unit}
                onChange={(e) => changeUnit(e.target.value as Unit)}
                className="px-2 py-1 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="px">px</option>
                <option value="%">%</option>
              </select>
            </div>
          </div>

          {/* Visual corner controls */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            <div
              className="absolute inset-0 border-2 border-dashed border-gray-300 dark:border-gray-600"
              style={{
                borderRadius: `${radius.topLeft}${unit} ${radius.topRight}${unit} ${radius.bottomRight}${unit} ${radius.bottomLeft}${unit}`,
              }}
            />
            {/* Top Left */}
            <div className="absolute -top-1 -left-1 flex flex-col items-start">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.topLeft}
                onChange={(e) => updateRadius('topLeft', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* Top Right */}
            <div className="absolute -top-1 -right-1 flex flex-col items-end">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.topRight}
                onChange={(e) => updateRadius('topRight', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* Bottom Right */}
            <div className="absolute -bottom-1 -right-1 flex flex-col items-end">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.bottomRight}
                onChange={(e) => updateRadius('bottomRight', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
            {/* Bottom Left */}
            <div className="absolute -bottom-1 -left-1 flex flex-col items-start">
              <input
                type="number"
                min={0}
                max={maxRadius}
                value={radius.bottomLeft}
                onChange={(e) => updateRadius('bottomLeft', Number(e.target.value))}
                className="w-14 text-xs text-center px-1 py-0.5 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Top Left</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.topLeft}
                onChange={(e) => updateRadius('topLeft', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Top Right</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.topRight}
                onChange={(e) => updateRadius('topRight', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Bottom Left</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.bottomLeft}
                onChange={(e) => updateRadius('bottomLeft', Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Bottom Right</label>
              <input
                type="range"
                min={0}
                max={maxRadius}
                value={radius.bottomRight}
                onChange={(e) => updateRadius('bottomRight', Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* CSS Code */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">CSS Code</h3>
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
          📐 What is Border Radius Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Border Radius Generator is a visual tool for editing CSS <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">border-radius</code> properties with instant preview.</strong>{' '}
          Adjust all four corners <strong>individually</strong> or <strong>linked</strong> for uniform changes, supporting both <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">px</code> and <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">%</code> units.
          Quickly create special shapes with <strong>presets</strong> like Pill, Drop, and Leaf, and see results in real-time.
          Perfect for styling buttons, cards, avatars, badges, and other UI elements.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            Define radius tokens in <strong>multiples of 4px</strong> (4, 8, 12, 16…) to keep components visually consistent across your design system.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Understanding border-radius
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Syntax</th>
                <th className="text-left py-2 px-2">Application Order</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1 value</td><td>All corners equal</td><td>border-radius: 12px;</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2 values</td><td>TL+BR / TR+BL</td><td>border-radius: 12px 0;</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3 values</td><td>TL / TR+BL / BR</td><td>border-radius: 12px 8px 0;</td></tr>
              <tr><td className="py-2 px-2 font-medium">4 values</td><td>TL / TR / BR / BL</td><td>border-radius: 12px 8px 4px 0;</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Corner Design Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Perfect circle</strong>: Apply 50% to a square element (or half the width in px)</li>
          <li><strong>Pill shape</strong>: Apply half the height or more (e.g., 9999px)</li>
          <li><strong>Consistency</strong>: Use multiples of 4px in design systems (4, 8, 12, 16...)</li>
          <li><strong>Accessibility</strong>: Ensure click areas are not too small</li>
          <li><strong>Responsive</strong>: Consider smaller radius values on mobile</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Start from a preset</strong>: Click None, Small (4), Medium (12), Large (24), Full (50), Pill (150 in px / 50 in %), Drop, or Leaf to fill all four corner values at once.</li>
          <li><strong>Pick a unit</strong>: Use the dropdown at the top right to switch between <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">px</code> and <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">%</code>. Inputs range from 0 to 150 in px mode and 0 to 50 in % mode.</li>
          <li><strong>Link or unlink corners</strong>: With Link checked, changing any corner sets all four to the same value. Uncheck it to control top left, top right, bottom right, and bottom left independently.</li>
          <li><strong>Adjust values</strong>: Type numbers into the fields at the corners of the dashed box, or drag the sliders below it. The dashed outline and the preview update immediately.</li>
          <li><strong>Test at a realistic size</strong>: Change the preview width and height (50 to 300px) and the background color to see how the shape looks on a wide, short button versus a square avatar.</li>
          <li><strong>Copy the code</strong>: Press the copy button in the CSS Code panel to grab a single <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">border-radius</code> declaration. The preview width, height, and color are only for testing and are not included in the output.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 How Rounded Corners Are Drawn
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Each border-radius value is the radius of a circle (or ellipse) that replaces the sharp corner. A value of 12px means the corner follows a quarter of a circle with a 12px radius.
          Percentages work differently: the horizontal radius is measured against the element&apos;s width and the vertical radius against its height. On a rectangle, that produces two different radii, so a percentage value bends each corner into an elliptical curve rather than a circular one.
          Pixel values keep the same curvature no matter how large the element becomes, which makes them more predictable for cards and buttons whose size changes with content or screen width.
        </p>
        <p className="text-sm leading-relaxed">
          This also explains the common 9999px trick for pill shapes. When the radii would be larger than the sides they sit on, the browser scales every corner down by the same factor until they fit. The result is a radius equal to half of the shorter side, which gives perfectly round ends.
          The Pill preset in this tool (150px) produces the same effect on any element that is 300px tall or shorter.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Real-World Use Cases
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">UI Element</th>
                <th className="text-left py-2 px-2">Typical Value</th>
                <th className="text-left py-2 px-2">Why</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Inputs, small buttons</td><td className="py-2 px-2">4 to 8px</td><td className="py-2 px-2">Softens hard edges while keeping a crisp, tidy look</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Cards, modals</td><td className="py-2 px-2">12 to 24px</td><td className="py-2 px-2">Larger surfaces usually look better with a slightly larger radius</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Tags, badges, chips</td><td className="py-2 px-2">9999px</td><td className="py-2 px-2">Pill shape with fully rounded ends</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Profile avatars</td><td className="py-2 px-2">50%</td><td className="py-2 px-2">Turns a square image into a circle</td></tr>
              <tr><td className="py-2 px-2 font-medium">Chat bubbles</td><td className="py-2 px-2">One corner at 0</td><td className="py-2 px-2">A single sharp corner hints at who is speaking (similar to the Drop preset)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          These are common conventions, not rules. Picking a small set of values that match your product&apos;s overall style and reusing them everywhere matters more for consistency than any single number.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Notes and Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Shorthand output</strong>: The generated code is automatically condensed to one, two, three, or four values depending on the pattern. Use the syntax table above to read the shortened form.</li>
          <li><strong>One unit at a time</strong>: All four corners share the selected unit. If you need to mix px and % across corners, edit the copied code by hand.</li>
          <li><strong>No slash syntax in the editor</strong>: Separate horizontal and vertical radii (the slash form) cannot be built here, so add them to your stylesheet manually if needed.</li>
          <li><strong>Presets follow the current unit</strong>: Presets do not change the unit; their values are fitted to the current range (0 to 150 in px, 0 to 50 in %). For example, Pill becomes 50% in % mode. Switching units also caps any out-of-range values at the new maximum.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between px and % units?',
            answer: 'px is an absolute value independent of element size. % is calculated relative to the element dimensions. Applying 50% makes a square into a circle and a rectangle into an ellipse.',
          },
          {
            question: 'What happens when corners overlap?',
            answer: 'If the sum of adjacent corner radii exceeds the side length, browsers automatically scale them down proportionally. This can lead to unexpected results, so be careful.',
          },
          {
            question: 'How do I create elliptical corners?',
            answer: 'Use a slash (/) in border-radius to specify different horizontal/vertical radii. For example, border-radius: 50% / 25%; creates elliptical corners.',
          },
          {
            question: 'Why does an image inside a rounded container still show square corners?',
            answer: 'border-radius only rounds the element\'s own background and border. To clip child content to the same shape, add overflow: hidden to the parent, or give the child image a matching radius.',
          },
          {
            question: 'How do I use these values with Tailwind CSS?',
            answer: 'Use the rounded utility classes. With the default config, rounded-md is 6px, rounded-lg is 8px, rounded-xl is 12px, and rounded-full is 9999px. If your value does not match a built-in class, use the arbitrary value syntax such as rounded-[10px].',
          },
        ]}
      />
    </div>
  );
}
