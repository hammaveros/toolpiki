'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'ratio' | 'screen' | 'golden';

const COMMON_RATIOS = [
  { name: '1:1 (Square)', ratio: 1 },
  { name: '4:3 (Standard)', ratio: 4 / 3 },
  { name: '3:2 (Photo)', ratio: 3 / 2 },
  { name: '16:9 (Widescreen)', ratio: 16 / 9 },
  { name: '16:10', ratio: 16 / 10 },
  { name: '21:9 (Ultrawide)', ratio: 21 / 9 },
  { name: '9:16 (Mobile)', ratio: 9 / 16 },
  { name: '2:3 (Poster)', ratio: 2 / 3 },
];

const GOLDEN_RATIO = 1.618033988749895;

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function simplifyRatio(w: number, h: number): [number, number] {
  const d = gcd(w, h);
  return [Math.round(w / d), Math.round(h / d)];
}

export function RatioCalculatorEn() {
  const [mode, setMode] = useState<Mode>('ratio');

  // Ratio calculation
  const [width1, setWidth1] = useState('1920');
  const [height1, setHeight1] = useState('1080');
  const [width2, setWidth2] = useState('');
  const [height2, setHeight2] = useState('');

  // Screen ratio
  const [screenWidth, setScreenWidth] = useState('1920');
  const [screenHeight, setScreenHeight] = useState('1080');

  // Golden ratio
  const [goldenInput, setGoldenInput] = useState('100');

  const ratioResult = useMemo(() => {
    const w = parseFloat(width1) || 0;
    const h = parseFloat(height1) || 0;
    if (w <= 0 || h <= 0) return null;

    const [rw, rh] = simplifyRatio(w, h);
    const ratio = w / h;

    let calculatedW2 = '';
    let calculatedH2 = '';

    if (width2 && !height2) {
      calculatedH2 = (parseFloat(width2) / ratio).toFixed(2);
    } else if (height2 && !width2) {
      calculatedW2 = (parseFloat(height2) * ratio).toFixed(2);
    }

    return { rw, rh, ratio, calculatedW2, calculatedH2 };
  }, [width1, height1, width2, height2]);

  const screenResult = useMemo(() => {
    const w = parseFloat(screenWidth) || 0;
    const h = parseFloat(screenHeight) || 0;
    if (w <= 0 || h <= 0) return null;

    const [rw, rh] = simplifyRatio(w, h);
    const ratio = w / h;
    const diagonal = Math.sqrt(w * w + h * h);
    const megapixels = (w * h) / 1000000;

    return { rw, rh, ratio, diagonal, megapixels };
  }, [screenWidth, screenHeight]);

  const goldenResult = useMemo(() => {
    const value = parseFloat(goldenInput) || 0;
    if (value <= 0) return null;

    const larger = value * GOLDEN_RATIO;
    const smaller = value / GOLDEN_RATIO;

    return { value, larger, smaller };
  }, [goldenInput]);

  return (
    <div className="space-y-2">
      {/* Mode selection */}
      <div className="flex gap-2">
        {(['ratio', 'screen', 'golden'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors text-sm',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'ratio' && 'Ratio Calc'}
            {m === 'screen' && 'Screen Ratio'}
            {m === 'golden' && 'Golden Ratio'}
          </button>
        ))}
      </div>

      {/* Ratio calculation */}
      {mode === 'ratio' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Original Size
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={width1}
                  onChange={(e) => setWidth1(e.target.value)}
                  placeholder="Width"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={height1}
                  onChange={(e) => setHeight1(e.target.value)}
                  placeholder="Height"
                />
              </div>
            </div>

            {ratioResult && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {ratioResult.rw} : {ratioResult.rh}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Ratio: {ratioResult.ratio.toFixed(4)}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Calculate same ratio (enter one value)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={width2 || ratioResult?.calculatedW2 || ''}
                  onChange={(e) => { setWidth2(e.target.value); setHeight2(''); }}
                  placeholder="Width"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={height2 || ratioResult?.calculatedH2 || ''}
                  onChange={(e) => { setHeight2(e.target.value); setWidth2(''); }}
                  placeholder="Height"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Common Ratios
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_RATIOS.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (r.ratio >= 1) {
                        setWidth1(String(Math.round(r.ratio * 1000)));
                        setHeight1('1000');
                      } else {
                        setWidth1('1000');
                        setHeight1(String(Math.round(1000 / r.ratio)));
                      }
                    }}
                    className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Screen ratio */}
      {mode === 'screen' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Resolution (pixels)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={screenWidth}
                  onChange={(e) => setScreenWidth(e.target.value)}
                  placeholder="Width"
                />
                <span className="text-gray-500">×</span>
                <Input
                  type="number"
                  value={screenHeight}
                  onChange={(e) => setScreenHeight(e.target.value)}
                  placeholder="Height"
                />
              </div>
            </div>

            {screenResult && (
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">Ratio</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.rw}:{screenResult.rh}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">Aspect Ratio</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.ratio.toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">Diagonal (px)</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.diagonal.toFixed(0)}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">Megapixels</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {screenResult.megapixels.toFixed(2)} MP
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Golden ratio */}
      {mode === 'golden' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-6">
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">Golden Ratio (φ)</div>
              <div className="text-3xl font-bold text-yellow-700 dark:text-yellow-300">
                1 : {GOLDEN_RATIO.toFixed(6)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Base Value
              </label>
              <Input
                type="number"
                value={goldenInput}
                onChange={(e) => setGoldenInput(e.target.value)}
                placeholder="Enter a number"
              />
            </div>

            {goldenResult && (
              <div className="space-y-3">
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Larger (× φ)</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                      {goldenResult.larger.toFixed(4)}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 dark:text-blue-400">Base Value</span>
                    <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                      {goldenResult.value}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Smaller (÷ φ)</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                      {goldenResult.smaller.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            )}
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
          📐 What is Ratio Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Ratio Calculator computes and converts aspect ratios for images, videos, and screens.</strong>{' '}
          Automatically <strong>extracts ratios from dimensions</strong> and calculates new sizes while maintaining proportions.
          Includes common presets (<strong>16:9, 4:3</strong>) and <strong>golden ratio (1:1.618)</strong> calculations.
          Essential for <strong>designers, developers, video editors, and photographers</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">YouTube/Netflix use <strong>16:9</strong>, Instagram uses <strong>1:1 or 4:5</strong>, cinema uses <strong>2.35:1</strong>.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Pick one of the three modes at the top. Every result updates as you type, so there is no calculate button to press.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>
            <strong>Ratio Calc</strong>: Enter the original width and height to see the simplified whole-number ratio (for example 16 : 9) and the decimal ratio (width ÷ height, four decimal places).
            In the &quot;Calculate same ratio&quot; row, type <strong>only one</strong> value, width or height, and the other is filled in automatically to two decimal places.
          </li>
          <li>
            <strong>Common Ratios buttons</strong>: The 1:1, 4:3, 3:2, 16:9, 16:10, 21:9, 9:16 and 2:3 buttons fill the original size with the shorter side set to 1000.
            For instance, 16:10 becomes 1600×1000 and simplifies to 8 : 5, while 16:9 is rounded to 1778×1000, so the whole-number ratio may read 889 : 500. In that case, rely on the decimal ratio of 1.7780.
          </li>
          <li>
            <strong>Screen Ratio</strong>: Enter a resolution to get the simplified ratio, the aspect ratio (two decimal places), the diagonal in pixels, and the megapixel count.
          </li>
          <li>
            <strong>Golden Ratio</strong>: Enter a base value to get the larger value (multiplied by φ) and the smaller value (divided by φ), both to four decimal places.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Common Screen/Image Ratios
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Use Case</th>
                <th className="text-left py-2 px-2">Example Resolution</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">16:9</td><td>YouTube, TV, Monitors</td><td className="font-mono">1920×1080, 3840×2160</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4:3</td><td>Classic TV, Presentations</td><td className="font-mono">1024×768, 1400×1050</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">21:9</td><td>Ultrawide Monitors, Cinema</td><td className="font-mono">2560×1080, 3440×1440</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">9:16</td><td>Mobile Portrait, Shorts/Reels</td><td className="font-mono">1080×1920</td></tr>
              <tr><td className="py-2 px-2 font-medium">1:1</td><td>Instagram, Profile Photos</td><td className="font-mono">1080×1080</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 How a Ratio Is Simplified
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Divide both width and height by their <strong>greatest common divisor (GCD)</strong> to get the simplest whole-number ratio.
          For 1920×1080 the GCD is 120, so 1920 ÷ 120 : 1080 ÷ 120 = <strong>16:9</strong>. The same method turns 1024×768 (GCD 256) into 4:3.
        </p>
        <p className="text-sm leading-relaxed">
          Marketing names do not always match the math. A 2560×1080 &quot;21:9&quot; ultrawide actually simplifies to 64:27, and a 3440×1440 panel simplifies to 43:18.
          Both are close to 21:9 (2.33) but not identical, which is why the decimal ratio is often the more useful number to compare.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✏️ Resizing Formula with Worked Examples
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          To resize while keeping proportions, scale the missing side by the original ratio. The &quot;Calculate same ratio&quot; row uses exactly this formula.
        </p>
        <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm font-mono space-y-1 text-gray-800 dark:text-gray-200">
          <p>new height = new width × (original height ÷ original width)</p>
          <p>new width = new height × (original width ÷ original height)</p>
        </div>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside mt-3">
          <li><strong>Downscaling video</strong>: 1920×1080 resized to a width of 1280 gives 1280 × 1080 ÷ 1920 = <strong>720</strong>, so the output is 1280×720.</li>
          <li><strong>Enlarging a portrait post</strong>: 1080×1350 (4:5) resized to a width of 1440 gives 1440 × 1350 ÷ 1080 = <strong>1800</strong>, so the output is 1440×1800.</li>
          <li><strong>Resizing a photo</strong>: a 6000×4000 (3:2) image set to a height of 1200 gives 1200 × 6000 ÷ 4000 = <strong>1800</strong>, so the output is 1800×1200.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          If the result has decimals, round it to the nearest whole pixel, since image dimensions must be integers. A one-pixel difference from rounding is practically invisible.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖥️ Reading the Screen Ratio Results
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The diagonal is a <strong>pixel count</strong> calculated with the Pythagorean theorem, √(width² + height²), and megapixels are width × height ÷ 1,000,000.
          Divide the diagonal pixel count by the physical screen size in inches to get pixel density (PPI).
          For example, a 27-inch 2560×1440 monitor works out to 2937 ÷ 27 ≈ 108.8 PPI.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Resolution</th>
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Aspect</th>
                <th className="text-left py-2 px-2">Diagonal (px)</th>
                <th className="text-left py-2 px-2">Megapixels</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1280×720</td><td>16:9</td><td>1.78</td><td>1469</td><td>0.92 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1366×768</td><td>683:384</td><td>1.78</td><td>1567</td><td>1.05 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1920×1080</td><td>16:9</td><td>1.78</td><td>2203</td><td>2.07 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">2560×1440</td><td>16:9</td><td>1.78</td><td>2937</td><td>3.69 MP</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">3440×1440</td><td>43:18</td><td>2.39</td><td>3729</td><td>4.95 MP</td></tr>
              <tr><td className="py-1.5 px-2">3840×2160</td><td>16:9</td><td>1.78</td><td>4406</td><td>8.29 MP</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The common laptop resolution 1366×768 is sold as 16:9, but it reduces exactly to 683:384. Its aspect value of 1.78 shows it is effectively the same as 16:9 (1.7778).
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✨ Golden Ratio (φ) Examples
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The golden ratio φ equals (1 + √5) ÷ 2, approximately 1.618034. It is the proportion where the ratio of the longer part to the shorter part equals the ratio of the whole to the longer part,
          which is why 1 ÷ φ = φ − 1 ≈ 0.618034.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Base value 100 gives a larger value of 161.8034 and a smaller value of 61.8034</li>
          <li>Splitting a 1000px page by the golden ratio gives a main column of about 618px and a sidebar of about 382px</li>
          <li>For type scales, a 26px heading pairs with body text of about 26 ÷ φ ≈ 16px</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Treat the golden ratio as a starting point rather than a strict rule. Real layouts are usually adjusted for readability and the amount of content.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips for Using Ratios
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Thumbnails</strong>: Use 16:9 for YouTube, 1:1 or 4:5 for Instagram</li>
          <li><strong>Golden ratio design</strong>: 1:1.618 creates visually balanced layouts</li>
          <li><strong>When resizing</strong>: Maintain original ratio to prevent image distortion</li>
          <li><strong>Plan your crop</strong>: Decide target ratio before shooting or editing</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between aspect ratio and resolution?',
            answer: 'Aspect ratio is the proportional relationship between width and height (e.g., 16:9), while resolution is the actual pixel count (e.g., 1920×1080). Same aspect ratio can have different resolutions.',
          },
          {
            question: 'Why is the golden ratio important?',
            answer: 'The golden ratio (1:1.618) has been considered the most aesthetically pleasing proportion since ancient times. It is used in logos, layouts, and photo composition to create visual balance.',
          },
          {
            question: 'What happens if the aspect ratio does not match?',
            answer: 'The image will appear stretched or squashed. Common solutions are cropping the image or adding letterboxing (black bars) to maintain the correct proportions.',
          },
          {
            question: 'My photo got cropped after uploading. Why?',
            answer: 'The platform expected a different ratio and cropped it automatically. Prepare feed posts at 1:1 or 4:5 and Shorts or Reels at 9:16 before uploading so your composition stays intact.',
          },
          {
            question: 'Can I enter decimal values?',
            answer: 'Yes. Decimals work for the decimal ratio, resizing and golden ratio results. The simplified whole-number ratio rounds width and height to integers first, so use the decimal ratio when your inputs are fractional.',
          },
        ]}
      />
    </div>
  );
}
