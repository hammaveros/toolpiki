'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

interface ColorStop {
  color: string;
  position: number;
}

type GradientType = 'linear' | 'radial' | 'conic';

export function GradientGeneratorEn() {
  const [gradientType, setGradientType] = useState<GradientType>('linear');
  const [angle, setAngle] = useState(90);
  const [colorStops, setColorStops] = useState<ColorStop[]>([
    { color: '#3b82f6', position: 0 },
    { color: '#8b5cf6', position: 100 },
  ]);

  const addColorStop = () => {
    const lastPos = colorStops[colorStops.length - 1]?.position || 0;
    const newPos = Math.min(lastPos + 20, 100);
    setColorStops([...colorStops, { color: '#10b981', position: newPos }]);
  };

  const removeColorStop = (index: number) => {
    if (colorStops.length <= 2) return;
    setColorStops(colorStops.filter((_, i) => i !== index));
  };

  const updateColorStop = (index: number, updates: Partial<ColorStop>) => {
    setColorStops(colorStops.map((stop, i) =>
      i === index ? { ...stop, ...updates } : stop
    ));
  };

  const generateCss = (): string => {
    const stops = [...colorStops]
      .sort((a, b) => a.position - b.position)
      .map((stop) => `${stop.color} ${stop.position}%`)
      .join(', ');

    switch (gradientType) {
      case 'linear':
        return `linear-gradient(${angle}deg, ${stops})`;
      case 'radial':
        return `radial-gradient(circle, ${stops})`;
      case 'conic':
        return `conic-gradient(from ${angle}deg, ${stops})`;
    }
  };

  const generateFullCss = (): string => {
    return `background: ${generateCss()};`;
  };

  const generateRandom = () => {
    const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setColorStops([
      { color: randomColor(), position: 0 },
      { color: randomColor(), position: 100 },
    ]);
    setAngle(Math.floor(Math.random() * 360));
  };

  const presets = [
    { name: 'Sunrise', stops: [{ color: '#ff512f', position: 0 }, { color: '#f09819', position: 100 }] },
    { name: 'Ocean', stops: [{ color: '#2193b0', position: 0 }, { color: '#6dd5ed', position: 100 }] },
    { name: 'Purple', stops: [{ color: '#834d9b', position: 0 }, { color: '#d04ed6', position: 100 }] },
    { name: 'Forest', stops: [{ color: '#11998e', position: 0 }, { color: '#38ef7d', position: 100 }] },
    { name: 'Night Sky', stops: [{ color: '#0f0c29', position: 0 }, { color: '#302b63', position: 50 }, { color: '#24243e', position: 100 }] },
  ];

  return (
    <div className="space-y-2">
      {/* Preview */}
      <div
        className="h-32 rounded-lg shadow-inner"
        style={{ background: generateCss() }}
      />

      {/* Gradient type & Angle */}
      <Card variant="bordered" className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
              Type
            </label>
            <div className="flex gap-1 flex-wrap">
              {(['linear', 'radial', 'conic'] as GradientType[]).map((type) => (
                <Button
                  key={type}
                  variant={gradientType === type ? 'primary' : 'secondary'}
                  onClick={() => setGradientType(type)}
                >
                  {type === 'linear' ? 'Linear' : type === 'radial' ? 'Radial' : 'Conic'}
                </Button>
              ))}
            </div>
          </div>

          {(gradientType === 'linear' || gradientType === 'conic') && (
            <div className="flex items-center gap-2 flex-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                Angle
              </label>
              <div className="flex gap-1 flex-wrap">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <Button
                    key={a}
                    variant={angle === a ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setAngle(a)}
                  >
                    {a}°
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Color stops */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Colors ({colorStops.length})
          </label>
          <Button variant="secondary" size="sm" onClick={addColorStop}>
            + Add Color
          </Button>
        </div>

        <div className="space-y-3">
          {colorStops.map((stop, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="color"
                value={stop.color}
                onChange={(e) => updateColorStop(index, { color: e.target.value })}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <Input
                value={stop.color}
                onChange={(e) => updateColorStop(index, { color: e.target.value })}
                className="w-24 font-mono text-sm"
              />
              <Input
                type="number"
                min="0"
                max="100"
                value={stop.position}
                onChange={(e) => updateColorStop(index, { position: Number(e.target.value) })}
                className="w-20 text-sm"
              />
              <span className="text-sm text-gray-500">%</span>
              {colorStops.length > 2 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => removeColorStop(index)}
                >
                  ✕
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Presets */}
      <Card variant="bordered" className="p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Presets
        </label>
        <div className="flex gap-2 flex-wrap">
          {presets.map((preset) => (
            <button
              key={preset.name}
              className="px-3 py-2 rounded text-sm text-white"
              style={{
                background: `linear-gradient(90deg, ${preset.stops.map(s => `${s.color} ${s.position}%`).join(', ')})`,
              }}
              onClick={() => setColorStops(preset.stops)}
            >
              {preset.name}
            </button>
          ))}
          <Button variant="secondary" size="sm" onClick={generateRandom}>
            Random
          </Button>
        </div>
      </Card>

      {/* CSS output */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            CSS Code
          </label>
          <CopyButton text={generateFullCss()} />
        </div>
        <pre className="text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded font-mono overflow-x-auto">
          {generateFullCss()}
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
          🌈 What is Gradient Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Gradient Generator creates CSS gradients visually with an intuitive interface.</strong>{' '}
          Supports three types: <strong>linear</strong>, <strong>radial</strong>, and <strong>conic</strong> gradients.
          Freely adjust <strong>colors</strong>, <strong>angles</strong>, and positions to create stunning background effects.
          Copy the generated CSS code to apply directly to your website.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            <code className="px-1 py-0.5 rounded bg-white/60 dark:bg-gray-800 text-xs font-mono">135°</code> is the most natural top-left to bottom-right diagonal — a common choice for <strong>SaaS hero backgrounds</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Gradient Types
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Type</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Use Cases</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Linear</td><td>Straight line transition</td><td>Buttons, banner backgrounds</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Radial</td><td>Center to edges</td><td>Spotlight, highlight effects</td></tr>
              <tr><td className="py-2 px-2 font-medium">Conic</td><td>Rotational color sweep</td><td>Progress rings, color wheels</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use It, Step by Step
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick a type</strong>: Choose Linear, Radial, or Conic at the top. The preview box updates instantly.</li>
          <li><strong>Set the angle</strong>: For linear and conic gradients, angle buttons from 0° to 315° in 45° steps appear. Radial gradients spread out from the center, so no angle option is shown.</li>
          <li><strong>Edit the colors</strong>: In each color row, use the color picker or type a HEX code (for example #3b82f6), then enter a position between 0 and 100 (%) in the number field.</li>
          <li><strong>Add or remove colors</strong>: &quot;+ Add Color&quot; inserts a new stop 20% after the last one (capped at 100%). The ✕ button only appears when there are three or more stops, so at least two colors always remain.</li>
          <li><strong>Try presets or Random</strong>: Sunrise, Ocean, Purple, Forest, and Night Sky replace only the color stops; your current type and angle stay the same. Random creates two random colors plus a random angle in one click.</li>
          <li><strong>Copy the code</strong>: The copy button in the CSS Code panel puts a single line in the form <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">background: ...;</code> on your clipboard.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 Which Way Does a CSS Angle Point?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          In linear-gradient, the angle describes the direction the colors <strong>travel toward</strong>. 0° points up, and larger values rotate clockwise.
          So at 0° the first color starts at the bottom and moves upward, while at 90° it flows from left to right.
          For conic gradients, the same number sets where the sweep begins, written as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">from 90deg</code>.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Angle</th>
                <th className="text-left py-2 px-2">Linear flow</th>
                <th className="text-left py-2 px-2">Equivalent keyword</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">0°</td><td>Bottom to top</td><td className="font-mono">to top</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">90°</td><td>Left to right</td><td className="font-mono">to right</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">135°</td><td>Top-left to bottom-right diagonal</td><td>Same as to bottom right on a square box</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">180°</td><td>Top to bottom (the CSS default)</td><td className="font-mono">to bottom</td></tr>
              <tr><td className="py-2 px-2 font-medium">270°</td><td>Right to left</td><td className="font-mono">to left</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          A fixed angle such as 45° or 135° keeps the same slope regardless of the element&apos;s shape, while a corner keyword like <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">to bottom right</code> recalculates the angle so the gradient aims at the actual corner. That is why the two can look different on a wide banner.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Reading the Generated CSS
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool sorts your color stops by position before building the code, so even if you enter them out of order, the output always runs from 0% toward 100%.
          Each type produces a slightly different function:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Linear</strong>: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)</code> — the first value is the direction, followed by each color and its position.</li>
          <li><strong>Radial</strong>: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">radial-gradient(circle, ...)</code> — a perfect circle centered in the element, sized with the CSS default (out to the farthest corner).</li>
          <li><strong>Conic</strong>: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">conic-gradient(from 90deg, ...)</code> — starts at the chosen angle and sweeps clockwise one full turn around the center.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          The closer two stops are, the sharper the transition; the farther apart, the softer the blend. Placing two colors at 40% and 60% instead of 0% and 100%, for example, confines the transition to the middle 20% and gives a crisper edge.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Gradient Design Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Adjacent colors</strong>: Colors close on the color wheel blend naturally</li>
          <li><strong>Brightness contrast</strong>: Light to dark creates depth perception</li>
          <li><strong>Multiple stops</strong>: 3+ colors create richer gradients</li>
          <li><strong>Position control</strong>: Adjust stop positions (%) to control transition speed</li>
          <li><strong>Angle variety</strong>: Diagonal angles (45°, 135°) add dynamic feel</li>
          <li><strong>Hard stops</strong>: Putting two colors at the same position (for example red 50%, blue 50%) produces a sharp split instead of a blend, which is handy for stripes and infographics</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖼️ Real-World Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Landing page hero sections</strong>: A 135° linear gradient between two related hues fills a large area without an image file, which helps keep page weight down.</li>
          <li><strong>Readable text over photos</strong>: Layer a transparent-to-black linear gradient on top of a photo so captions near the bottom stay legible. List the gradient and the image in the same background declaration, separated by a comma.</li>
          <li><strong>Buttons and badges</strong>: On small elements, two colors that differ mainly in lightness usually look cleaner than a high-contrast pair.</li>
          <li><strong>Progress rings and pie charts</strong>: With a conic gradient, repeat a position to create hard edges (color A from 0% to 70%, color B from 70% to 100%) and you get a disc showing 70% progress. Add border-radius: 50% to make it round.</li>
          <li><strong>Thumbnails and social cards</strong>: The HEX codes can be reused in non-web design tools to reproduce the same color combination.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations and Things to Watch
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Angle buttons use 45° steps.</strong> Random can produce any angle from 0° to 359°, but there is no field for typing a custom value such as 23°, so edit the deg number in the copied code if you need one.</li>
          <li><strong>Radial output is a centered circle.</strong> If you need an ellipse or a different center (such as at top left), add it to the copied code by hand.</li>
          <li><strong>There is no opacity control.</strong> The color picker works with 6-digit HEX values, so replace a color with an rgba() value in the output if you want transparency.</li>
          <li><strong>Check text contrast at both ends.</strong> When text sits on a gradient, make sure it is readable at the lightest and the darkest point; contrast is often fine on one side only.</li>
          <li><strong>Color banding.</strong> Large areas blending between very similar dark shades can show visible steps on some screens. Widening the color difference or adding a middle stop usually reduces it.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How many colors can I add to a gradient?',
            answer: 'CSS gradients have no limit, but 2-4 colors usually look best. Too many can appear cluttered.',
          },
          {
            question: 'What if gradients do not show in older browsers?',
            answer: 'Add a fallback solid color first in your CSS. Example: background: #3b82f6; then the gradient on the next line.',
          },
          {
            question: 'How do I create transparent gradients?',
            answer: 'Use rgba() or transparent instead of solid colors. Example: transparent → #3b82f6 for a fade-in effect. Since transparent is treated as rgba(0,0,0,0), using the same color at zero alpha, such as rgba(59,130,246,0), often gives a cleaner fade.',
          },
          {
            question: 'Can I apply a gradient to text?',
            answer: 'Yes. Set the gradient as the background, then add background-clip: text and color: transparent so the gradient fills the letters. The effect is most visible on large, bold headings.',
          },
          {
            question: 'How do I use the copied code with Tailwind CSS?',
            answer: 'Use an arbitrary value, for example bg-[linear-gradient(90deg,#3b82f6_0%,#8b5cf6_100%)], replacing spaces with underscores. For long gradients, a style attribute or a separate CSS class is easier to maintain.',
          },
        ]}
      />
    </div>
  );
}
