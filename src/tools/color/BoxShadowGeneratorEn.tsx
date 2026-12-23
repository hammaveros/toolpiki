'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

// #RGB / #RRGGBB (with or without '#', case-insensitive) -> '#RRGGBB', or null if invalid
const normalizeHex = (input: string): string | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h}`;
};

interface Shadow {
  id: number;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

const presets = [
  { name: 'Basic', shadows: [{ offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false }] },
  { name: 'Soft', shadows: [{ offsetX: 0, offsetY: 10, blur: 40, spread: 0, color: '#000000', opacity: 10, inset: false }] },
  { name: 'Hard', shadows: [{ offsetX: 8, offsetY: 8, blur: 0, spread: 0, color: '#000000', opacity: 30, inset: false }] },
  { name: 'Neon', shadows: [{ offsetX: 0, offsetY: 0, blur: 20, spread: 5, color: '#00ff88', opacity: 80, inset: false }] },
  { name: 'Inset', shadows: [{ offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 30, inset: true }] },
  { name: 'Layered', shadows: [
    { offsetX: 0, offsetY: 4, blur: 6, spread: -1, color: '#000000', opacity: 10, inset: false },
    { offsetX: 0, offsetY: 10, blur: 15, spread: -3, color: '#000000', opacity: 10, inset: false },
    { offsetX: 0, offsetY: 20, blur: 25, spread: -5, color: '#000000', opacity: 10, inset: false },
  ]},
];

let shadowIdCounter = 1;

export function BoxShadowGeneratorEn() {
  const [shadows, setShadows] = useState<Shadow[]>([
    { id: shadowIdCounter++, offsetX: 4, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false }
  ]);
  const [bgColor, setBgColor] = useState('#f3f4f6');
  const [boxColor, setBoxColor] = useState('#ffffff');
  const [boxSize, setBoxSize] = useState(150);
  const [borderRadius, setBorderRadius] = useState(12);

  const cssValue = useMemo(() => {
    return shadows.map(s => {
      const hex = normalizeHex(s.color) ?? '#000000';
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const a = s.opacity / 100;
      return `${s.inset ? 'inset ' : ''}${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.spread}px rgba(${r}, ${g}, ${b}, ${a})`;
    }).join(', ');
  }, [shadows]);

  const updateShadow = (id: number, key: keyof Shadow, value: number | string | boolean) => {
    setShadows(prev => prev.map(s => s.id === id ? { ...s, [key]: value } : s));
  };

  const addShadow = () => {
    setShadows(prev => [...prev, {
      id: shadowIdCounter++,
      offsetX: 0, offsetY: 4, blur: 10, spread: 0, color: '#000000', opacity: 20, inset: false
    }]);
  };

  const removeShadow = (id: number) => {
    if (shadows.length > 1) {
      setShadows(prev => prev.filter(s => s.id !== id));
    }
  };

  const applyPreset = (preset: typeof presets[0]) => {
    setShadows(preset.shadows.map(s => ({ ...s, id: shadowIdCounter++ })));
  };

  const copyCode = `box-shadow: ${cssValue};`;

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
          <div
            className="flex items-center justify-center min-h-[300px] rounded-lg transition-colors"
            style={{ backgroundColor: normalizeHex(bgColor) ?? bgColor }}
          >
            <div
              style={{
                width: boxSize,
                height: boxSize,
                backgroundColor: normalizeHex(boxColor) ?? boxColor,
                borderRadius: borderRadius,
                boxShadow: cssValue,
                transition: 'all 0.2s ease',
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Background</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={normalizeHex(bgColor) ?? '#000000'}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Box Color</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={normalizeHex(boxColor) ?? '#000000'}
                  onChange={(e) => setBoxColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={boxColor}
                  onChange={(e) => setBoxColor(e.target.value)}
                  className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Size</label>
              <input
                type="range"
                min={50}
                max={250}
                value={boxSize}
                onChange={(e) => setBoxSize(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Radius</label>
              <input
                type="range"
                min={0}
                max={75}
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
          </div>
        </Card>

        {/* Shadow Settings */}
        <div className="space-y-4">
          {shadows.map((shadow, idx) => (
            <Card key={shadow.id} variant="bordered" className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Shadow {idx + 1}
                </h3>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={shadow.inset}
                      onChange={(e) => updateShadow(shadow.id, 'inset', e.target.checked)}
                      className="w-4 h-4"
                    />
                    Inset
                  </label>
                  {shadows.length > 1 && (
                    <button
                      onClick={() => removeShadow(shadow.id)}
                      className="text-red-500 hover:text-red-600 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">X Offset</label>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={shadow.offsetX}
                    onChange={(e) => updateShadow(shadow.id, 'offsetX', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.offsetX}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Y Offset</label>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={shadow.offsetY}
                    onChange={(e) => updateShadow(shadow.id, 'offsetY', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.offsetY}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Blur</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={shadow.blur}
                    onChange={(e) => updateShadow(shadow.id, 'blur', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.blur}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Spread</label>
                  <input
                    type="range"
                    min={-20}
                    max={50}
                    value={shadow.spread}
                    onChange={(e) => updateShadow(shadow.id, 'spread', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.spread}px</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Opacity</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={shadow.opacity}
                    onChange={(e) => updateShadow(shadow.id, 'opacity', Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{shadow.opacity}%</span>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Color</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={normalizeHex(shadow.color) ?? '#000000'}
                      onChange={(e) => updateShadow(shadow.id, 'color', e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={shadow.color}
                      onChange={(e) => updateShadow(shadow.id, 'color', e.target.value)}
                      className="flex-1 text-xs px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
          <Button variant="secondary" onClick={addShadow} className="w-full">
            + Add Shadow
          </Button>
        </div>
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
          🎨 What is Box Shadow Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Box Shadow Generator is a visual tool for editing CSS <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">box-shadow</code> properties with real-time preview.</strong>{' '}
          Adjust <strong>X/Y offset</strong>, <strong>blur</strong>, <strong>spread</strong>, color, and opacity using sliders, and <strong>layer</strong> multiple shadows together.
          Start quickly with presets like soft, hard, neon, and inset shadows, then customize to match your design.
          Generated CSS code can be instantly copied and applied to your development workflow.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            Layer a <strong>close shadow</strong> (small, dark) with a <strong>distant shadow</strong> (large, blurry) to break the flat look and create realistic depth.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick a preset</strong>: Choose Basic, Soft, Hard, Neon, Inset, or Layered as a starting point. Applying a preset replaces the current shadow list with the preset values.</li>
          <li><strong>Tune the values</strong>: In each shadow card, drag the sliders for X/Y offset (-50 to 50px), blur (0 to 100px), spread (-20 to 50px), and opacity (0 to 100%), then pick a color.</li>
          <li><strong>Add or remove layers</strong>: Use the &quot;+ Add Shadow&quot; button to stack more shadows and &quot;Remove&quot; to delete one. At least one shadow always stays in the list.</li>
          <li><strong>Toggle inset</strong>: Check the Inset box to draw that particular layer inside the element instead of outside.</li>
          <li><strong>Match your page</strong>: Set the preview background, box color, size (50 to 250px), and corner radius (0 to 75px) so the preview resembles the place where the shadow will actually live.</li>
          <li><strong>Copy the CSS</strong>: Click the copy button in the CSS Code panel and paste the declaration into your stylesheet.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 How box-shadow Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A box-shadow value follows the order <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">[inset] offset-x offset-y blur spread color</code>, and multiple shadows are separated by commas.
          This tool merges the color and opacity settings into an <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">rgba()</code> value. For example, the Layered preset produces the following code:
        </p>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-mono overflow-x-auto mb-3">
{`box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1),
            0px 10px 15px -3px rgba(0, 0, 0, 0.1),
            0px 20px 25px -5px rgba(0, 0, 0, 0.1);`}
        </pre>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Stacking order</strong>: The first shadow in the comma-separated list is painted on top. In this tool, Shadow 1 is the topmost layer.</li>
          <li><strong>No layout impact</strong>: Shadows do not change the element&apos;s size or push neighboring elements around. However, a parent with overflow: hidden can clip an outer shadow.</li>
          <li><strong>Follows the corners</strong>: The shadow takes the shape of the element&apos;s border-radius. Use the Radius slider in the preview to check how it looks on rounded cards.</li>
          <li><strong>Blur cannot be negative</strong>: Blur must be zero or higher. A value of 0 gives a crisp, hard-edged shadow.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Shadow Property Guide
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Property</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Typical Values</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">X Offset</td><td>Horizontal displacement</td><td>-20px to 20px (common)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Y Offset</td><td>Vertical displacement</td><td>4px to 16px (natural shadow)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Blur</td><td>Shadow softness</td><td>10px-40px (soft), 0 (hard)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Spread</td><td>Shadow size adjustment</td><td>Negative: shrink, Positive: expand</td></tr>
              <tr><td className="py-2 px-2 font-medium">Inset</td><td>Inner shadow</td><td>Pressed buttons, input fields</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Real-World Use Cases
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Situation</th>
                <th className="text-left py-2 px-2">Starting Preset</th>
                <th className="text-left py-2 px-2">What to Adjust</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Cards and list items</td><td>Soft, Layered</td><td>Keep opacity low so the card separates gently from the background</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Modals and dropdowns</td><td>Layered</td><td>Increase Y offset and blur so the panel appears to float above the page</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Retro or brutalist buttons</td><td>Hard</td><td>Blur at 0 and offsets only, for a solid block shadow</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Focus and highlight states</td><td>Neon</td><td>Zero offset with some spread for a glowing ring around the element</td></tr>
              <tr><td className="py-2 px-2 font-medium">Inputs and pressed buttons</td><td>Inset</td><td>Small offset and blur for a recessed, pushed-in look</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Shadow Design Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Layered shadows</strong>: Stack multiple shadows for natural depth perception</li>
          <li><strong>Colored shadows</strong>: Use darker versions of element color instead of black</li>
          <li><strong>Soft UI</strong>: Combine light + dark shadows for neumorphism effect</li>
          <li><strong>Hover effects</strong>: Increase Y offset and blur to create floating appearance</li>
          <li><strong>Performance</strong>: Large blur values can be expensive to render on mobile</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Notes and Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Color format</strong>: When typing into a color text field, use a full 6-digit hex code such as #RRGGBB so the rgba value is calculated correctly. Transparency is controlled separately with the Opacity slider.</li>
          <li><strong>Slider ranges</strong>: Offset, blur, and spread are limited to the ranges listed above. If you need larger values, edit the numbers directly in the copied code.</li>
          <li><strong>Simple preview box</strong>: Real pages contain text, images, and neighboring elements that change how a shadow feels, so check the result again after applying it.</li>
          <li><strong>Dark backgrounds</strong>: Black shadows are barely visible on dark surfaces. Switch the preview background to a dark color to test, and consider a border or a lighter shadow color if needed.</li>
          <li><strong>Animation</strong>: Transitioning box-shadow directly forces the browser to repaint every frame, which can add up when many elements animate at once.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why use multiple shadows?',
            answer: 'A single shadow looks flat. Layering multiple shadows combines a close shadow (small, dark) with a distant shadow (large, blurry) to create natural depth perception.',
          },
          {
            question: 'What happens with negative spread?',
            answer: 'The shadow becomes smaller than the element. Use this to show shadow only directly below an element or to make shadows appear only in specific directions.',
          },
          {
            question: 'When should I use inset shadows?',
            answer: 'Use inset shadows for pressed button states, inner borders on input fields, and recessed card areas. It gives the feeling that the element is pushed inward.',
          },
          {
            question: 'How is box-shadow different from filter: drop-shadow()?',
            answer: 'box-shadow follows the rectangular (or rounded) box of the element. drop-shadow() follows the visible pixels, such as the outline of a transparent PNG or SVG, but it does not support spread or inset.',
          },
          {
            question: 'Which shadow is drawn on top, Shadow 1 or Shadow 2?',
            answer: 'In CSS, the shadow listed first is painted on top. This tool writes the code in card order, so Shadow 1 becomes the topmost layer.',
          },
        ]}
      />
    </div>
  );
}
